import { createHash, randomBytes, randomUUID } from "node:crypto";
import { getPool, isDatabaseConfigured } from "@/lib/db";
import { getAppUrl, sendUniversityConfirmationEmail } from "@/lib/email";

// University email confirmation, stored in Postgres so it survives sign-out.
// A domain match only picks the address; the student is verified only after
// opening the confirmation link sent to that inbox.

export const CONFIRMATION_TTL_HOURS = 24;
/** Minimum time between two confirmation emails for the same student. */
export const RESEND_COOLDOWN_SECONDS = 60;

export type UniversityEmailSource = "github" | "entered";

export type VerificationStatus =
  | { state: "unavailable" }
  | { state: "verified"; email: string }
  | {
      state: "pending";
      email: string;
      source: UniversityEmailSource;
      /** False when the last confirmation email could not be sent. */
      delivered: boolean;
      expired: boolean;
    }
  | { state: "none" };

export type StartResult =
  | { ok: true; email: string }
  | {
      ok: false;
      reason: "unavailable" | "already_verified" | "email_taken" | "cooldown" | "not_configured" | "send_failed";
      email?: string;
    };

export type ConfirmResult =
  | { ok: true; email: string }
  | { ok: false; reason: "unavailable" | "invalid" | "expired" | "email_taken" };

function hashToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

function dbError(where: string, err: unknown) {
  console.error(`[verify] ${where} failed:`, err instanceof Error ? err.message : err);
}

export async function getVerificationStatus(userId: string): Promise<VerificationStatus> {
  if (!isDatabaseConfigured()) return { state: "unavailable" };
  try {
    const pool = getPool();
    const user = await pool.query<{ universityEmail: string | null; universityEmailVerifiedAt: Date | null }>(
      `select "universityEmail", "universityEmailVerifiedAt" from "user" where "id" = $1`,
      [userId],
    );
    const u = user.rows[0];
    if (u?.universityEmailVerifiedAt && u.universityEmail) {
      return { state: "verified", email: u.universityEmail };
    }
    const pending = await pool.query<{
      email: string;
      source: UniversityEmailSource;
      sentAt: Date | null;
      expired: boolean;
    }>(
      `select "email", "source", "sentAt", ("expiresAt" <= now()) as "expired"
         from "university_email_confirmation"
        where "userId" = $1 and "confirmedAt" is null and "supersededAt" is null
        order by "createdAt" desc limit 1`,
      [userId],
    );
    const p = pending.rows[0];
    if (p) {
      return { state: "pending", email: p.email, source: p.source, delivered: p.sentAt !== null, expired: p.expired };
    }
    return { state: "none" };
  } catch (err) {
    dbError("reading verification status", err);
    return { state: "unavailable" };
  }
}

export async function isUniversityVerified(userId: string): Promise<boolean> {
  return (await getVerificationStatus(userId)).state === "verified";
}

async function emailTakenByAnotherUser(email: string, userId: string): Promise<boolean> {
  const { rowCount } = await getPool().query(
    `select 1 from "user" where lower("universityEmail") = lower($1) and "universityEmailVerifiedAt" is not null and "id" <> $2 limit 1`,
    [email, userId],
  );
  return (rowCount ?? 0) > 0;
}

/**
 * Creates a confirmation for the given email and sends the link. Any earlier
 * unconfirmed link for this student stops working. Never marks the student
 * verified.
 */
export async function startUniversityConfirmation(
  userId: string,
  email: string,
  source: UniversityEmailSource,
): Promise<StartResult> {
  if (!isDatabaseConfigured()) return { ok: false, reason: "unavailable" };
  const pool = getPool();
  const token = randomBytes(32).toString("base64url");
  const id = randomUUID();

  try {
    const status = await getVerificationStatus(userId);
    if (status.state === "unavailable") return { ok: false, reason: "unavailable" };
    if (status.state === "verified") return { ok: false, reason: "already_verified", email: status.email };
    if (await emailTakenByAnotherUser(email, userId)) return { ok: false, reason: "email_taken", email };

    const recent = await pool.query(
      `select 1 from "university_email_confirmation"
        where "userId" = $1 and "sentAt" is not null
          and "createdAt" > now() - ($2 || ' seconds')::interval limit 1`,
      [userId, String(RESEND_COOLDOWN_SECONDS)],
    );
    if ((recent.rowCount ?? 0) > 0) return { ok: false, reason: "cooldown", email };

    const client = await pool.connect();
    try {
      await client.query("begin");
      await client.query(
        `update "university_email_confirmation" set "supersededAt" = now()
          where "userId" = $1 and "confirmedAt" is null and "supersededAt" is null`,
        [userId],
      );
      await client.query(
        `insert into "university_email_confirmation" ("id", "userId", "email", "source", "tokenHash", "expiresAt")
         values ($1, $2, $3, $4, $5, now() + ($6 || ' hours')::interval)`,
        [id, userId, email, source, hashToken(token), String(CONFIRMATION_TTL_HOURS)],
      );
      await client.query(
        `update "user" set "universityEmail" = $2, "universityEmailSource" = $3, "updatedAt" = now() where "id" = $1`,
        [userId, email, source],
      );
      await client.query("commit");
    } catch (err) {
      await client.query("rollback").catch(() => {});
      throw err;
    } finally {
      client.release();
    }
  } catch (err) {
    dbError("creating confirmation", err);
    return { ok: false, reason: "unavailable" };
  }

  const confirmUrl = `${getAppUrl()}/verify/confirm?token=${encodeURIComponent(token)}`;
  const sent = await sendUniversityConfirmationEmail(email, confirmUrl);
  if (!sent.ok) {
    // The confirmation stays pending and undelivered. The student is not verified.
    return { ok: false, reason: sent.reason === "not_configured" ? "not_configured" : "send_failed", email };
  }

  try {
    await pool.query(`update "university_email_confirmation" set "sentAt" = now() where "id" = $1`, [id]);
  } catch (err) {
    dbError("recording sent confirmation", err);
  }
  return { ok: true, email };
}

/**
 * Confirms a link token. Works whether or not the browser opening the link is
 * signed in, because the link proves control of the inbox.
 */
export async function confirmUniversityEmail(token: string): Promise<ConfirmResult> {
  if (!isDatabaseConfigured()) return { ok: false, reason: "unavailable" };
  if (!/^[A-Za-z0-9_-]{20,128}$/.test(token)) return { ok: false, reason: "invalid" };
  const pool = getPool();
  let client;
  try {
    client = await pool.connect();
    await client.query("begin");
    const found = await client.query<{
      id: string;
      userId: string;
      email: string;
      expired: boolean;
      confirmedAt: Date | null;
      supersededAt: Date | null;
    }>(
      `select "id", "userId", "email", "confirmedAt", "supersededAt", ("expiresAt" <= now()) as "expired"
         from "university_email_confirmation" where "tokenHash" = $1 for update`,
      [hashToken(token)],
    );
    const row = found.rows[0];
    if (!row || row.supersededAt) {
      await client.query("rollback");
      return { ok: false, reason: "invalid" };
    }
    if (row.confirmedAt) {
      // Opening the same link again is harmless.
      await client.query("rollback");
      return { ok: true, email: row.email };
    }
    if (row.expired) {
      await client.query("rollback");
      return { ok: false, reason: "expired" };
    }
    const taken = await client.query(
      `select 1 from "user" where lower("universityEmail") = lower($1) and "universityEmailVerifiedAt" is not null and "id" <> $2 limit 1`,
      [row.email, row.userId],
    );
    if ((taken.rowCount ?? 0) > 0) {
      await client.query("rollback");
      return { ok: false, reason: "email_taken" };
    }
    await client.query(
      `update "user" set "universityEmail" = $2, "universityEmailVerifiedAt" = now(), "updatedAt" = now() where "id" = $1`,
      [row.userId, row.email],
    );
    await client.query(`update "university_email_confirmation" set "confirmedAt" = now() where "id" = $1`, [row.id]);
    await client.query("commit");
    return { ok: true, email: row.email };
  } catch (err) {
    await client?.query("rollback").catch(() => {});
    // Unique index on verified university emails: another account confirmed it first.
    if (typeof err === "object" && err && "code" in err && (err as { code?: string }).code === "23505") {
      return { ok: false, reason: "email_taken" };
    }
    dbError("confirming university email", err);
    return { ok: false, reason: "unavailable" };
  } finally {
    client?.release();
  }
}

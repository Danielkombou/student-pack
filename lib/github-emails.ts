import { decryptOAuthToken } from "better-auth/oauth2";
import { auth } from "@/lib/auth";
import { getPool } from "@/lib/db";
import { checkUniversityEmail } from "@/lib/university-email";

type GitHubEmail = {
  email: string;
  primary: boolean;
  verified: boolean;
  visibility: string | null;
};

/**
 * Returns a verified email on the student's GitHub account whose domain is on
 * the university allowlist, or null. Prefers the primary address.
 *
 * GitHub does not say which address claimed the Student Developer Pack, so a
 * verified university address on the account is only a candidate: the student
 * still has to open the confirmation link sent to that inbox.
 */
export async function findUniversityEmailOnGitHub(userId: string): Promise<string | null> {
  try {
    const { rows } = await getPool().query<{ accessToken: string | null }>(
      `select "accessToken" from "account" where "userId" = $1 and "providerId" = 'github' order by "updatedAt" desc limit 1`,
      [userId],
    );
    const stored = rows[0]?.accessToken;
    if (!stored) return null;

    const accessToken = await decryptOAuthToken(stored, (await auth.$context) as unknown as Parameters<typeof decryptOAuthToken>[1]);
    const res = await fetch(`${(process.env.GITHUB_API_URL?.trim() || "https://api.github.com").replace(/\/+$/, "")}/user/emails`, {
      headers: {
        Authorization: `Bearer ${accessToken}`,
        Accept: "application/vnd.github+json",
        "User-Agent": "unpack",
      },
      cache: "no-store",
      signal: AbortSignal.timeout(10_000),
    });
    if (!res.ok) return null;
    const emails = (await res.json()) as GitHubEmail[];
    if (!Array.isArray(emails)) return null;

    const candidates = emails
      .filter((e) => e && e.verified === true && typeof e.email === "string")
      .sort((a, b) => Number(b.primary) - Number(a.primary));
    for (const candidate of candidates) {
      const check = checkUniversityEmail(candidate.email);
      if (check.ok) return check.email;
    }
    return null;
  } catch (err) {
    console.error("[github] could not read account emails:", err instanceof Error ? err.message : err);
    return null;
  }
}

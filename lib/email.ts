// Sends the university email confirmation through Resend's HTTP API.
// No SDK is needed. When RESEND_API_KEY or EMAIL_FROM is missing, nothing is
// sent and the caller is told so; the student is never verified because mail
// could not be sent.

export type SendResult =
  | { ok: true }
  | { ok: false; reason: "not_configured" | "failed" };

export function isEmailConfigured(): boolean {
  return Boolean(process.env.RESEND_API_KEY?.trim() && process.env.EMAIL_FROM?.trim());
}

/** Public base URL used in confirmation links. */
export function getAppUrl(): string {
  const explicit = process.env.BETTER_AUTH_URL?.trim();
  if (explicit) return explicit.replace(/\/+$/, "");
  if (process.env.VERCEL_PROJECT_PRODUCTION_URL) {
    return `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`;
  }
  if (process.env.VERCEL_URL) return `https://${process.env.VERCEL_URL}`;
  return "http://localhost:3000";
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export async function sendUniversityConfirmationEmail(to: string, confirmUrl: string): Promise<SendResult> {
  if (!isEmailConfigured()) return { ok: false, reason: "not_configured" };

  const endpoint = process.env.RESEND_API_URL?.trim() || "https://api.resend.com/emails";
  const safeUrl = escapeHtml(confirmUrl);
  try {
    const res = await fetch(endpoint, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: process.env.EMAIL_FROM,
        to: [to],
        subject: "Confirm your university email for Unpack",
        text: `Confirm your university email for Unpack by opening this link:\n\n${confirmUrl}\n\nThe link expires in 24 hours. If you didn't ask for this, you can ignore this email.`,
        html: `<p>Confirm your university email for Unpack by opening this link:</p><p><a href="${safeUrl}">Confirm my university email</a></p><p>The link expires in 24 hours. If you didn't ask for this, you can ignore this email.</p>`,
      }),
      signal: AbortSignal.timeout(10_000),
    });
    if (!res.ok) {
      console.error(`[email] Resend responded with ${res.status}`);
      return { ok: false, reason: "failed" };
    }
    return { ok: true };
  } catch (err) {
    console.error("[email] could not send confirmation:", err instanceof Error ? err.message : err);
    return { ok: false, reason: "failed" };
  }
}

import { academicSuffixes, universityDomains } from "@/config/university-domains";

/** The only verification method Unpack supports today. */
export const VERIFICATION_METHOD = "university_email_domain" as const;
export type VerificationMethod = typeof VERIFICATION_METHOD;
export type VerificationResult = "unverified" | "verified" | "rejected";

export type EmailCheck =
  | { ok: true; email: string; domain: string; matched: string }
  | { ok: false; reason: "invalid"; email: string }
  | { ok: false; reason: "not_university"; email: string; domain: string };

const LOCAL_PART = /^[a-z0-9.!#$%&'*+/=?^_`{|}~-]+$/;
const LABEL = /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/;

function matchesEntry(domain: string, entry: string): boolean {
  const e = entry.trim().toLowerCase().replace(/^\.+/, "");
  return e.length > 0 && (domain === e || domain.endsWith("." + e));
}

/** Returns the allowlist entry (suffix or domain) the domain matches, or null. */
export function matchUniversityDomain(domain: string): string | null {
  for (const suffix of academicSuffixes) {
    if (matchesEntry(domain, suffix)) return suffix;
  }
  for (const uni of universityDomains) {
    if (matchesEntry(domain, uni)) return uni;
  }
  return null;
}

/**
 * Checks a university email against the allowlist in config/university-domains.ts.
 * Matching rules are documented in that file.
 */
export function checkUniversityEmail(input: string): EmailCheck {
  const email = input.trim().toLowerCase();
  const at = email.lastIndexOf("@");
  if (email.length > 254 || at <= 0 || at === email.length - 1) {
    return { ok: false, reason: "invalid", email };
  }
  const local = email.slice(0, at);
  const domain = email.slice(at + 1).replace(/\.$/, "");
  const labels = domain.split(".");
  if (
    !LOCAL_PART.test(local) ||
    labels.length < 2 ||
    !labels.every((l) => LABEL.test(l)) ||
    !/^[a-z]{2,}$/.test(labels[labels.length - 1])
  ) {
    return { ok: false, reason: "invalid", email };
  }
  const matched = matchUniversityDomain(domain);
  if (!matched) return { ok: false, reason: "not_university", email, domain };
  return { ok: true, email, domain, matched };
}

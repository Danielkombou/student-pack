import { betterAuth } from "better-auth";
import { memoryAdapter } from "better-auth/adapters/memory";
import { nextCookies } from "better-auth/next-js";
import { headers } from "next/headers";
import { getPool, isDatabaseConfigured } from "@/lib/db";

// Existing deployments may still have the Auth.js variable names. Accept them
// as a fallback so the GitHub OAuth App keeps working after the switch.
const githubClientId = process.env.GITHUB_CLIENT_ID || process.env.AUTH_GITHUB_ID || "";
const githubClientSecret = process.env.GITHUB_CLIENT_SECRET || process.env.AUTH_GITHUB_SECRET || "";
const secret = process.env.BETTER_AUTH_SECRET || process.env.AUTH_SECRET;

// Without DATABASE_URL, Better Auth runs on an in-memory store so public pages
// still render. Nothing persists in that mode, and university verification is
// refused because it can only be stored in the database.
const database = isDatabaseConfigured() ? getPool() : memoryAdapter({});

// GitHub is the only sign-in method. Default scopes are read:user and
// user:email, enough to read the student's profile and email addresses.
export const auth = betterAuth({
  appName: "Unpack",
  secret,
  database,
  socialProviders: {
    github: {
      clientId: githubClientId,
      clientSecret: githubClientSecret,
    },
  },
  account: {
    // Keep GitHub access tokens encrypted at rest.
    encryptOAuthTokens: true,
  },
  user: {
    additionalFields: {
      universityEmail: { type: "string", required: false, input: false },
      universityEmailSource: { type: "string", required: false, input: false },
      universityEmailVerifiedAt: { type: "date", required: false, input: false },
    },
  },
  // Must be last so cookies set by server actions reach the browser.
  plugins: [nextCookies()],
});

export type SessionUser = typeof auth.$Infer.Session.user;

/** Current session, or null when signed out or when the session can't be read. */
export async function getCurrentSession() {
  try {
    return await auth.api.getSession({ headers: await headers() });
  } catch (err) {
    console.error("[auth] could not read session:", err instanceof Error ? err.message : err);
    return null;
  }
}

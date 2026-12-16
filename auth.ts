import NextAuth from "next-auth";
import GitHub from "next-auth/providers/github";
import {
  VERIFICATION_METHOD,
  checkUniversityEmail,
  type VerificationMethod,
  type VerificationResult,
} from "@/lib/university-email";

// GitHub is the only sign-in method. The default scopes (read:user, user:email)
// are enough to identify the student; no repository access is requested.
export const { handlers, auth, signIn, signOut, unstable_update } = NextAuth({
  providers: [GitHub],
  pages: {
    signIn: "/login",
  },
  // Lets `next start` work on localhost and behind a proxy or host that sets
  // the forwarded host headers.
  trustHost: true,
  callbacks: {
    // Student verification is stored in the encrypted session JWT (no database).
    jwt({ token, trigger, session }) {
      if (trigger === "signIn") {
        token.verificationMethod = null;
        token.verificationResult = "unverified";
        token.universityEmail = null;
      }

      // Sent by the verify action through unstable_update. The update endpoint
      // can also be called directly by the browser, so never trust a result
      // from the payload: only read the submitted email and re-run the
      // allowlist check here on the server.
      if (trigger === "update") {
        const submitted = (session as { user?: { universityEmail?: unknown } } | undefined)?.user?.universityEmail;
        if (typeof submitted === "string") {
          const check = checkUniversityEmail(submitted);
          if (check.ok) {
            token.verificationMethod = VERIFICATION_METHOD;
            token.verificationResult = "verified";
            token.universityEmail = check.email;
          } else if (token.verificationResult !== "verified") {
            // A failed attempt never downgrades a student who is already verified.
            token.verificationMethod = VERIFICATION_METHOD;
            token.verificationResult = check.reason === "not_university" ? "rejected" : "unverified";
            token.universityEmail = check.reason === "not_university" ? check.email : token.universityEmail ?? null;
          }
        }
      }

      // Sessions created before verification existed have no result yet.
      token.verificationResult ??= "unverified";
      return token;
    },
    session({ session, token }) {
      // The callback's token type comes from @auth/core/jwt, which isn't directly
      // resolvable here, so read the custom fields through a typed view.
      const claims = token as {
        verificationMethod?: VerificationMethod | null;
        verificationResult?: VerificationResult;
        universityEmail?: string | null;
      };
      session.user.verificationMethod = claims.verificationMethod ?? null;
      session.user.verificationResult = claims.verificationResult ?? "unverified";
      session.user.universityEmail = claims.universityEmail ?? null;
      return session;
    },
  },
});

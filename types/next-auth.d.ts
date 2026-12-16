import type { DefaultSession } from "next-auth";
import type { VerificationMethod, VerificationResult } from "@/lib/university-email";

// Student verification lives on the Auth.js user, stored in the encrypted
// session JWT cookie (the app has no database).
declare module "next-auth" {
  interface Session {
    user: {
      /** How the student was checked, once they have submitted an email. */
      verificationMethod?: VerificationMethod | null;
      /** "unverified" until an email is submitted, then "verified" or "rejected". */
      verificationResult?: VerificationResult;
      /** The university email the student submitted, if any. */
      universityEmail?: string | null;
    } & DefaultSession["user"];
  }

  interface User {
    verificationMethod?: VerificationMethod | null;
    verificationResult?: VerificationResult;
    universityEmail?: string | null;
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    verificationMethod?: VerificationMethod | null;
    verificationResult?: VerificationResult;
    universityEmail?: string | null;
  }
}

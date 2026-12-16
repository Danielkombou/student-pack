import NextAuth from "next-auth";
import GitHub from "next-auth/providers/github";

// GitHub is the only sign-in method. The default scopes (read:user, user:email)
// are enough to identify the student; no repository access is requested.
export const { handlers, auth, signIn, signOut } = NextAuth({
  providers: [GitHub],
  pages: {
    signIn: "/login",
  },
  // Lets `next start` work on localhost and behind a proxy or host that sets
  // the forwarded host headers.
  trustHost: true,
});

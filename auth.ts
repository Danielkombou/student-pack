// Server-side auth helpers. Unpack uses Better Auth with GitHub as the only
// sign-in method; users and sessions are stored in Postgres (Neon).
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth, getCurrentSession } from "@/lib/auth";

export { getCurrentSession };

/** Starts GitHub sign-in and sends the browser to GitHub. */
export async function signInWithGitHub(): Promise<never> {
  let url: string | undefined;
  try {
    const result = await auth.api.signInSocial({
      body: { provider: "github", callbackURL: "/dashboard", errorCallbackURL: "/login?error=github" },
      headers: await headers(),
    });
    url = result.url;
  } catch (err) {
    console.error("[auth] could not start GitHub sign-in:", err instanceof Error ? err.message : err);
  }
  redirect(url ?? "/login?error=signin");
}

/** Ends the session. The student's verification stays in the database. */
export async function signOutToHome(): Promise<never> {
  try {
    await auth.api.signOut({ headers: await headers() });
  } catch (err) {
    console.error("[auth] sign-out failed:", err instanceof Error ? err.message : err);
  }
  redirect("/");
}

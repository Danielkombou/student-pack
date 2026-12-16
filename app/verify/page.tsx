import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { auth, signOut } from "@/auth";
import { ThemeToggle } from "@/components/theme-toggle";
import { UnpackLogo } from "@/components/unpack-logo";
import { VerifyForm } from "./verify-form";

export const metadata: Metadata = {
  title: "Verify your student status — Unpack",
};

// Step after GitHub sign-in: the student enters a university email, and Unpack
// checks its domain against the allowlist in config/university-domains.ts.
export default async function VerifyPage() {
  const session = await auth();
  if (!session?.user) redirect("/login");
  if (session.user.verificationResult === "verified") redirect("/dashboard");

  return (
    <div className="flex min-h-screen flex-col bg-[#fbfbfb] text-neutral-900 dark:bg-[#0a0a0a] dark:text-neutral-100">
      <header className="flex items-center justify-between px-6 py-5 sm:px-8">
        <Link href="/" className="flex items-center gap-2 text-sm font-semibold">
          <UnpackLogo className="size-6" />
          Unpack
        </Link>
        <div className="flex items-center gap-3 text-sm text-neutral-600 dark:text-neutral-400">
          <span className="hidden sm:inline">
            {session.user.name ?? session.user.email ?? "Student"}
          </span>
          <form
            action={async () => {
              "use server";
              await signOut({ redirectTo: "/" });
            }}
          >
            <button
              type="submit"
              className="rounded-full border border-neutral-200 px-3 py-1 text-xs hover:border-neutral-300 hover:text-neutral-900 dark:border-white/10 dark:hover:border-white/25 dark:hover:text-white"
            >
              Sign out
            </button>
          </form>
          <ThemeToggle />
        </div>
      </header>

      <main className="flex flex-1 items-center justify-center px-6 py-16">
        <div className="w-full max-w-md">
          <p className="text-xs font-medium uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
            One more step
          </p>
          <h1 className="mt-3 font-serif text-5xl tracking-tight">Verify you&apos;re a student.</h1>
          <p className="mt-3 text-sm leading-relaxed text-neutral-600 dark:text-neutral-400">
            You&apos;re signed in with GitHub. Now enter your university email so we can unlock the
            student offers you&apos;re eligible for.
          </p>

          <VerifyForm />

          <p className="mt-5 text-xs text-neutral-500">
            We only check the domain of your email against a list of known university domains.
          </p>
        </div>
      </main>
    </div>
  );
}

import type { Metadata } from "next";
import Link from "next/link";
import { ThemeToggle } from "@/components/theme-toggle";
import { UnpackLogo } from "@/components/unpack-logo";
import { confirmUniversityEmail } from "@/lib/university-confirmation";

export const metadata: Metadata = {
  title: "Confirm your university email — Unpack",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

// Opened from the confirmation email. The link works in any browser, signed in
// or not, because opening it proves control of the university inbox.
export default async function ConfirmPage({ searchParams }: PageProps<"/verify/confirm">) {
  const params = await searchParams;
  const token = typeof params.token === "string" ? params.token : "";
  const result = token ? await confirmUniversityEmail(token) : ({ ok: false, reason: "invalid" } as const);

  const title = result.ok ? "You're verified." : "We couldn't confirm this link.";
  const message = result.ok
    ? `${result.email} is confirmed. You can continue to your offers.`
    : result.reason === "expired"
      ? "This confirmation link has expired. Go back to the verification page to send a new one."
      : result.reason === "email_taken"
        ? "This university email is already confirmed on another Unpack account."
        : result.reason === "unavailable"
          ? "Verification is temporarily unavailable. Please try again later."
          : "This confirmation link is invalid or has been replaced by a newer one. Go back to the verification page to send a new one.";

  return (
    <div className="flex min-h-screen flex-col bg-[#fbfbfb] text-neutral-900 dark:bg-[#0a0a0a] dark:text-neutral-100">
      <header className="flex items-center justify-between px-6 py-5 sm:px-8">
        <Link href="/" className="flex items-center gap-2 text-sm font-semibold">
          <UnpackLogo className="size-6" />
          Unpack
        </Link>
        <ThemeToggle />
      </header>

      <main className="flex flex-1 items-center justify-center px-6 py-16">
        <div className="w-full max-w-md">
          <p className="text-xs font-medium uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
            University email
          </p>
          <h1 className="mt-3 font-serif text-5xl tracking-tight">{title}</h1>
          <p
            role={result.ok ? "status" : "alert"}
            className="mt-3 text-sm leading-relaxed text-neutral-600 dark:text-neutral-400"
          >
            {message}
          </p>
          <Link
            href={result.ok ? "/dashboard" : "/verify"}
            className="mt-8 flex h-11 w-full items-center justify-center rounded-lg bg-neutral-900 text-sm font-medium text-white transition-colors hover:bg-neutral-700 dark:bg-neutral-300 dark:text-neutral-900 dark:hover:bg-white"
          >
            {result.ok ? "Go to your offers" : "Back to verification"}
          </Link>
        </div>
      </main>
    </div>
  );
}

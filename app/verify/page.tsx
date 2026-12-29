import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentSession, signOutToHome } from "@/auth";
import { ThemeToggle } from "@/components/theme-toggle";
import { UnpackLogo } from "@/components/unpack-logo";
import { isDatabaseConfigured } from "@/lib/db";
import { findUniversityEmailOnGitHub } from "@/lib/github-emails";
import { getVerificationStatus, startUniversityConfirmation } from "@/lib/university-confirmation";
import { resendUniversityConfirmation } from "./actions";
import { VerifyForm } from "./verify-form";

export const metadata: Metadata = {
  title: "Verify your student status — Unpack",
};

const notices: Record<string, string> = {
  sent: "We sent a new confirmation link. Please check your inbox.",
  cooldown:
    "A confirmation email was sent less than a minute ago. Please check your inbox, or wait a minute before asking for another.",
  not_configured:
    "We couldn't send the confirmation email because email sending isn't set up yet. You are not verified yet. Please try again later.",
  send_failed:
    "We couldn't send the confirmation email right now. You are not verified yet. Please try again in a few minutes.",
  email_taken: "That university email is already confirmed on another Unpack account.",
  unavailable: "Verification is temporarily unavailable. Please try again later.",
};

const noticeBox =
  "mt-6 rounded-lg border border-neutral-200 bg-neutral-50 px-3 py-2.5 text-sm leading-relaxed text-neutral-700 dark:border-white/10 dark:bg-white/[0.03] dark:text-neutral-300";

const secondaryButton =
  "flex h-11 w-full items-center justify-center rounded-lg border border-neutral-200 text-sm font-medium text-neutral-900 transition-colors hover:border-neutral-300 dark:border-white/10 dark:text-neutral-100 dark:hover:border-white/25";

// Step after GitHub sign-in. If a verified email on the student's GitHub
// account matches the university allowlist, a confirmation link goes there and
// the student doesn't retype it. Otherwise the student enters a university
// email. Either way, the student is verified only after opening the link.
export default async function VerifyPage({ searchParams }: PageProps<"/verify">) {
  const session = await getCurrentSession();
  if (!session?.user) redirect("/login");

  const params = await searchParams;
  const noticeKey = typeof params.notice === "string" ? params.notice : "";
  const notice = notices[noticeKey];
  const changing = params.change === "1";

  let status = await getVerificationStatus(session.user.id);
  if (status.state === "verified") redirect("/dashboard");

  // First visit with nothing pending: look for a university email on GitHub.
  let githubEmail: string | null = null;
  let autoSendFailed: string | null = null;
  if (status.state === "none" && isDatabaseConfigured()) {
    githubEmail = await findUniversityEmailOnGitHub(session.user.id);
    if (githubEmail && !changing) {
      const result = await startUniversityConfirmation(session.user.id, githubEmail, "github");
      if (result.ok) {
        status = await getVerificationStatus(session.user.id);
      } else if (result.reason !== "already_verified") {
        autoSendFailed = notices[result.reason] ?? notices.unavailable;
        status = await getVerificationStatus(session.user.id);
      } else {
        redirect("/dashboard");
      }
    }
  }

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
              await signOutToHome();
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

          {status.state === "unavailable" ? (
            <>
              <p className="mt-3 text-sm leading-relaxed text-neutral-600 dark:text-neutral-400">
                You&apos;re signed in with GitHub.
              </p>
              <p role="alert" className={noticeBox}>
                Student verification is temporarily unavailable because Unpack can&apos;t reach its
                database. You are not verified yet. Please try again later.
              </p>
            </>
          ) : status.state === "pending" && !changing ? (
            <>
              <p className="mt-3 text-sm leading-relaxed text-neutral-600 dark:text-neutral-400">
                {status.source === "github" ? (
                  <>
                    We found <span className="font-medium">{status.email}</span> on your GitHub
                    account.{" "}
                  </>
                ) : null}
                {status.delivered
                  ? "Open the confirmation link we sent to that inbox to finish verifying your student status."
                  : "We still need to send a confirmation link to that inbox before you can be verified."}
              </p>

              {notice && (
                <p role="status" className={noticeBox}>
                  {notice}
                </p>
              )}
              {!notice && !status.delivered && autoSendFailed === null && (
                <p role="alert" className={noticeBox}>
                  The confirmation email hasn&apos;t been delivered yet. You are not verified yet.
                </p>
              )}
              {status.expired && status.delivered && (
                <p role="alert" className={noticeBox}>
                  That confirmation link has expired. Send a new one to continue.
                </p>
              )}

              <form
                className="mt-8"
                action={async () => {
                  "use server";
                  await resendUniversityConfirmation();
                }}
              >
                <button type="submit" className={secondaryButton}>
                  {status.delivered && !status.expired ? "Resend confirmation link" : "Send confirmation link"}
                </button>
              </form>
              <p className="mt-4 text-center text-sm">
                <Link
                  href="/verify?change=1"
                  className="text-neutral-600 underline underline-offset-4 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-white"
                >
                  Use a different university email
                </Link>
              </p>
            </>
          ) : (
            <>
              <p className="mt-3 text-sm leading-relaxed text-neutral-600 dark:text-neutral-400">
                You&apos;re signed in with GitHub. Now enter your university email and we&apos;ll send
                a confirmation link to that inbox to unlock the student offers you&apos;re eligible
                for.
              </p>

              {notice && (
                <p role="status" className={noticeBox}>
                  {notice}
                </p>
              )}
              {autoSendFailed && !notice && (
                <p role="alert" className={noticeBox}>
                  {autoSendFailed}
                </p>
              )}

              <VerifyForm
                defaultEmail={status.state === "pending" ? status.email : (githubEmail ?? "")}
              />

              <p className="mt-5 text-xs text-neutral-500">
                We check the domain of your email against a list of known university domains, then
                confirm you own the inbox with a link we email to it.
              </p>
            </>
          )}
        </div>
      </main>
    </div>
  );
}

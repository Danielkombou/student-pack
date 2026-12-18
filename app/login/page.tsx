import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentSession } from "@/auth";
import { continueWithGitHub } from "./actions";
import { GitHubIcon } from "@/components/github-icon";
import { ThemeToggle } from "@/components/theme-toggle";
import { UnpackLogo } from "@/components/unpack-logo";

// Decorative flowing lines for the left panel, drawn as inline SVG.
function FlowingLines() {
  const lines = Array.from({ length: 28 }, (_, i) => i);
  return (
    <svg
      className="pointer-events-none absolute inset-0 h-full w-full text-neutral-900 dark:text-white"
      viewBox="0 0 600 800"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="line-fade" x1="0" y1="1" x2="1" y2="0">
          <stop offset="0" stopColor="currentColor" stopOpacity="0" />
          <stop offset="0.55" stopColor="currentColor" stopOpacity="0.3" />
          <stop offset="1" stopColor="currentColor" stopOpacity="0.8" />
        </linearGradient>
      </defs>
      {lines.map((i) => {
        const o = i * 9;
        return (
          <path
            key={i}
            d={`M ${-120 + o} 900 C ${180 + o} 760, ${300 + o * 0.6} 640, ${470 + o * 0.8} 470 S ${640 + o} 300, ${760 + o} 180`}
            fill="none"
            stroke="url(#line-fade)"
            strokeWidth="1"
          />
        );
      })}
    </svg>
  );
}

export default async function LoginPage() {
  const session = await getCurrentSession();
  if (session?.user) redirect("/dashboard");

  return (
    <div className="flex min-h-screen flex-col bg-[#fbfbfb] text-neutral-900 dark:bg-[#0a0a0a] dark:text-neutral-100">
      <div className="grid flex-1 lg:grid-cols-2">
        <aside className="relative hidden overflow-hidden border-r border-neutral-200 lg:block dark:border-white/10">
          <Link
            href="/"
            className="absolute left-8 top-8 z-10 flex items-center gap-2 text-lg font-semibold"
          >
            <UnpackLogo className="size-7" />
            Unpack
          </Link>
          <FlowingLines />
          <div className="absolute inset-x-0 bottom-0 p-10">
            <p className="max-w-md font-serif text-3xl leading-snug text-neutral-900/35 dark:text-white/25">
              Every student offer you&apos;re eligible for, opened up in one place, so
              nothing gets missed.
            </p>
            <p className="mt-4 text-sm text-neutral-500 dark:text-white/40">Unpack</p>
          </div>
        </aside>

        <main className="relative flex items-center justify-center px-6 py-16">
          <Link
            href="/"
            className="absolute left-6 top-6 inline-flex items-center gap-2 text-sm font-semibold lg:hidden"
          >
            <UnpackLogo className="size-6" />
            Unpack
          </Link>
          <div className="absolute right-6 top-6 flex items-center gap-4 lg:left-8 lg:right-6 lg:top-8 lg:justify-between">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-sm text-neutral-600 hover:text-neutral-900 dark:text-neutral-300 dark:hover:text-white"
            >
              <span aria-hidden="true">&lsaquo;</span> Home
            </Link>
            <ThemeToggle />
          </div>

          <div className="w-full max-w-md">
            <h1 className="font-serif text-5xl tracking-tight">Sign in or join.</h1>
            <p className="mt-3 text-sm text-neutral-600 dark:text-neutral-400">
              One click with GitHub. No password to remember, no form to fill.
            </p>

            <form
              className="mt-8"
              action={async () => {
                "use server";
                await continueWithGitHub();
              }}
            >
              <button
                type="submit"
                className="flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-neutral-900 text-sm font-medium text-white transition-colors hover:bg-neutral-700 dark:bg-neutral-300 dark:text-neutral-900 dark:hover:bg-white"
              >
                <GitHubIcon className="size-4" />
                Continue with GitHub
              </button>
            </form>

            <p className="mt-5 text-xs text-neutral-500">
              We only read your GitHub profile and email. No repository access is requested.
            </p>
          </div>
        </main>
      </div>
    </div>
  );
}

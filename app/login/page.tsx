import Link from "next/link";
import { redirect } from "next/navigation";
import { auth, signIn } from "@/auth";
import { GitHubIcon } from "@/components/github-icon";

// Decorative flowing lines for the left panel, drawn as inline SVG.
function FlowingLines() {
  const lines = Array.from({ length: 28 }, (_, i) => i);
  return (
    <svg
      className="pointer-events-none absolute inset-0 h-full w-full"
      viewBox="0 0 600 800"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="line-fade" x1="0" y1="1" x2="1" y2="0">
          <stop offset="0" stopColor="#ffffff" stopOpacity="0" />
          <stop offset="0.55" stopColor="#ffffff" stopOpacity="0.35" />
          <stop offset="1" stopColor="#ffffff" stopOpacity="0.9" />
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
  const session = await auth();
  if (session?.user) redirect("/dashboard");

  return (
    <div className="dark flex min-h-screen flex-col bg-[#0a0a0a] text-neutral-100 [color-scheme:dark]">
      <p className="border-b border-white/10 px-4 py-2 text-center text-xs text-neutral-400">
        Development preview. Signing in with GitHub creates your Student Pack session only.
      </p>

      <div className="grid flex-1 lg:grid-cols-2">
        <aside className="relative hidden overflow-hidden border-r border-white/10 lg:block">
          <Link
            href="/"
            className="absolute left-8 top-8 z-10 flex items-center gap-2 text-lg font-semibold"
          >
            <span className="inline-block size-5 rounded-[5px] bg-white" />
            Student Pack
          </Link>
          <FlowingLines />
          <div className="absolute inset-x-0 bottom-0 p-10">
            <p className="max-w-md font-serif text-3xl leading-snug text-white/25">
              Every student offer you&apos;re eligible for, opened up in one place, so
              nothing gets missed.
            </p>
            <p className="mt-4 text-sm text-white/40">Student Pack</p>
          </div>
        </aside>

        <main className="relative flex items-center justify-center px-6 py-16">
          <Link
            href="/"
            className="absolute left-6 top-6 inline-flex items-center gap-1.5 text-sm text-neutral-300 hover:text-white lg:left-8 lg:top-8"
          >
            <span aria-hidden="true">&lsaquo;</span> Home
          </Link>

          <div className="w-full max-w-md">
            <h1 className="font-serif text-5xl tracking-tight">Sign in or join.</h1>
            <p className="mt-3 text-sm text-neutral-400">
              One click with GitHub. No password to remember, no form to fill.
            </p>

            <form
              className="mt-8"
              action={async () => {
                "use server";
                await signIn("github", { redirectTo: "/dashboard" });
              }}
            >
              <button
                type="submit"
                className="flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-neutral-300 text-sm font-medium text-neutral-900 transition-colors hover:bg-white"
              >
                <GitHubIcon className="size-4" />
                Continue with GitHub
              </button>
            </form>

            <p className="mt-5 text-xs text-neutral-500">
              By continuing, you agree to our{" "}
              <a href="#" className="text-neutral-300 underline-offset-2 hover:underline">
                Terms of Service
              </a>{" "}
              and{" "}
              <a href="#" className="text-neutral-300 underline-offset-2 hover:underline">
                Privacy Policy
              </a>
              .
            </p>
          </div>
        </main>
      </div>
    </div>
  );
}

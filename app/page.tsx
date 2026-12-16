import Link from "next/link";
import { GitHubIcon } from "@/components/github-icon";
import { RevealGroup, RevealItem, RevealOnScroll } from "@/components/motion-reveal";
import { ThemeToggle } from "@/components/theme-toggle";
import { UnpackLogo } from "@/components/unpack-logo";

const features = [
  {
    title: "Connect once",
    body: "Sign in with GitHub. No password, no form to fill.",
  },
  {
    title: "See what fits you",
    body: "Filter the student developer offers by category and find the ones worth claiming.",
  },
  {
    title: "Track what you claimed",
    body: "Mark offers as claimed so nothing gets missed or forgotten.",
  },
];

// Static preview of the dashboard, mirroring app/dashboard so the landing page
// shows what a signed-in student actually sees. Placeholder catalog.
const previewCategories = [
  "All offers",
  "Essentials",
  "Cloud & hosting",
  "Domains",
  "Design",
  "Learning",
  "Databases",
  "Developer tools",
];

const previewOffers = [
  { name: "Cloud credits", category: "Cloud & hosting", claimed: true },
  { name: "Free domain", category: "Domains", claimed: false },
  { name: "Design tools", category: "Design", claimed: false },
  { name: "Courses", category: "Learning", claimed: true },
];

function DashboardPreview() {
  return (
    <div
      aria-hidden="true"
      className="mt-16 overflow-hidden rounded-xl border border-neutral-200 bg-white text-left shadow-[0_24px_70px_-30px_rgba(0,0,0,0.18)] dark:border-white/10 dark:bg-[#08090a] dark:shadow-[0_24px_70px_-30px_rgba(0,0,0,0.45)] sm:mt-20"
    >
      <div className="flex items-center justify-between border-b border-neutral-200 px-4 dark:border-white/[0.06] py-3 sm:px-6">
        <div className="flex items-center gap-2 text-xs font-semibold text-neutral-900 sm:text-sm dark:text-white">
          <UnpackLogo className="size-5" />
          Unpack
        </div>
        <span className="rounded-full border border-neutral-200 px-2.5 py-0.5 text-[11px] text-neutral-500 dark:border-white/10 dark:text-neutral-400">
          Sign out
        </span>
      </div>

      <div className="px-4 py-8 sm:px-8 sm:py-10">
        <div className="text-center">
          <p className="text-2xl font-semibold tracking-tight text-neutral-900 sm:text-3xl dark:text-white">
            Your offers
          </p>
          <p className="mt-2 text-xs text-neutral-500 sm:text-sm">
            2 of 4 offers marked as claimed
          </p>
        </div>

        <div className="mt-8 grid gap-6 lg:grid-cols-[180px_1fr] lg:gap-8">
          <div className="hidden flex-col gap-1 lg:flex">
            {previewCategories.map((c, i) => (
              <span
                key={c}
                className={`rounded-md px-3 py-1.5 text-sm ${
                  i === 0 ? "bg-neutral-900/[0.05] text-neutral-900 dark:bg-white/[0.06] dark:text-white" : "text-neutral-500 dark:text-neutral-400"
                }`}
              >
                {c}
              </span>
            ))}
          </div>

          <div>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-sm font-medium text-neutral-900 dark:text-white">All offers</p>
              <div className="flex gap-1 rounded-lg border border-neutral-200 p-1 dark:border-white/[0.08] text-xs">
                {["All", "Claimed", "Not claimed"].map((f, i) => (
                  <span
                    key={f}
                    className={`rounded-md px-2.5 py-1 ${
                      i === 0 ? "bg-neutral-900/[0.06] text-neutral-900 dark:bg-white/[0.08] dark:text-white" : "text-neutral-500 dark:text-neutral-400"
                    }`}
                  >
                    {f}
                  </span>
                ))}
              </div>
            </div>

            <div className="mt-5 grid gap-3 sm:grid-cols-2 sm:gap-4">
              {previewOffers.map((o) => (
                <div
                  key={o.name}
                  className="rounded-xl border border-neutral-200 bg-[#fbfbfb] p-4 dark:border-white/[0.07] dark:bg-white/[0.02] sm:p-5"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div className="size-9 rounded-lg bg-neutral-200/70 dark:bg-white/10" />
                      <div>
                        <p className="text-sm font-medium text-neutral-900 dark:text-white">{o.name}</p>
                        <p className="text-xs text-neutral-500">
                          Provider · {o.category}
                        </p>
                      </div>
                    </div>
                    <span
                      className={`shrink-0 rounded-full px-2 py-0.5 text-[11px] ${
                        o.claimed
                          ? "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400"
                          : "border border-neutral-200 text-neutral-500 dark:border-white/10 dark:text-neutral-400"
                      }`}
                    >
                      {o.claimed ? "Claimed" : "Not claimed"}
                    </span>
                  </div>
                  <div className="mt-4 space-y-1.5">
                    <div className="h-2 w-full rounded bg-neutral-200/70 dark:bg-white/[0.05]" />
                    <div className="h-2 w-2/3 rounded bg-neutral-200/70 dark:bg-white/[0.05]" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function Home() {
  return (
    <div className="flex min-h-screen flex-col bg-[#fbfbfb] text-neutral-900 dark:bg-[#08090a] dark:text-neutral-100">
      <header className="mx-auto flex w-full max-w-6xl items-center justify-between px-6 py-5">
        <Link href="/" className="flex items-center gap-2 text-sm font-semibold">
          <UnpackLogo className="size-6" />
          Unpack
        </Link>
        <nav className="flex items-center gap-3 text-sm text-neutral-600 sm:gap-5 dark:text-neutral-400">
          <a href="#features" className="hidden hover:text-neutral-900 sm:inline dark:hover:text-white">
            How it works
          </a>
          <Link
            href="/login"
            className="rounded-full bg-neutral-900 px-4 py-1.5 text-white hover:bg-neutral-700 dark:bg-white dark:text-neutral-900 dark:hover:bg-neutral-200"
          >
            Sign in
          </Link>
          <ThemeToggle />
        </nav>
      </header>

      <main className="flex-1">
        <section className="mx-auto max-w-6xl px-6 pb-20 pt-16 sm:pb-24 sm:pt-24">
          <RevealGroup>
            <RevealItem as="p" className="mb-6 inline-flex rounded-full border border-neutral-200 bg-white px-3 py-1 text-xs text-neutral-600 dark:border-white/10 dark:bg-white/[0.03] dark:text-neutral-400">
              Built for students with the GitHub Student Developer Pack
            </RevealItem>
            <RevealItem as="h1" className="max-w-3xl text-[2.5rem] font-semibold leading-[1.05] tracking-[-0.03em] sm:text-6xl lg:text-[4.25rem]">
              Every student offer you&apos;re eligible for, in one calm place.
            </RevealItem>
            <RevealItem as="p" className="mt-6 max-w-xl text-base leading-relaxed text-neutral-600 sm:text-lg dark:text-neutral-400">
              Unpack helps you discover, filter, and keep track of the developer
              benefits that come with your student status.
            </RevealItem>
            <RevealItem className="mt-8 flex flex-wrap items-center gap-3">
              <Link
                href="/login"
                className="inline-flex items-center gap-2 rounded-full bg-neutral-900 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-neutral-700 dark:bg-white dark:text-neutral-900 dark:hover:bg-neutral-200"
              >
                <GitHubIcon className="size-4" />
                Connect GitHub
              </Link>
              <a
                href="#features"
                className="rounded-full border border-neutral-200 bg-white px-5 py-2.5 text-sm font-medium text-neutral-700 transition-colors hover:border-neutral-300 dark:border-white/10 dark:bg-transparent dark:text-neutral-300 dark:hover:border-white/25"
              >
                See how it works
              </a>
            </RevealItem>
          </RevealGroup>

          <DashboardPreview />
        </section>

        <section id="features" className="border-t border-neutral-200 bg-white dark:border-white/[0.06] dark:bg-[#0a0a0a]">
          <div className="mx-auto grid max-w-6xl gap-10 px-6 py-16 sm:grid-cols-3 sm:py-20">
            {features.map((f, i) => (
              <RevealOnScroll key={f.title} delay={i * 0.1}>
                <p className="font-mono text-xs text-neutral-400">0{i + 1}</p>
                <h2 className="mt-3 text-base font-semibold">{f.title}</h2>
                <p className="mt-2 text-sm leading-relaxed text-neutral-600 dark:text-neutral-400">{f.body}</p>
              </RevealOnScroll>
            ))}
          </div>
        </section>
      </main>

      <footer className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-3 px-6 py-8 text-xs text-neutral-500">
        <span className="flex items-center gap-2">
          <UnpackLogo className="size-5" />
          Unpack
        </span>
        <span>An independent project, not affiliated with GitHub.</span>
      </footer>
    </div>
  );
}

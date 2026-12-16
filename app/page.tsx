import Link from "next/link";
import { GitHubIcon } from "@/components/github-icon";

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

export default function Home() {
  return (
    <div className="flex min-h-screen flex-col bg-[#fbfbfb] text-neutral-900">
      <header className="mx-auto flex w-full max-w-6xl items-center justify-between px-6 py-5">
        <Link href="/" className="flex items-center gap-2 text-sm font-semibold">
          <span className="inline-block size-4 rounded-[4px] bg-neutral-900" />
          Student Pack
        </Link>
        <nav className="flex items-center gap-5 text-sm text-neutral-600">
          <a href="#features" className="hidden hover:text-neutral-900 sm:inline">
            How it works
          </a>
          <Link
            href="/login"
            className="rounded-full bg-neutral-900 px-4 py-1.5 text-white hover:bg-neutral-700"
          >
            Sign in
          </Link>
        </nav>
      </header>

      <main className="flex-1">
        <section className="mx-auto max-w-6xl px-6 pb-16 pt-20 sm:pt-28">
          <p className="mb-5 inline-flex rounded-full border border-neutral-200 bg-white px-3 py-1 text-xs text-neutral-600">
            Built for students with the GitHub Student Developer Pack
          </p>
          <h1 className="max-w-3xl text-4xl font-semibold leading-[1.08] tracking-tight sm:text-6xl">
            Every student offer you&apos;re eligible for, in one calm place.
          </h1>
          <p className="mt-6 max-w-xl text-lg leading-relaxed text-neutral-600">
            Student Pack helps you discover, filter, and keep track of the developer
            benefits that come with your student status.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Link
              href="/login"
              className="inline-flex items-center gap-2 rounded-full bg-neutral-900 px-5 py-2.5 text-sm font-medium text-white hover:bg-neutral-700"
            >
              <GitHubIcon className="size-4" />
              Connect GitHub
            </Link>
            <a
              href="#features"
              className="rounded-full border border-neutral-200 bg-white px-5 py-2.5 text-sm font-medium text-neutral-700 hover:border-neutral-300"
            >
              See how it works
            </a>
          </div>

          <div className="mt-16 overflow-hidden rounded-xl border border-neutral-200 bg-[#0b0b0c] shadow-[0_20px_60px_-30px_rgba(0,0,0,0.35)]">
            <div className="flex items-center gap-1.5 border-b border-white/10 px-4 py-3">
              <span className="size-2.5 rounded-full bg-white/15" />
              <span className="size-2.5 rounded-full bg-white/15" />
              <span className="size-2.5 rounded-full bg-white/15" />
            </div>
            <div className="grid gap-4 p-6 sm:grid-cols-3">
              {["Cloud credits", "Domains", "Design tools", "Learning", "Databases", "APIs"].map(
                (label) => (
                  <div
                    key={label}
                    className="rounded-lg border border-white/10 bg-white/[0.03] p-4"
                  >
                    <div className="size-8 rounded-md bg-white/10" />
                    <p className="mt-4 text-sm font-medium text-white">{label}</p>
                    <p className="mt-1 text-xs text-neutral-500">Offer preview</p>
                  </div>
                ),
              )}
            </div>
          </div>
        </section>

        <section id="features" className="border-t border-neutral-200 bg-white">
          <div className="mx-auto grid max-w-6xl gap-8 px-6 py-16 sm:grid-cols-3">
            {features.map((f) => (
              <div key={f.title}>
                <h2 className="text-base font-semibold">{f.title}</h2>
                <p className="mt-2 text-sm leading-relaxed text-neutral-600">{f.body}</p>
              </div>
            ))}
          </div>
        </section>
      </main>

      <footer className="mx-auto w-full max-w-6xl px-6 py-8 text-xs text-neutral-500">
        Student Pack is an independent project and is not affiliated with GitHub.
      </footer>
    </div>
  );
}

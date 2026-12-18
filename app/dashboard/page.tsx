import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentSession, signOutToHome } from "@/auth";
import { isUniversityVerified } from "@/lib/university-confirmation";
import { OfferCard, SidebarItem } from "@/components/dashboard-motion";
import { ThemeToggle } from "@/components/theme-toggle";
import { UnpackLogo } from "@/components/unpack-logo";

const categories = [
  "All offers",
  "Essentials",
  "Cloud & hosting",
  "Domains",
  "Design",
  "Learning",
  "Databases",
  "Developer tools",
];

// Placeholder catalog until the real offer list is wired in.
const offers = [
  { name: "Cloud credits", by: "Provider", category: "Cloud & hosting", claimed: true },
  { name: "Free domain", by: "Provider", category: "Domains", claimed: false },
  { name: "Design tools", by: "Provider", category: "Design", claimed: false },
  { name: "Courses", by: "Provider", category: "Learning", claimed: true },
  { name: "Database tier", by: "Provider", category: "Databases", claimed: false },
  { name: "IDE license", by: "Provider", category: "Developer tools", claimed: false },
];

export default async function DashboardPage() {
  const session = await getCurrentSession();
  if (!session?.user) redirect("/login");
  // Offers are only for verified students: signed-in users who haven't opened
  // the confirmation link sent to their university email go to /verify.
  // The result is read from the database, so it survives sign-out.
  if (!(await isUniversityVerified(session.user.id))) redirect("/verify");

  const claimed = offers.filter((o) => o.claimed).length;

  return (
    <div className="min-h-screen bg-[#fbfbfb] text-neutral-800 dark:bg-[#08090a] dark:text-neutral-200">
      <header className="border-b border-neutral-200 dark:border-white/[0.06]">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <Link href="/" className="flex items-center gap-2 text-sm font-semibold text-neutral-900 dark:text-white">
            <UnpackLogo className="size-6" />
            Unpack
          </Link>
          <div className="flex items-center gap-3 text-sm text-neutral-600 sm:gap-4 dark:text-neutral-400">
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
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-6 py-14">
        <div className="text-center">
          <h1 className="text-4xl font-semibold tracking-tight text-neutral-900 dark:text-white">Your offers</h1>
          <p className="mt-3 text-sm text-neutral-500">
            {claimed} of {offers.length} placeholder offers marked as claimed
          </p>
        </div>

        <div className="mt-14 grid gap-10 lg:grid-cols-[200px_1fr]">
          <aside>
            <nav className="flex flex-row flex-wrap gap-1 lg:flex-col">
              {categories.map((c, i) => (
                <SidebarItem key={c} active={i === 0}>
                  {c}
                </SidebarItem>
              ))}
            </nav>
          </aside>

          <section>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-sm font-medium text-neutral-900 dark:text-white">All offers</h2>
                <p className="mt-1 text-sm text-neutral-500">
                  Placeholder cards. The published catalog will load here.
                </p>
              </div>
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

            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              {offers.map((o) => (
                <OfferCard
                  key={o.name}
                  className="rounded-xl border border-neutral-200 bg-white p-5 transition-[border-color,box-shadow] duration-300 hover:border-neutral-300 hover:shadow-[0_12px_30px_-18px_rgba(0,0,0,0.25)] motion-reduce:transition-none dark:border-white/[0.07] dark:bg-white/[0.02] dark:hover:border-white/[0.14] dark:hover:shadow-[0_12px_30px_-18px_rgba(0,0,0,0.8)]"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div className="size-9 rounded-lg bg-neutral-200/70 dark:bg-white/10" />
                      <div>
                        <h3 className="text-sm font-medium text-neutral-900 dark:text-white">{o.name}</h3>
                        <p className="text-xs text-neutral-500">
                          {o.by} · {o.category}
                        </p>
                      </div>
                    </div>
                    <span
                      className={`rounded-full px-2 py-0.5 text-[11px] ${
                        o.claimed
                          ? "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400"
                          : "border border-neutral-200 text-neutral-500 dark:border-white/10 dark:text-neutral-400"
                      }`}
                    >
                      {o.claimed ? "Claimed" : "Not claimed"}
                    </span>
                  </div>
                  <p className="mt-4 text-sm leading-relaxed text-neutral-600 dark:text-neutral-400">
                    Short description of what this student offer includes.
                  </p>
                </OfferCard>
              ))}
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}

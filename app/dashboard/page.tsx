import { redirect } from "next/navigation";
import { getCurrentSession, signOutToHome } from "@/auth";
import { isUniversityVerified } from "@/lib/university-confirmation";
import { DashboardIcon } from "@/components/dashboard-icon";
import { PackShelf } from "@/components/pack-shelf";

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

const description = "Short description of what this student offer includes.";

// Placeholder catalog until the real offer list is wired in.
const offers = [
  { name: "Cloud credits", by: "Provider", category: "Cloud & hosting", claimed: true, description },
  { name: "Free domain", by: "Provider", category: "Domains", claimed: false, description },
  { name: "Design tools", by: "Provider", category: "Design", claimed: false, description },
  { name: "Courses", by: "Provider", category: "Learning", claimed: true, description },
  { name: "Database tier", by: "Provider", category: "Databases", claimed: false, description },
  { name: "IDE license", by: "Provider", category: "Developer tools", claimed: false, description },
];

export default async function DashboardPage() {
  const session = await getCurrentSession();
  if (!session?.user) redirect("/login");
  // Offers are only for verified students: signed-in users who haven't opened
  // the confirmation link sent to their university email go to /verify.
  // The result is read from the database, so it survives sign-out.
  if (!(await isUniversityVerified(session.user.id))) redirect("/verify");

  return (
    <PackShelf
      categories={categories}
      offers={offers}
      userName={session.user.name || session.user.email || "Student"}
      signOut={
        <form
          action={async () => {
            "use server";
            await signOutToHome();
          }}
        >
          <button type="submit" className="ps-icon-button" aria-label="Sign out" title="Sign out">
            <DashboardIcon name="out" size={16} />
          </button>
        </form>
      }
    />
  );
}

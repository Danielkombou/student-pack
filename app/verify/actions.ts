"use server";

import { redirect } from "next/navigation";
import { auth, unstable_update } from "@/auth";
import { checkUniversityEmail } from "@/lib/university-email";

export type VerifyState = {
  status: "idle" | "invalid" | "rejected";
  email: string;
  message?: string;
};

export async function verifyUniversityEmail(
  _prev: VerifyState,
  formData: FormData,
): Promise<VerifyState> {
  const session = await auth();
  if (!session?.user) redirect("/login");

  const raw = formData.get("email");
  const email = typeof raw === "string" ? raw : "";
  const check = checkUniversityEmail(email);

  if (!check.ok && check.reason === "invalid") {
    return {
      status: "invalid",
      email,
      message: "That doesn't look like an email address. Please enter your university email, for example name@university.edu.",
    };
  }

  // The jwt callback re-checks the email against the allowlist and stores the
  // verification method and result in the session token.
  await unstable_update({ user: { universityEmail: check.email } });

  if (!check.ok) {
    return {
      status: "rejected",
      email: check.email,
      message: `We couldn't verify ${check.domain}. Unpack needs a university email address, such as one ending in .edu or issued by your university. Please try again with your university email.`,
    };
  }

  redirect("/dashboard");
}

"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getCurrentSession } from "@/lib/auth";
import { isDatabaseConfigured } from "@/lib/db";
import { checkUniversityEmail } from "@/lib/university-email";
import {
  getVerificationStatus,
  startUniversityConfirmation,
  type StartResult,
} from "@/lib/university-confirmation";

export type VerifyState = {
  status: "idle" | "invalid" | "rejected" | "sent" | "error";
  email: string;
  message?: string;
};

function messageFor(result: StartResult): VerifyState {
  if (result.ok) {
    return {
      status: "sent",
      email: result.email,
      message: `We sent a confirmation link to ${result.email}. Open it to finish verifying your student status.`,
    };
  }
  const email = result.email ?? "";
  switch (result.reason) {
    case "already_verified":
      return { status: "sent", email, message: "Your university email is already confirmed." };
    case "email_taken":
      return {
        status: "error",
        email,
        message: "That university email is already confirmed on another Unpack account.",
      };
    case "cooldown":
      return {
        status: "error",
        email,
        message: "A confirmation email was sent less than a minute ago. Please check your inbox, or wait a minute before asking for another.",
      };
    case "not_configured":
      return {
        status: "error",
        email,
        message: "We couldn't send the confirmation email because email sending isn't set up yet. You are not verified yet. Please try again later.",
      };
    case "send_failed":
      return {
        status: "error",
        email,
        message: "We couldn't send the confirmation email right now. You are not verified yet. Please try again in a few minutes.",
      };
    default:
      return {
        status: "error",
        email,
        message: "Verification is temporarily unavailable. Please try again later.",
      };
  }
}

export async function verifyUniversityEmail(
  _prev: VerifyState,
  formData: FormData,
): Promise<VerifyState> {
  const session = await getCurrentSession();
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

  if (!check.ok) {
    return {
      status: "rejected",
      email: check.email,
      message: `We couldn't verify ${check.domain}. Unpack needs a university email address, such as one ending in .edu or issued by your university. Please try again with your university email.`,
    };
  }

  // A domain match only chooses the address. The student is verified only
  // after opening the confirmation link sent to this inbox.
  const result = await startUniversityConfirmation(session.user.id, check.email, "entered");
  if (!result.ok && result.reason === "already_verified") redirect("/dashboard");
  revalidatePath("/verify");
  return messageFor(result);
}

/** Sends a new confirmation link to the address already chosen for this student. */
export async function resendUniversityConfirmation(): Promise<void> {
  const session = await getCurrentSession();
  if (!session?.user) redirect("/login");
  if (!isDatabaseConfigured()) redirect("/verify?notice=unavailable");

  const status = await getVerificationStatus(session.user.id);
  if (status.state === "verified") redirect("/dashboard");
  if (status.state !== "pending") redirect("/verify?change=1");

  const result = await startUniversityConfirmation(session.user.id, status.email, status.source);
  revalidatePath("/verify");
  if (result.ok) redirect("/verify?notice=sent");
  redirect(`/verify?notice=${result.reason}`);
}

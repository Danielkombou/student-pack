"use server";

import { signInWithGitHub } from "@/auth";

export async function continueWithGitHub(): Promise<void> {
  await signInWithGitHub();
}

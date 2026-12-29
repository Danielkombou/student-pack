"use client";

import { useActionState } from "react";
import { verifyUniversityEmail, type VerifyState } from "./actions";

const initialState: VerifyState = { status: "idle", email: "" };

export function VerifyForm({ defaultEmail = "" }: { defaultEmail?: string }) {
  const [state, formAction, pending] = useActionState(verifyUniversityEmail, initialState);
  const hasError = state.status === "invalid" || state.status === "rejected" || state.status === "error";

  return (
    <form action={formAction} className="mt-8" noValidate>
      <label htmlFor="university-email" className="block text-sm font-medium text-neutral-900 dark:text-neutral-100">
        University email
      </label>
      <input
        id="university-email"
        name="email"
        type="email"
        inputMode="email"
        autoComplete="email"
        required
        defaultValue={state.status === "idle" ? defaultEmail : state.email}
        placeholder="you@university.edu"
        aria-invalid={hasError || undefined}
        aria-describedby={hasError || state.status === "sent" ? "university-email-message" : undefined}
        className={`mt-2 h-11 w-full rounded-lg border bg-white px-3 text-sm text-neutral-900 outline-none placeholder:text-neutral-400 focus:border-neutral-400 dark:bg-white/[0.03] dark:text-neutral-100 dark:placeholder:text-neutral-500 dark:focus:border-white/30 ${
          hasError
            ? "border-red-400 dark:border-red-400/60"
            : "border-neutral-200 dark:border-white/10"
        }`}
      />

      {hasError && (
        <p
          id="university-email-message"
          role="alert"
          className="mt-3 rounded-lg border border-neutral-200 bg-neutral-50 px-3 py-2.5 text-sm leading-relaxed text-neutral-700 dark:border-white/10 dark:bg-white/[0.03] dark:text-neutral-300"
        >
          {state.message}
        </p>
      )}

      {state.status === "sent" && (
        <p
          id="university-email-message"
          role="status"
          className="mt-3 rounded-lg border border-emerald-500/30 bg-emerald-500/5 px-3 py-2.5 text-sm leading-relaxed text-neutral-700 dark:text-neutral-300"
        >
          {state.message}
        </p>
      )}

      <button
        type="submit"
        disabled={pending}
        className="mt-5 flex h-11 w-full items-center justify-center rounded-lg bg-neutral-900 text-sm font-medium text-white transition-colors hover:bg-neutral-700 disabled:opacity-60 dark:bg-neutral-300 dark:text-neutral-900 dark:hover:bg-white"
      >
        {pending ? "Sending…" : "Send confirmation link"}
      </button>
    </form>
  );
}

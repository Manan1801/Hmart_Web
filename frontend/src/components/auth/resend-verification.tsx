"use client";

import { useActionState } from "react";
import { resendVerificationAction } from "@/src/lib/auth/actions";
import { initialAuthActionState } from "@/src/lib/auth/types";
import { AuthMessage } from "./auth-message";

/** Small form that re-sends the email verification link. */
export function ResendVerification({ email, label = "Resend verification email" }: { email: string; label?: string }) {
  const [state, formAction, pending] = useActionState(
    resendVerificationAction,
    initialAuthActionState,
  );

  return (
    <form action={formAction} className="space-y-3">
      <input name="email" type="hidden" value={email} />
      <button
        className="flex h-11 w-full items-center justify-center rounded-full border border-zinc-300 bg-white px-4 text-sm font-semibold text-zinc-800 transition-colors hover:border-green-500 hover:text-green-700 disabled:opacity-60"
        disabled={pending || !email}
        type="submit"
      >
        {pending ? "Sending…" : label}
      </button>
      <AuthMessage state={state} />
    </form>
  );
}

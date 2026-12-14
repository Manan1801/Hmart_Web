"use client";

import { useActionState } from "react";
import { forgotPasswordAction } from "@/src/lib/auth/actions";
import { initialAuthActionState } from "@/src/lib/auth/types";
import { AuthMessage } from "./auth-message";
import { TextField } from "./auth-fields";
import { CheckEmail } from "./check-email";
import { SubmitButton } from "./submit-button";

export function ForgotPasswordForm({ notice }: { notice?: string }) {
  const [state, formAction] = useActionState(
    forgotPasswordAction,
    initialAuthActionState,
  );

  if (state.status === "success") {
    return (
      <CheckEmail
        description="If an HMART account exists, we've sent a password reset link to"
        email={state.message}
        title="Check your email"
      />
    );
  }

  return (
    <form action={formAction} className="space-y-5" key={state.message}>
      {notice && state.status === "idle" ? <AuthMessage message={notice} tone="error" /> : null}
      <AuthMessage state={state} />
      <TextField autoComplete="email" defaultValue={state.fields?.email} label="Email" name="email" placeholder="you@example.com" required type="email" />
      <SubmitButton pendingText="Sending link…">Email me a reset link</SubmitButton>
    </form>
  );
}

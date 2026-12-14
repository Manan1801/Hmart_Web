"use client";

import { useActionState } from "react";
import { signUpAction } from "@/src/lib/auth/actions";
import { initialAuthActionState } from "@/src/lib/auth/types";
import { AuthMessage } from "./auth-message";
import { PasswordField, TextField } from "./auth-fields";
import { CheckEmail } from "./check-email";
import { ResendVerification } from "./resend-verification";
import { SubmitButton } from "./submit-button";

export function SignupForm() {
  const [state, formAction] = useActionState(signUpAction, initialAuthActionState);

  if (state.status === "success") {
    return (
      <CheckEmail
        description="We've sent a verification link to"
        email={state.message}
        title="Verify your email to finish"
      >
        <ResendVerification email={state.message} label="Didn't get it? Resend email" />
      </CheckEmail>
    );
  }

  return (
    <form action={formAction} className="space-y-5" key={state.message}>
      <AuthMessage state={state} />

      <TextField autoComplete="name" defaultValue={state.fields?.fullName} label="Full name" minLength={2} name="fullName" placeholder="Your name" required type="text" />
      <TextField autoComplete="email" defaultValue={state.fields?.email} label="Email" name="email" placeholder="you@example.com" required type="email" />
      <PasswordField
        autoComplete="new-password"
        hint="At least 8 characters, with letters and numbers."
        label="Password"
        minLength={8}
        name="password"
        required
      />
      <PasswordField autoComplete="new-password" label="Confirm password" minLength={8} name="confirmPassword" required />

      <SubmitButton pendingText="Creating account…">Create account</SubmitButton>

      <p className="text-center text-xs leading-5 text-zinc-500">
        We&apos;ll email you a link to verify your address before your first sign in.
      </p>
    </form>
  );
}

"use client";

import Link from "next/link";
import { useActionState } from "react";
import { resetPasswordAction } from "@/src/lib/auth/actions";
import { initialAuthActionState } from "@/src/lib/auth/types";
import { AuthMessage } from "./auth-message";
import { PasswordField } from "./auth-fields";
import { SubmitButton } from "./submit-button";

type ResetPasswordFormProps = {
  canReset: boolean;
};

export function ResetPasswordForm({ canReset }: ResetPasswordFormProps) {
  const [state, formAction] = useActionState(
    resetPasswordAction,
    initialAuthActionState,
  );

  if (!canReset) {
    return (
      <div className="space-y-5">
        <AuthMessage
          message="Your reset link is invalid or has expired. Request a new reset link."
          tone="error"
        />
        <Link
          className="flex h-12 w-full items-center justify-center rounded-full bg-green-600 px-4 text-sm font-bold text-white transition-colors hover:bg-green-700"
          href="/forgot-password"
        >
          Request a new reset link
        </Link>
      </div>
    );
  }

  return (
    <form action={formAction} className="space-y-5">
      <AuthMessage state={state} />

      <PasswordField
        autoComplete="new-password"
        hint="At least 8 characters, with letters and numbers."
        label="New password"
        minLength={8}
        name="password"
        required
      />
      <PasswordField autoComplete="new-password" label="Confirm new password" minLength={8} name="confirmPassword" required />

      <SubmitButton pendingText="Updating password...">
        Update password
      </SubmitButton>
    </form>
  );
}

"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { loginAction } from "@/src/lib/auth/actions";
import { initialAuthActionState } from "@/src/lib/auth/types";
import { AuthMessage } from "./auth-message";
import { PasswordField, TextField } from "./auth-fields";
import { ResendVerification } from "./resend-verification";
import { SubmitButton } from "./submit-button";

type LoginFormProps = {
  nextPath: string;
  notice?: { message: string; tone: "success" | "error" | "info" };
};

export function LoginForm({ nextPath, notice }: LoginFormProps) {
  const [state, formAction] = useActionState(loginAction, initialAuthActionState);
  const [email, setEmail] = useState("");

  return (
    <div className="space-y-5">
      <form action={formAction} className="space-y-5" key={state.message}>
        {notice && state.status === "idle" ? (
          <AuthMessage message={notice.message} tone={notice.tone} />
        ) : null}
        <AuthMessage state={state} />
        <input name="next" type="hidden" value={nextPath} />

        <TextField
          autoComplete="email"
          defaultValue={state.fields?.email}
          label="Email"
          name="email"
          onChange={(event) => setEmail(event.target.value.trim())}
          placeholder="you@example.com"
          required
          type="email"
        />

        <div>
          <PasswordField autoComplete="current-password" label="Password" name="password" required />
          <div className="mt-2 flex justify-end">
            <Link className="text-sm font-semibold text-green-700 hover:text-green-800" href="/forgot-password">
              Forgot password?
            </Link>
          </div>
        </div>

        <SubmitButton pendingText="Signing in…">Sign in</SubmitButton>
      </form>

      {state.code === "email_not_confirmed" ? <ResendVerification email={email || state.fields?.email || ""} /> : null}
    </div>
  );
}

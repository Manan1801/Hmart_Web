"use server";

import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { createClient } from "@/src/lib/supabase/server";
import { PASSWORD_RECOVERY_COOKIE } from "./recovery";
import type { AuthActionState } from "./types";
import { getSafeRedirectPath } from "./redirects";

function getStringValue(formData: FormData, key: string) {
  const value = formData.get(key);

  return typeof value === "string" ? value.trim() : "";
}

// Passwords are not trimmed: spaces are valid password characters.
function getPasswordValue(formData: FormData, key: string) {
  const value = formData.get(key);

  return typeof value === "string" ? value : "";
}

function validateEmail(email: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function validatePassword(password: string): string | null {
  if (password.length < 8) return "Password must be at least 8 characters.";
  if (!/[A-Za-z]/.test(password) || !/\d/.test(password)) {
    return "Password must include at least one letter and one number.";
  }
  return null;
}

/**
 * Turns Supabase Auth errors into messages a shopper can act on.
 */
function friendlyAuthError(message: string, code?: string): string {
  const text = `${code ?? ""} ${message}`.toLowerCase();

  if (text.includes("invalid login credentials") || text.includes("invalid_credentials")) {
    return "Incorrect email or password.";
  }
  if (text.includes("email not confirmed") || text.includes("email_not_confirmed")) {
    return "Please verify your email first. Check your inbox for the verification link, or resend it below.";
  }
  if (text.includes("rate limit") || text.includes("over_email_send_rate_limit") || text.includes("too many")) {
    return "Too many emails were requested. Please wait a few minutes and try again.";
  }
  if (text.includes("already registered") || text.includes("user_already_exists")) {
    return "An account with this email already exists. Sign in instead, or reset your password.";
  }
  if (text.includes("weak") || text.includes("weak_password")) {
    return "That password is too weak. Use at least 8 characters with letters and numbers.";
  }
  if (text.includes("same_password") || text.includes("should be different")) {
    return "Your new password must be different from your current one.";
  }
  if (text.includes("signup") && text.includes("disabled")) {
    return "New sign ups are currently disabled. Please contact support.";
  }
  if (text.includes("error sending") || text.includes("smtp")) {
    return "We couldn't send the email right now. Please try again shortly or contact support.";
  }

  return "Something went wrong. Please try again.";
}

/**
 * The public URL used in email links. NEXT_PUBLIC_SITE_URL wins so links
 * always point at the real domain (it must be in Supabase's Redirect URLs).
 */
async function getSiteUrl() {
  if (process.env.NEXT_PUBLIC_SITE_URL) {
    return process.env.NEXT_PUBLIC_SITE_URL.replace(/\/$/, "");
  }

  const headerStore = await headers();
  const origin = headerStore.get("origin");

  if (origin) {
    return origin;
  }

  const host = headerStore.get("x-forwarded-host") ?? headerStore.get("host");
  if (host) {
    const proto = headerStore.get("x-forwarded-proto") ?? "https";
    return `${proto}://${host}`;
  }

  return "http://localhost:3000";
}

function callbackUrl(siteUrl: string, next: string) {
  return `${siteUrl}/auth/callback?next=${encodeURIComponent(next)}`;
}

export async function signUpAction(
  _previousState: AuthActionState,
  formData: FormData,
): Promise<AuthActionState> {
  const fullName = getStringValue(formData, "fullName");
  const email = getStringValue(formData, "email").toLowerCase();
  const password = getPasswordValue(formData, "password");
  const confirmPassword = getPasswordValue(formData, "confirmPassword");

  if (fullName.length < 2) {
    return { status: "error", fields: { fullName, email }, message: "Enter your full name." };
  }

  if (!validateEmail(email)) {
    return { status: "error", fields: { fullName, email }, message: "Enter a valid email address." };
  }

  const passwordProblem = validatePassword(password);
  if (passwordProblem) {
    return { status: "error", fields: { fullName, email }, message: passwordProblem };
  }

  if (password !== confirmPassword) {
    return { status: "error", fields: { fullName, email }, message: "Passwords do not match." };
  }

  const supabase = await createClient();
  const siteUrl = await getSiteUrl();

  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      emailRedirectTo: callbackUrl(siteUrl, "/?welcome=1"),
      data: {
        full_name: fullName,
      },
    },
  });

  if (error) {
    return { status: "error", fields: { fullName, email }, message: friendlyAuthError(error.message, error.code) };
  }

  // Email confirmation turned off in Supabase: the user is signed in already.
  if (data.session) {
    redirect("/?welcome=1");
  }

  // Supabase hides existing accounts by returning a user with no identities
  // and sends no email. Say so instead of claiming an account was created.
  if (data.user && (data.user.identities?.length ?? 0) === 0) {
    return {
      status: "error",
      fields: { fullName, email },
      message:
        "An account with this email already exists. Sign in instead, or use “Forgot password” to reset it.",
    };
  }

  return {
    status: "success",
    message: email,
  };
}

export async function loginAction(
  _previousState: AuthActionState,
  formData: FormData,
): Promise<AuthActionState> {
  const email = getStringValue(formData, "email").toLowerCase();
  const password = getPasswordValue(formData, "password");
  const next = getSafeRedirectPath(formData.get("next"));

  if (!validateEmail(email)) {
    return { status: "error", fields: { email }, message: "Enter a valid email address." };
  }

  if (!password) {
    return { status: "error", fields: { email }, message: "Enter your password." };
  }

  const supabase = await createClient();

  const { error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (error) {
    const unconfirmed = /not confirmed|email_not_confirmed/i.test(`${error.code} ${error.message}`);
    return {
      status: "error",
      fields: { email },
      message: friendlyAuthError(error.message, error.code),
      code: unconfirmed ? "email_not_confirmed" : undefined,
    };
  }

  redirect(next);
}

export async function resendVerificationAction(
  _previousState: AuthActionState,
  formData: FormData,
): Promise<AuthActionState> {
  const email = getStringValue(formData, "email").toLowerCase();

  if (!validateEmail(email)) {
    return { status: "error", message: "Enter a valid email address." };
  }

  const supabase = await createClient();
  const siteUrl = await getSiteUrl();
  const { error } = await supabase.auth.resend({
    type: "signup",
    email,
    options: { emailRedirectTo: callbackUrl(siteUrl, "/?welcome=1") },
  });

  if (error) {
    return { status: "error", message: friendlyAuthError(error.message, error.code) };
  }

  return {
    status: "success",
    message: `A new verification link has been sent to ${email}. It can take a minute or two to arrive; check spam too.`,
  };
}

export async function forgotPasswordAction(
  _previousState: AuthActionState,
  formData: FormData,
): Promise<AuthActionState> {
  const email = getStringValue(formData, "email").toLowerCase();

  if (!validateEmail(email)) {
    return { status: "error", fields: { email }, message: "Enter a valid email address." };
  }

  const supabase = await createClient();
  const siteUrl = await getSiteUrl();

  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: callbackUrl(siteUrl, "/reset-password"),
  });

  // Only rate-limit / delivery problems are surfaced; anything else gets the
  // same answer so the form never reveals which emails have accounts.
  if (error && /rate limit|smtp|error sending/i.test(error.message)) {
    return { status: "error", fields: { email }, message: friendlyAuthError(error.message, error.code) };
  }

  return {
    status: "success",
    message: email,
  };
}

export async function resetPasswordAction(
  _previousState: AuthActionState,
  formData: FormData,
): Promise<AuthActionState> {
  const password = getPasswordValue(formData, "password");
  const confirmPassword = getPasswordValue(formData, "confirmPassword");

  const passwordProblem = validatePassword(password);
  if (passwordProblem) {
    return { status: "error", message: passwordProblem };
  }

  if (password !== confirmPassword) {
    return { status: "error", message: "Passwords do not match." };
  }

  const supabase = await createClient();
  const cookieStore = await cookies();

  if (cookieStore.get(PASSWORD_RECOVERY_COOKIE)?.value !== "1") {
    return {
      status: "error",
      message: "Your reset link is invalid or has expired. Request a new one.",
    };
  }

  const { data } = await supabase.auth.getUser();

  if (!data.user) {
    return {
      status: "error",
      message: "Your reset link is invalid or has expired. Request a new one.",
    };
  }

  const { error } = await supabase.auth.updateUser({
    password,
  });

  if (error) {
    return { status: "error", message: friendlyAuthError(error.message, error.code) };
  }

  cookieStore.delete(PASSWORD_RECOVERY_COOKIE);
  await supabase.auth.signOut();
  redirect("/login?reset=1");
}

export async function logoutAction() {
  const supabase = await createClient();

  await supabase.auth.signOut();
  redirect("/login?loggedOut=1");
}

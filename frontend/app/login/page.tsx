import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AuthCard } from "@/src/components/auth/auth-card";
import { LoginForm } from "@/src/components/auth/login-form";
import { getSafeRedirectPath } from "@/src/lib/auth/redirects";
import { getCurrentUser } from "@/src/lib/auth/session";

export const metadata: Metadata = { title: "Sign in" };

type LoginPageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

type Notice = { message: string; tone: "success" | "error" | "info" };

function getNotice(params: Record<string, string | string[] | undefined>): Notice | undefined {
  if (params.verified === "1") {
    return { message: "Email verified. You can now sign in.", tone: "success" };
  }
  if (params.reset === "1") {
    return { message: "Password updated. Sign in with your new password.", tone: "success" };
  }
  if (params.loggedOut === "1") {
    return { message: "You have been signed out.", tone: "info" };
  }
  switch (params.authError) {
    case "other-device":
      return {
        message:
          "Your email is verified. The link was opened in a different browser, so please sign in here with your email and password.",
        tone: "success",
      };
    case "expired":
      return {
        message: "That link has expired. Sign in below, or request a new verification email after trying to sign in.",
        tone: "error",
      };
    case "invalid":
    case "callback":
      return {
        message: "That link is invalid or was already used. Try signing in; if your email isn't verified yet you can resend the link.",
        tone: "error",
      };
  }
  if (typeof params.next === "string" && params.next !== "/") {
    return { message: "Please sign in to continue.", tone: "info" };
  }
  return undefined;
}

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const params = await searchParams;
  const nextPath = getSafeRedirectPath(params.next);

  if (await getCurrentUser()) {
    redirect(nextPath);
  }

  return (
    <AuthCard
      footer={{
        text: "New to HMART?",
        label: "Create an account",
        href: nextPath !== "/" ? `/signup?next=${encodeURIComponent(nextPath)}` : "/signup",
      }}
      subtitle="Welcome back! Sign in with your email and password."
      title="Sign in"
    >
      <LoginForm nextPath={nextPath} notice={getNotice(params)} />
    </AuthCard>
  );
}

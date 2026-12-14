import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AuthCard } from "@/src/components/auth/auth-card";
import { ForgotPasswordForm } from "@/src/components/auth/forgot-password-form";
import { getCurrentUser } from "@/src/lib/auth/session";

export const metadata: Metadata = { title: "Forgot password" };

type Props = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default async function ForgotPasswordPage({ searchParams }: Props) {
  const params = await searchParams;
  const user = await getCurrentUser();

  if (user) {
    redirect("/account");
  }

  const notice =
    params.error === "expired"
      ? "That reset link has expired. Enter your email to get a new one."
      : params.error
        ? "That reset link is invalid or was already used. Enter your email to get a new one."
        : undefined;

  return (
    <AuthCard
      footer={{
        text: "Remembered your password?",
        label: "Sign in",
        href: "/login",
      }}
      subtitle="Enter the email you signed up with and we'll email you a secure link to choose a new password."
      title="Forgot your password?"
    >
      <ForgotPasswordForm notice={notice} />
    </AuthCard>
  );
}

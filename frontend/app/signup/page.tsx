import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AuthCard } from "@/src/components/auth/auth-card";
import { SignupForm } from "@/src/components/auth/signup-form";
import { getCurrentUser } from "@/src/lib/auth/session";

export const metadata: Metadata = { title: "Create account" };
export const dynamic = "force-dynamic";

export default async function SignupPage() {
  if (await getCurrentUser()) {
    redirect("/");
  }

  return (
    <AuthCard
      footer={{
        text: "Already have an account?",
        label: "Sign in",
        href: "/login",
      }}
      subtitle="Create your HMART account with your email and a password. We'll send a link to verify your email."
      title="Create your account"
    >
      <SignupForm />
    </AuthCard>
  );
}

import type { Metadata } from "next";
import type { ReactNode } from "react";
import { AdminSidebar } from "@/src/components/admin/admin-sidebar";
import { AdminTopNav } from "@/src/components/admin/admin-top-nav";
import { requireRole } from "@/src/lib/auth/roles";
import { getCurrentUser } from "@/src/lib/auth/session";

export const metadata: Metadata = {
  title: { default: "Admin", template: "%s | HMART Admin" },
  robots: { index: false, follow: false },
};

export default async function AdminLayout({ children }: { children: ReactNode }) {
  await requireRole("admin", "/admin");
  const user = await getCurrentUser();
  const email = user?.email ?? "";
  const metaName = user?.user_metadata?.full_name;
  const summary = {
    name: typeof metaName === "string" && metaName.trim() ? metaName.trim() : email.split("@")[0] || "Admin",
    email,
  };

  return (
    <div className="min-h-screen bg-[#f5f7f4] text-zinc-950">
      <AdminSidebar user={summary} />
      <div className="lg:pl-64">
        <AdminTopNav user={summary} />
        <main className="mx-auto max-w-[1440px] px-4 py-6 sm:px-6 lg:px-8 lg:py-8">{children}</main>
      </div>
    </div>
  );
}

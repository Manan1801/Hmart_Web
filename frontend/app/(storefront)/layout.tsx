import { StorefrontFooter, StorefrontHeader } from "@/src/components/storefront/storefront-shell";
import { getCurrentUser } from "@/src/lib/auth/session";
import { getStorefrontDepartments } from "@/src/lib/storefront/categories";

export default async function StorefrontLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [user, { departments }] = await Promise.all([
    getCurrentUser(),
    getStorefrontDepartments(),
  ]);

  return (
    <div className="flex min-h-screen flex-col bg-[#f8faf7] text-zinc-950">
      <StorefrontHeader departments={departments} userEmail={user?.email ?? null} userName={user?.user_metadata?.full_name ?? null} />
      <main className="flex-1">{children}</main>
      <StorefrontFooter departments={departments} userEmail={user?.email ?? null} />
    </div>
  );
}

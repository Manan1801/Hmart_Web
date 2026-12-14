"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { logoutAction } from "@/src/lib/auth/actions";
import { AdminIcon, type AdminIconName } from "./admin-icons";

type NavItem = { label: string; href: string; icon: AdminIconName };

const navigationGroups: { title: string; items: NavItem[] }[] = [
  {
    title: "Overview",
    items: [
      { label: "Dashboard", href: "/admin", icon: "dashboard" },
      { label: "Reports", href: "/admin/reports", icon: "reports" },
    ],
  },
  {
    title: "Catalog",
    items: [
      { label: "Products", href: "/admin/products", icon: "products" },
      { label: "Categories", href: "/admin/categories", icon: "categories" },
      { label: "Inventory", href: "/admin/inventory", icon: "inventory" },
    ],
  },
  {
    title: "Sales",
    items: [
      { label: "Orders", href: "/admin/orders", icon: "orders" },
      { label: "Inquiries", href: "/admin/inquiries", icon: "inquiries" },
    ],
  },
  {
    title: "People",
    items: [{ label: "Users & roles", href: "/admin/users", icon: "users" }],
  },
];

export const adminNavItems = navigationGroups.flatMap((group) => group.items);

export function isActiveAdminPath(pathname: string, href: string) {
  if (href === "/admin") return pathname === href;
  return pathname === href || pathname.startsWith(`${href}/`);
}

export type AdminUserSummary = { name: string; email: string };

function initials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  return ((parts[0]?.[0] ?? "A") + (parts[1]?.[0] ?? "")).toUpperCase();
}

export function AdminAvatar({ name, className = "size-9" }: { name: string; className?: string }) {
  return (
    <span
      className={`flex shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-green-500 to-emerald-700 text-xs font-semibold text-white ${className}`}
    >
      {initials(name)}
    </span>
  );
}

function SidebarContent({
  user,
  onNavigate,
}: {
  user: AdminUserSummary;
  onNavigate?: () => void;
}) {
  const pathname = usePathname();

  return (
    <div className="flex h-full flex-col bg-[#0d1f17] text-white">
      <div className="px-5 pb-4 pt-5">
        <Link className="flex items-center gap-3" href="/admin" onClick={onNavigate}>
          <span className="rounded-xl bg-white px-2.5 py-1.5 shadow-sm">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img alt="H-MART" className="h-7 w-auto" src="/logo.png" />
          </span>
          <span>
            <span className="block text-sm font-semibold leading-4">Admin</span>
            <span className="block text-xs text-emerald-200/70">Control centre</span>
          </span>
        </Link>
      </div>

      <nav className="flex-1 space-y-6 overflow-y-auto px-3 py-3">
        {navigationGroups.map((group) => (
          <div key={group.title}>
            <p className="px-3 pb-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-emerald-100/40">
              {group.title}
            </p>
            <div className="space-y-1">
              {group.items.map((item) => {
                const active = isActiveAdminPath(pathname, item.href);

                return (
                  <Link
                    aria-current={active ? "page" : undefined}
                    className={`group relative flex h-10 items-center gap-3 rounded-xl px-3 text-sm font-medium transition-colors ${
                      active
                        ? "bg-white/10 text-white"
                        : "text-emerald-50/70 hover:bg-white/5 hover:text-white"
                    }`}
                    href={item.href}
                    key={item.href}
                    onClick={onNavigate}
                  >
                    {active ? (
                      <span className="absolute inset-y-2 left-0 w-1 rounded-r-full bg-green-400" />
                    ) : null}
                    <AdminIcon
                      className={`size-[18px] ${active ? "text-green-300" : "text-emerald-100/50 group-hover:text-emerald-100"}`}
                      name={item.icon}
                    />
                    {item.label}
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      <div className="space-y-3 border-t border-white/10 p-3">
        <Link
          className="flex h-10 items-center gap-3 rounded-xl px-3 text-sm font-medium text-emerald-50/70 transition-colors hover:bg-white/5 hover:text-white"
          href="/"
          onClick={onNavigate}
        >
          <AdminIcon className="size-[18px] text-emerald-100/50" name="store" />
          View storefront
        </Link>
        <div className="flex items-center gap-3 rounded-xl bg-white/5 p-3">
          <AdminAvatar name={user.name} />
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium">{user.name}</p>
            <p className="truncate text-xs text-emerald-100/50">{user.email}</p>
          </div>
          <form action={logoutAction}>
            <button
              aria-label="Sign out"
              className="flex size-8 items-center justify-center rounded-lg text-emerald-100/60 transition-colors hover:bg-white/10 hover:text-white"
              title="Sign out"
              type="submit"
            >
              <AdminIcon className="size-4" name="logout" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

export function AdminSidebar({ user }: { user: AdminUserSummary }) {
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setIsOpen(false);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [isOpen]);

  return (
    <>
      <div className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-zinc-200 bg-white/90 px-4 backdrop-blur lg:hidden">
        <Link className="flex items-center gap-2" href="/admin">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img alt="H-MART" className="h-7 w-auto" src="/logo.png" />
          <span className="rounded-md bg-green-50 px-1.5 py-0.5 text-xs font-semibold text-green-700">
            Admin
          </span>
        </Link>
        <button
          aria-expanded={isOpen}
          aria-label="Open admin navigation"
          className="flex size-10 items-center justify-center rounded-xl border border-zinc-200 text-zinc-700"
          onClick={() => setIsOpen(true)}
          type="button"
        >
          <AdminIcon name="menu" />
        </button>
      </div>

      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 lg:block">
        <SidebarContent user={user} />
      </aside>

      {isOpen ? (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button
            aria-label="Close admin navigation"
            className="absolute inset-0 bg-black/50 backdrop-blur-sm"
            onClick={() => setIsOpen(false)}
            type="button"
          />
          <aside className="relative h-full w-72 max-w-[85vw] shadow-2xl">
            <SidebarContent onNavigate={() => setIsOpen(false)} user={user} />
          </aside>
        </div>
      ) : null}
    </>
  );
}

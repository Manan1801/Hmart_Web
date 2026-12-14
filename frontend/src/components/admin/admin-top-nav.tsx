"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { AdminIcon } from "./admin-icons";
import {
  AdminAvatar,
  adminNavItems,
  isActiveAdminPath,
  type AdminUserSummary,
} from "./admin-sidebar";

const searchTargets = [
  { label: "Products", href: "/admin/products" },
  { label: "Orders", href: "/admin/orders" },
  { label: "Users", href: "/admin/users" },
];

export function AdminTopNav({ user }: { user: AdminUserSummary }) {
  const pathname = usePathname();
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [target, setTarget] = useState(searchTargets[0].href);

  const current =
    [...adminNavItems]
      .sort((a, b) => b.href.length - a.href.length)
      .find((item) => isActiveAdminPath(pathname, item.href)) ?? adminNavItems[0];

  function onSearch(event: FormEvent) {
    event.preventDefault();
    const term = query.trim();
    router.push(term ? `${target}?q=${encodeURIComponent(term)}` : target);
  }

  return (
    <header className="sticky top-0 z-20 hidden h-16 items-center justify-between gap-6 border-b border-zinc-200/80 bg-white/80 px-8 backdrop-blur lg:flex">
      <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-sm">
        <Link className="text-zinc-500 hover:text-zinc-900" href="/admin">
          Admin
        </Link>
        {current.href !== "/admin" ? (
          <>
            <span className="text-zinc-300">/</span>
            <Link className="font-medium text-zinc-900" href={current.href}>
              {current.label}
            </Link>
          </>
        ) : (
          <>
            <span className="text-zinc-300">/</span>
            <span className="font-medium text-zinc-900">Dashboard</span>
          </>
        )}
      </nav>

      <div className="flex items-center gap-3">
        <form
          className="hidden h-10 items-center rounded-xl border border-zinc-200 bg-zinc-50 pl-3 focus-within:border-green-500 focus-within:bg-white focus-within:ring-4 focus-within:ring-green-500/10 xl:flex"
          onSubmit={onSearch}
          role="search"
        >
          <AdminIcon className="size-4 text-zinc-400" name="search" />
          <label className="sr-only" htmlFor="admin-search">
            Search admin
          </label>
          <input
            className="h-full w-56 bg-transparent px-2 text-sm outline-none placeholder:text-zinc-400"
            id="admin-search"
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search…"
            type="search"
            value={query}
          />
          <label className="sr-only" htmlFor="admin-search-target">
            Search in
          </label>
          <select
            className="h-full rounded-r-xl border-l border-zinc-200 bg-transparent px-2 text-xs font-medium text-zinc-600 outline-none"
            id="admin-search-target"
            onChange={(event) => setTarget(event.target.value)}
            value={target}
          >
            {searchTargets.map((item) => (
              <option key={item.href} value={item.href}>
                {item.label}
              </option>
            ))}
          </select>
        </form>

        <Link
          className="inline-flex h-10 items-center gap-2 rounded-xl border border-zinc-200 bg-white px-3.5 text-sm font-medium text-zinc-700 transition-colors hover:border-zinc-300 hover:text-zinc-950"
          href="/"
          target="_blank"
        >
          <AdminIcon className="size-4" name="store" />
          Storefront
        </Link>

        <div className="flex items-center gap-2.5 pl-1">
          <AdminAvatar className="size-9" name={user.name} />
          <div className="hidden leading-tight 2xl:block">
            <p className="text-sm font-medium text-zinc-900">{user.name}</p>
            <p className="text-xs text-zinc-500">Administrator</p>
          </div>
        </div>
      </div>
    </header>
  );
}

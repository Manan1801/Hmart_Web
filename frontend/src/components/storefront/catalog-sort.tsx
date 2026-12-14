"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useTransition } from "react";

export function CatalogSort({
  options,
  value,
}: {
  options: Array<{ value: string; label: string }>;
  value: string;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [isPending, startTransition] = useTransition();

  return (
    <label className="flex items-center gap-2 text-sm text-zinc-500">
      <span className="hidden sm:inline">Sort by</span>
      <select
        aria-label="Sort products"
        className={`h-10 rounded-full border border-zinc-200 bg-white pl-4 pr-9 text-sm font-medium text-zinc-800 outline-none transition-opacity focus:border-green-500 ${
          isPending ? "opacity-60" : ""
        }`}
        onChange={(event) => {
          const params = new URLSearchParams(searchParams.toString());
          if (event.target.value === "newest") params.delete("sort");
          else params.set("sort", event.target.value);
          params.delete("page");
          const query = params.toString();
          startTransition(() => {
            router.push(query ? `${pathname}?${query}` : pathname);
          });
        }}
        value={value}
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </label>
  );
}

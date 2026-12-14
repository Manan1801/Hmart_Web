import Link from "next/link";
import type { StorefrontCategory } from "@/src/lib/storefront/types";
import { buildProductsHref } from "./catalog-filters";
import { CategoryArt } from "./category-art";

export function CategoryCards({
  categories,
}: {
  categories: Array<StorefrontCategory & { children?: StorefrontCategory[] }>;
}) {
  if (categories.length === 0) {
    return null;
  }

  return (
    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {categories.map((category, index) => (
        <Link
          className="hm-fade-up group relative flex flex-col overflow-hidden rounded-3xl border border-zinc-200/80 bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-green-300 hover:shadow-xl hover:shadow-green-900/10"
          href={buildProductsHref({ category: category.slug })}
          key={category.id}
          style={{ animationDelay: `${index * 60}ms` }}
        >
          <div className="relative aspect-[16/10] overflow-hidden">
            {category.imageUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                alt={category.name}
                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                src={category.imageUrl}
              />
            ) : (
              <CategoryArt
                className="h-full w-full transition-transform duration-500 group-hover:scale-105"
                name={category.name}
                slug={category.slug}
              />
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-black/5 to-transparent" />
            <h3 className="absolute bottom-4 left-5 right-5 text-xl font-bold text-white drop-shadow">
              {category.name}
            </h3>
          </div>
          <div className="flex flex-1 flex-col p-5">
            <p className="line-clamp-2 text-sm leading-6 text-zinc-500">
              {category.description ?? "Browse this department"}
            </p>
            {category.children && category.children.length > 0 ? (
              <div className="mt-3 flex flex-wrap gap-1.5">
                {category.children.slice(0, 4).map((child) => (
                  <span
                    className="rounded-full bg-zinc-100 px-2.5 py-1 text-[11px] font-medium text-zinc-600"
                    key={child.id}
                  >
                    {child.name}
                  </span>
                ))}
                {category.children.length > 4 ? (
                  <span className="rounded-full bg-zinc-100 px-2.5 py-1 text-[11px] font-medium text-zinc-500">
                    +{category.children.length - 4} more
                  </span>
                ) : null}
              </div>
            ) : null}
            <p className="mt-auto inline-flex items-center gap-1 pt-4 text-sm font-semibold text-green-700">
              Shop now
              <span className="transition-transform group-hover:translate-x-1">→</span>
            </p>
          </div>
        </Link>
      ))}
    </div>
  );
}

/** Compact round tiles used for sub-category rails. */
export function CategoryTiles({
  categories,
  activeSlug,
}: {
  categories: StorefrontCategory[];
  activeSlug?: string;
}) {
  return (
    <div className="no-scrollbar -mx-4 flex gap-4 overflow-x-auto px-4 pb-2 sm:mx-0 sm:px-0">
      {categories.map((category) => {
        const active = category.slug === activeSlug;
        return (
          <Link
            className="group flex w-24 shrink-0 flex-col items-center gap-2 text-center"
            href={buildProductsHref({ category: category.slug })}
            key={category.id}
          >
            <span
              className={`block h-20 w-20 overflow-hidden rounded-2xl shadow-sm ring-offset-2 transition-all duration-300 group-hover:-translate-y-1 group-hover:shadow-md ${
                active ? "ring-2 ring-green-600" : "ring-0"
              }`}
            >
              {category.imageUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img alt="" className="h-full w-full object-cover" src={category.imageUrl} />
              ) : (
                <CategoryArt className="h-full w-full" name={category.name} slug={category.slug} variant="square" />
              )}
            </span>
            <span
              className={`line-clamp-2 text-xs font-semibold leading-tight ${
                active ? "text-green-700" : "text-zinc-700 group-hover:text-green-700"
              }`}
            >
              {category.name}
            </span>
          </Link>
        );
      })}
    </div>
  );
}

export function CatalogPagination({
  category,
  maxPrice,
  minPrice,
  page,
  pageSize,
  search,
  sort = "",
  totalCount,
}: {
  sort?: string;
  category: string;
  maxPrice: string;
  minPrice: string;
  page: number;
  pageSize: number;
  search: string;
  totalCount: number;
}) {
  const totalPages = Math.max(1, Math.ceil(totalCount / pageSize));
  const start = totalCount === 0 ? 0 : (page - 1) * pageSize + 1;
  const end = Math.min(page * pageSize, totalCount);
  const base = { category, maxPrice, minPrice, q: search, sort };

  return (
    <div className="flex flex-col gap-3 border-t border-zinc-200 pt-6 text-sm text-zinc-600 sm:flex-row sm:items-center sm:justify-between">
      <p>
        Showing {start}–{end} of {totalCount}
      </p>
      <div className="flex items-center gap-2">
        <Link
          aria-disabled={page <= 1}
          className={`rounded-full border px-4 py-2 font-medium transition-colors ${
            page <= 1
              ? "pointer-events-none border-zinc-200 text-zinc-300"
              : "border-zinc-300 text-zinc-700 hover:border-green-500 hover:text-green-800"
          }`}
          href={buildProductsHref({ ...base, page: page - 1 })}
        >
          Previous
        </Link>
        <span className="px-2">
          Page {page} of {totalPages}
        </span>
        <Link
          aria-disabled={page >= totalPages}
          className={`rounded-full border px-4 py-2 font-medium transition-colors ${
            page >= totalPages
              ? "pointer-events-none border-zinc-200 text-zinc-300"
              : "border-zinc-300 text-zinc-700 hover:border-green-500 hover:text-green-800"
          }`}
          href={buildProductsHref({ ...base, page: page + 1 })}
        >
          Next
        </Link>
      </div>
    </div>
  );
}

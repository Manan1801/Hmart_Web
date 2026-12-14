import Link from "next/link";
import type { StorefrontDepartment } from "@/src/lib/storefront/categories";

export function buildProductsHref({
  category = "",
  maxPrice = "",
  minPrice = "",
  page,
  q = "",
  sort = "",
}: {
  sort?: string;
  category?: string;
  maxPrice?: string;
  minPrice?: string;
  page?: number;
  q?: string;
}) {
  const params = new URLSearchParams();

  if (q) params.set("q", q);
  if (category) params.set("category", category);
  if (minPrice) params.set("minPrice", minPrice);
  if (maxPrice) params.set("maxPrice", maxPrice);
  if (sort && sort !== "newest") params.set("sort", sort);
  if (page && page > 1) params.set("page", String(page));

  const query = params.toString();

  return query ? `/products?${query}` : "/products";
}

export function CatalogFilters({
  departments,
  category,
  maxPrice,
  minPrice,
  search,
  sort,
}: {
  departments: StorefrontDepartment[];
  category: string;
  maxPrice: string;
  minPrice: string;
  search: string;
  sort: string;
}) {
  const keep = { maxPrice, minPrice, q: search, sort };
  const hasFilters = Boolean(search || category || minPrice || maxPrice);
  const linkClass = (active: boolean) =>
    `block rounded-lg px-3 py-2 text-sm transition-colors ${
      active
        ? "bg-green-50 font-semibold text-green-800"
        : "text-zinc-600 hover:bg-zinc-50 hover:text-zinc-950"
    }`;

  return (
    <aside className="space-y-5">
      <div className="rounded-2xl border border-zinc-200/80 bg-white p-4">
        <h2 className="px-3 pb-2 text-xs font-bold uppercase tracking-widest text-zinc-400">
          Departments
        </h2>
        <nav aria-label="Filter by category" className="space-y-0.5">
          <Link className={linkClass(!category)} href={buildProductsHref(keep)}>
            All products
          </Link>
          {departments.map((department) => {
            const inDepartment =
              department.slug === category ||
              department.children.some((child) => child.slug === category);
            return (
              <div key={department.id}>
                <Link
                  className={linkClass(department.slug === category)}
                  href={buildProductsHref({ ...keep, category: department.slug })}
                >
                  {department.name}
                </Link>
                {inDepartment && department.children.length > 0 ? (
                  <div className="mb-1 ml-3 border-l border-zinc-200 pl-2">
                    {department.children.map((child) => (
                      <Link
                        className={linkClass(child.slug === category)}
                        href={buildProductsHref({ ...keep, category: child.slug })}
                        key={child.id}
                      >
                        {child.name}
                      </Link>
                    ))}
                  </div>
                ) : null}
              </div>
            );
          })}
        </nav>
      </div>

      <form action="/products" className="rounded-2xl border border-zinc-200/80 bg-white p-5">
        <input name="category" type="hidden" value={category} />
        {sort && sort !== "newest" ? <input name="sort" type="hidden" value={sort} /> : null}
        <h2 className="text-xs font-bold uppercase tracking-widest text-zinc-400">Refine</h2>

        <label className="mt-4 block">
          <span className="text-sm font-medium text-zinc-800">Keyword</span>
          <input
            className="mt-1.5 h-10 w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3 text-sm outline-none transition-colors focus:border-green-500 focus:bg-white"
            defaultValue={search}
            name="q"
            placeholder="Name, brand or SKU"
            type="search"
          />
        </label>

        <fieldset className="mt-4">
          <legend className="text-sm font-medium text-zinc-800">Price (₹)</legend>
          <div className="mt-1.5 flex items-center gap-2">
            <input
              aria-label="Minimum price"
              className="h-10 w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3 text-sm outline-none transition-colors focus:border-green-500 focus:bg-white"
              defaultValue={minPrice}
              min={0}
              name="minPrice"
              placeholder="Min"
              step="1"
              type="number"
            />
            <span className="text-zinc-400">–</span>
            <input
              aria-label="Maximum price"
              className="h-10 w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3 text-sm outline-none transition-colors focus:border-green-500 focus:bg-white"
              defaultValue={maxPrice}
              min={0}
              name="maxPrice"
              placeholder="Max"
              step="1"
              type="number"
            />
          </div>
        </fieldset>

        <div className="mt-5 flex gap-2">
          <button
            className="inline-flex h-10 flex-1 items-center justify-center rounded-full bg-green-600 px-4 text-sm font-semibold text-white transition-colors hover:bg-green-700"
            type="submit"
          >
            Apply
          </button>
          {hasFilters ? (
            <Link
              className="inline-flex h-10 items-center justify-center rounded-full border border-zinc-200 px-4 text-sm font-medium text-zinc-700 transition-colors hover:bg-zinc-50"
              href="/products"
            >
              Clear
            </Link>
          ) : null}
        </div>
      </form>
    </aside>
  );
}

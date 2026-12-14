import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { CategoryArt } from "@/src/components/storefront/category-art";
import { CatalogFilters } from "@/src/components/storefront/catalog-filters";
import { CatalogSort } from "@/src/components/storefront/catalog-sort";
import { CatalogPagination, CategoryTiles } from "@/src/components/storefront/category-cards";
import {
  ProductGrid,
  StorefrontEmptyState,
} from "@/src/components/storefront/product-card";
import { getStorefrontDepartments } from "@/src/lib/storefront/categories";
import {
  getStorefrontCatalog,
  parseStorefrontSort,
  STOREFRONT_SORT_OPTIONS,
} from "@/src/lib/storefront/catalog";

export const dynamic = "force-dynamic";

type ProductsPageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

function getSearchParam(
  searchParams: Record<string, string | string[] | undefined>,
  key: string,
) {
  const value = searchParams[key];

  if (Array.isArray(value)) {
    return value[0] ?? "";
  }

  return value ?? "";
}

function getPageParam(value: string) {
  const parsed = Number.parseInt(value, 10);

  return Number.isFinite(parsed) && parsed > 0 ? parsed : 1;
}

function parsePrice(value: string) {
  if (!value.trim()) {
    return null;
  }

  const parsed = Number.parseFloat(value);

  return Number.isFinite(parsed) && parsed >= 0 ? parsed : null;
}

export async function generateMetadata({
  searchParams,
}: ProductsPageProps): Promise<Metadata> {
  const params = await searchParams;
  const search = getSearchParam(params, "q").trim();
  const category = getSearchParam(params, "category").trim();

  const titleParts = ["Products"];

  if (category) {
    const { departments } = await getStorefrontDepartments();
    const match = departments
      .flatMap((department) => [department, ...department.children])
      .find((item) => item.slug === category);
    titleParts.unshift(match?.name ?? category.replace(/-/g, " "));
  }

  if (search) {
    titleParts.push(`Search: ${search}`);
  }

  return {
    title: titleParts.join(" | "),
    description:
      "Browse the HMART product catalog with search, category filters, and price range options.",
  };
}

export default async function ProductsPage({ searchParams }: ProductsPageProps) {
  const params = await searchParams;
  const search = getSearchParam(params, "q").trim();
  const category = getSearchParam(params, "category").trim();
  const minPriceRaw = getSearchParam(params, "minPrice").trim();
  const maxPriceRaw = getSearchParam(params, "maxPrice").trim();
  const sort = parseStorefrontSort(getSearchParam(params, "sort").trim());
  const page = getPageParam(getSearchParam(params, "page"));
  let minPrice = parsePrice(minPriceRaw);
  let maxPrice = parsePrice(maxPriceRaw);

  // Be forgiving if the range was typed back to front.
  if (minPrice !== null && maxPrice !== null && maxPrice < minPrice) {
    [minPrice, maxPrice] = [maxPrice, minPrice];
  }

  const [{ departments, error: departmentsError }, catalog] = await Promise.all([
    getStorefrontDepartments(),
    getStorefrontCatalog({
      categorySlug: category,
      maxPrice,
      minPrice,
      page,
      search,
      sort,
    }),
  ]);

  const allCategories = departments.flatMap((department) => [department, ...department.children]);
  const activeCategory = allCategories.find((item) => item.slug === category) ?? null;
  const activeDepartment =
    departments.find(
      (department) =>
        department.slug === category ||
        department.children.some((child) => child.slug === category),
    ) ?? null;

  const heading = activeCategory?.name ?? (search ? `Results for “${search}”` : "All products");
  const description =
    activeCategory?.description ??
    (search
      ? "Products matching your search across every department."
      : "Browse the full HMART catalog across every department.");

  const activeFilters = [
    search ? { label: `“${search}”`, key: "q" } : null,
    minPriceRaw ? { label: `Min ₹${minPriceRaw}`, key: "minPrice" } : null,
    maxPriceRaw ? { label: `Max ₹${maxPriceRaw}`, key: "maxPrice" } : null,
  ].filter((item): item is { label: string; key: string } => Boolean(item));

  const removeFilterHref = (key: string) => {
    const next = new URLSearchParams();
    if (category) next.set("category", category);
    if (search && key !== "q") next.set("q", search);
    if (minPriceRaw && key !== "minPrice") next.set("minPrice", minPriceRaw);
    if (maxPriceRaw && key !== "maxPrice") next.set("maxPrice", maxPriceRaw);
    if (sort !== "newest") next.set("sort", sort);
    const query = next.toString();
    return query ? `/products?${query}` : "/products";
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-10 lg:px-8">
      {/* Breadcrumbs */}
      <nav aria-label="Breadcrumb" className="mb-5 flex flex-wrap items-center gap-1.5 text-sm text-zinc-500">
        <Link className="hover:text-green-700" href="/">Home</Link>
        <span>/</span>
        <Link className={activeCategory ? "hover:text-green-700" : "font-medium text-zinc-900"} href="/products">
          Products
        </Link>
        {activeDepartment && activeDepartment.slug !== category ? (
          <>
            <span>/</span>
            <Link className="hover:text-green-700" href={`/products?category=${activeDepartment.slug}`}>
              {activeDepartment.name}
            </Link>
          </>
        ) : null}
        {activeCategory ? (
          <>
            <span>/</span>
            <span className="font-medium text-zinc-900">{activeCategory.name}</span>
          </>
        ) : null}
      </nav>

      {/* Banner */}
      <header className="relative overflow-hidden rounded-3xl bg-emerald-950">
        <div className="absolute inset-0 opacity-90">
          {activeCategory?.imageUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img alt="" className="h-full w-full object-cover" src={activeCategory.imageUrl} />
          ) : (
            <CategoryArt
              className="h-full w-full"
              name={activeCategory?.name ?? "all products"}
              slug={activeCategory?.slug ?? "all"}
              variant="wide"
            />
          )}
        </div>
        <div className="absolute inset-0 bg-gradient-to-r from-black/70 via-black/35 to-transparent" />
        <div className="relative px-6 py-10 sm:px-10 sm:py-12">
          <h1 className="text-3xl font-extrabold tracking-tight text-white sm:text-4xl">{heading}</h1>
          <p className="mt-2 max-w-xl text-sm leading-6 text-white/80">{description}</p>
          {!catalog.error ? (
            <p className="mt-4 inline-flex rounded-full bg-white/15 px-3 py-1 text-xs font-semibold text-white backdrop-blur">
              {catalog.totalCount} product{catalog.totalCount === 1 ? "" : "s"}
            </p>
          ) : null}
        </div>
      </header>

      {/* Sub-categories of the active department */}
      {activeDepartment && activeDepartment.children.length > 0 ? (
        <div className="mt-6">
          <CategoryTiles activeSlug={category} categories={activeDepartment.children} />
        </div>
      ) : null}

      <div className="mt-8 grid gap-8 lg:grid-cols-[260px_minmax(0,1fr)]">
        <div className="order-2 lg:order-1">
          {departmentsError ? (
            <p className="text-sm text-red-700">{departmentsError}</p>
          ) : (
            <div className="lg:sticky lg:top-36">
              <CatalogFilters
                category={category}
                departments={departments}
                maxPrice={maxPriceRaw}
                minPrice={minPriceRaw}
                search={search}
                sort={sort}
              />
            </div>
          )}
        </div>

        <div className="order-1 min-w-0 space-y-6 lg:order-2">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              {activeFilters.length === 0 ? (
                <p className="text-sm text-zinc-500">
                  Showing {activeCategory ? activeCategory.name : "all products"}
                </p>
              ) : (
                activeFilters.map((filter) => (
                  <Link
                    className="inline-flex items-center gap-1.5 rounded-full border border-green-200 bg-green-50 px-3 py-1.5 text-xs font-semibold text-green-800 transition-colors hover:bg-green-100"
                    href={removeFilterHref(filter.key)}
                    key={filter.key}
                    title="Remove filter"
                  >
                    {filter.label}
                    <span aria-hidden>×</span>
                  </Link>
                ))
              )}
            </div>
            <Suspense fallback={null}>
              <CatalogSort options={STOREFRONT_SORT_OPTIONS} value={sort} />
            </Suspense>
          </div>

          {catalog.error ? (
            <div className="rounded-2xl border border-red-200 bg-red-50 p-5 text-red-900">
              <h2 className="text-base font-semibold">Unable to load products</h2>
              <p className="mt-2 text-sm leading-6">{catalog.error}</p>
            </div>
          ) : catalog.products.length === 0 ? (
            <StorefrontEmptyState
              description="Try a different keyword, widen the price range, or browse another department."
              title="No products found"
            />
          ) : (
            <>
              <ProductGrid products={catalog.products} />
              <CatalogPagination
                category={category}
                maxPrice={maxPriceRaw}
                minPrice={minPriceRaw}
                page={catalog.page}
                pageSize={catalog.pageSize}
                search={search}
                sort={sort}
                totalCount={catalog.totalCount}
              />
            </>
          )}
        </div>
      </div>
    </div>
  );
}

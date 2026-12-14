import type { Metadata } from "next";
import Link from "next/link";
import { CategoryArt } from "@/src/components/storefront/category-art";
import { CategoryCards, CategoryTiles } from "@/src/components/storefront/category-cards";
import { ProductGrid, StorefrontEmptyState } from "@/src/components/storefront/product-card";
import { getStorefrontDepartments } from "@/src/lib/storefront/categories";
import { getFeaturedProducts } from "@/src/lib/storefront/catalog";
import { STOREFRONT_FEATURED_CATEGORIES_LIMIT } from "@/src/lib/storefront/types";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: { absolute: "HMART | Housekeeping, Stationery, Safety & Office Supplies" },
  description:
    "Shop housekeeping, stationery, safety, security, office pantry and sports supplies from HMART, all in one place.",
  openGraph: {
    title: "HMART | Your Complete Supply Partner",
    description:
      "Shop housekeeping, stationery, safety, security, office pantry and sports supplies from HMART, all in one place.",
    type: "website",
  },
};

function SectionHeading({
  eyebrow,
  title,
  description,
  href,
  linkLabel,
}: {
  eyebrow: string;
  title: string;
  description: string;
  href?: string;
  linkLabel?: string;
}) {
  return (
    <div className="mb-7 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-green-700">{eyebrow}</p>
        <h2 className="mt-2 text-2xl font-bold tracking-tight text-zinc-950 sm:text-3xl">{title}</h2>
        <p className="mt-2 max-w-xl text-sm leading-6 text-zinc-500">{description}</p>
      </div>
      {href && linkLabel ? (
        <Link
          className="inline-flex w-fit items-center gap-1 rounded-full border border-zinc-200 bg-white px-4 py-2 text-sm font-semibold text-zinc-800 transition-colors hover:border-green-300 hover:text-green-700"
          href={href}
        >
          {linkLabel} <span aria-hidden>→</span>
        </Link>
      ) : null}
    </div>
  );
}

export default async function HomePage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { welcome } = await searchParams;
  const [{ departments, error: departmentsError }, featuredProducts] = await Promise.all([
    getStorefrontDepartments(),
    getFeaturedProducts(),
  ]);

  const featuredDepartments = departments.slice(0, STOREFRONT_FEATURED_CATEGORIES_LIMIT);
  const subCategories = departments.flatMap((department) => department.children);
  const collage = featuredDepartments.slice(0, 4);

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-10 lg:px-8">
      {welcome === "1" ? (
        <div className="mb-6 flex items-center gap-3 rounded-2xl border border-green-200 bg-green-50 px-5 py-4 text-sm text-green-900" role="status">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-green-600 text-white">
            <svg className="size-4" fill="none" stroke="currentColor" strokeWidth={3} viewBox="0 0 24 24">
              <path d="m4.5 12.75 6 6 9-13.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </span>
          <p>
            <span className="font-semibold">Welcome to HMART!</span> Your email is verified and you&apos;re signed in.
          </p>
        </div>
      ) : null}

      {/* ── Hero ─────────────────────────────────────────────────────── */}
      <section className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-emerald-950 via-green-900 to-emerald-800 shadow-2xl shadow-emerald-950/20">
        <div className="pointer-events-none absolute -right-24 -top-24 h-96 w-96 rounded-full bg-green-400/20 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-32 left-10 h-80 w-80 rounded-full bg-amber-400/10 blur-3xl" />

        <div className="relative grid items-center gap-10 px-6 py-12 sm:px-10 sm:py-14 lg:grid-cols-[1.1fr_1fr] lg:px-14 lg:py-16">
          <div className="hm-fade-up">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3.5 py-1.5 text-xs font-semibold text-green-100">
              <span className="h-1.5 w-1.5 rounded-full bg-amber-300" />
              Your complete supply partner
            </span>
            <h1 className="mt-5 text-4xl font-extrabold leading-[1.05] tracking-tight text-white sm:text-5xl lg:text-6xl">
              Everything your space needs,{" "}
              <span className="bg-gradient-to-r from-amber-200 to-amber-400 bg-clip-text text-transparent">
                in one cart.
              </span>
            </h1>
            <p className="mt-5 max-w-lg text-base leading-7 text-green-100/80 sm:text-lg">
              Cleaning supplies, stationery, safety gear, security, pantry and sports essentials for homes, offices and facilities.
            </p>

            <form action="/products" className="mt-8 flex max-w-xl items-center rounded-full bg-white p-1.5 shadow-xl shadow-black/20" role="search">
              <label className="flex-1">
                <span className="sr-only">Search products</span>
                <input
                  className="h-11 w-full rounded-full bg-transparent px-5 text-sm text-zinc-900 outline-none placeholder:text-zinc-400"
                  name="q"
                  placeholder="What are you looking for today?"
                  type="search"
                />
              </label>
              <button
                className="inline-flex h-11 items-center justify-center rounded-full bg-amber-400 px-6 text-sm font-bold text-emerald-950 transition-colors hover:bg-amber-300"
                type="submit"
              >
                Search
              </button>
            </form>

            {featuredDepartments.length > 0 ? (
              <div className="mt-6 flex flex-wrap items-center gap-2">
                <span className="text-xs font-medium text-green-200/70">Popular:</span>
                {featuredDepartments.map((department) => (
                  <Link
                    className="rounded-full border border-white/15 bg-white/5 px-3.5 py-1.5 text-xs font-semibold text-green-50 transition-colors hover:bg-white/15"
                    href={`/products?category=${encodeURIComponent(department.slug)}`}
                    key={department.id}
                  >
                    {department.name}
                  </Link>
                ))}
              </div>
            ) : null}
          </div>

          {/* Category collage */}
          {collage.length > 0 ? (
            <div className="relative hidden lg:block">
              <div className="grid grid-cols-2 gap-4">
                {collage.map((department, index) => (
                  <Link
                    className={`hm-float group relative overflow-hidden rounded-3xl shadow-2xl shadow-black/30 ring-1 ring-white/10 ${
                      index % 2 === 1 ? "mt-10" : ""
                    }`}
                    href={`/products?category=${encodeURIComponent(department.slug)}`}
                    key={department.id}
                    style={{ animationDelay: `${index * 0.8}s` }}
                  >
                    <div className="aspect-[4/3.4]">
                      {department.imageUrl ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img alt="" className="h-full w-full object-cover" src={department.imageUrl} />
                      ) : (
                        <CategoryArt className="h-full w-full" name={department.name} slug={department.slug} variant="square" />
                      )}
                    </div>
                    <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 to-transparent p-4 pt-10">
                      <p className="text-sm font-bold text-white">{department.name}</p>
                      <p className="text-xs text-white/70">
                        {department.children.length > 0
                          ? `${department.children.length} categories`
                          : "Shop now"}
                      </p>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          ) : null}
        </div>
      </section>

      {/* ── Sub-category rail ───────────────────────────────────────── */}
      {subCategories.length > 0 ? (
        <section className="mt-10">
          <CategoryTiles categories={subCategories} />
        </section>
      ) : null}

      {/* ── Departments ─────────────────────────────────────────────── */}
      <section className="mt-12 sm:mt-16">
        <SectionHeading
          description="Six departments covering everything from floor cleaners to football boots."
          eyebrow="Departments"
          href="/products"
          linkLabel="View all products"
          title="Shop by department"
        />
        {departmentsError ? (
          <p className="text-sm text-red-700">{departmentsError}</p>
        ) : featuredDepartments.length === 0 ? (
          <StorefrontEmptyState
            description="Categories will appear here once they are published in the catalog."
            title="No categories yet"
          />
        ) : (
          <CategoryCards categories={featuredDepartments} />
        )}
      </section>

      {/* ── Featured products ───────────────────────────────────────── */}
      <section className="mt-14 sm:mt-20">
        <SectionHeading
          description="Recently added items with live pricing and stock."
          eyebrow="New arrivals"
          href="/products"
          linkLabel="Browse catalog"
          title="Featured products"
        />
        {featuredProducts.error ? (
          <p className="text-sm text-red-700">{featuredProducts.error}</p>
        ) : featuredProducts.products.length === 0 ? (
          <StorefrontEmptyState
            description="Active products will appear here once they are published."
            title="No products yet"
          />
        ) : (
          <ProductGrid products={featuredProducts.products} />
        )}
      </section>

      {/* ── How it works ────────────────────────────────────────────── */}
      <section className="mt-14 rounded-[2rem] border border-zinc-200/80 bg-white p-6 sm:mt-20 sm:p-10">
        <div className="text-center">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-green-700">How it works</p>
          <h2 className="mt-2 text-2xl font-bold tracking-tight text-zinc-950 sm:text-3xl">Stocked up in three steps</h2>
        </div>
        <div className="mt-8 grid gap-6 sm:grid-cols-3">
          {[
            { step: "01", title: "Browse & search", desc: "Find what you need across every department, with live stock on every item." },
            { step: "02", title: "Add to cart & pay", desc: "Check out securely in a few clicks. Your cart is saved even before you sign in." },
            { step: "03", title: "Track delivery", desc: "Follow your order status from confirmation through to delivery." },
          ].map((item) => (
            <div className="rounded-2xl bg-[#f8faf7] p-6" key={item.step}>
              <span className="text-3xl font-extrabold text-green-600/25">{item.step}</span>
              <h3 className="mt-2 text-base font-bold text-zinc-950">{item.title}</h3>
              <p className="mt-2 text-sm leading-6 text-zinc-500">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── CTA ─────────────────────────────────────────────────────── */}
      <section className="relative mt-14 overflow-hidden rounded-[2rem] bg-gradient-to-r from-amber-400 to-amber-300 px-6 py-10 sm:mt-20 sm:px-12 sm:py-12">
        <div className="pointer-events-none absolute -right-10 -top-10 h-56 w-56 rounded-full bg-white/25 blur-2xl" />
        <div className="relative flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
          <div>
            <h2 className="text-2xl font-extrabold text-emerald-950 sm:text-3xl">Buying for an office or facility?</h2>
            <p className="mt-2 max-w-lg text-sm leading-6 text-emerald-950/75">
              Tell us what you need and our team will help with bulk quantities and recurring supplies.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link
              className="inline-flex h-12 items-center justify-center rounded-full bg-emerald-950 px-7 text-sm font-bold text-white transition-colors hover:bg-emerald-900"
              href="/contact"
            >
              Contact our team
            </Link>
            <Link
              className="inline-flex h-12 items-center justify-center rounded-full border-2 border-emerald-950/20 px-7 text-sm font-bold text-emerald-950 transition-colors hover:bg-white/30"
              href="/products"
            >
              Shop now
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}

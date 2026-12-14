import type { Metadata } from "next";
import Link from "next/link";
import { CategoryArt } from "@/src/components/storefront/category-art";
import { getStorefrontDepartments } from "@/src/lib/storefront/categories";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "About HMART",
  description:
    "HMART is your complete supply partner for housekeeping, stationery, safety, security, office pantry and sports products.",
};

export default async function AboutPage() {
  const { departments } = await getStorefrontDepartments();

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
      <section className="rounded-[2rem] bg-gradient-to-br from-emerald-950 to-green-800 px-6 py-14 text-center text-white sm:px-12">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-amber-300">About HMART</p>
        <h1 className="mx-auto mt-3 max-w-3xl text-3xl font-extrabold tracking-tight sm:text-5xl">
          One partner for every supply your space runs on.
        </h1>
        <p className="mx-auto mt-5 max-w-2xl text-base leading-7 text-green-100/80">
          From floor cleaners and notebooks to safety helmets, CCTV, pantry snacks and sports gear, HMART brings
          everyday essentials for homes, offices and facilities together in one easy-to-use store.
        </p>
      </section>

      <section className="mt-14 grid gap-6 md:grid-cols-3">
        {[
          { title: "Everything in one cart", desc: "Order across departments in a single checkout instead of juggling suppliers." },
          { title: "Live availability", desc: "Stock is checked as you shop, so what you add to your cart is what you can order." },
          { title: "Support that answers", desc: "Questions, refunds or bulk requests, our team replies within 24–48 hours." },
        ].map((item) => (
          <div className="rounded-3xl border border-zinc-200/80 bg-white p-7" key={item.title}>
            <h2 className="text-lg font-bold text-zinc-950">{item.title}</h2>
            <p className="mt-2 text-sm leading-6 text-zinc-500">{item.desc}</p>
          </div>
        ))}
      </section>

      {departments.length > 0 ? (
        <section className="mt-14">
          <h2 className="text-2xl font-bold tracking-tight text-zinc-950">What we stock</h2>
          <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
            {departments.map((department) => (
              <Link
                className="group overflow-hidden rounded-2xl border border-zinc-200/80 bg-white transition-shadow hover:shadow-lg"
                href={`/products?category=${encodeURIComponent(department.slug)}`}
                key={department.id}
              >
                <div className="aspect-square overflow-hidden">
                  {department.imageUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img alt="" className="h-full w-full object-cover" src={department.imageUrl} />
                  ) : (
                    <CategoryArt
                      className="h-full w-full transition-transform duration-500 group-hover:scale-105"
                      name={department.name}
                      slug={department.slug}
                      variant="square"
                    />
                  )}
                </div>
                <p className="p-3 text-center text-sm font-semibold text-zinc-800">{department.name}</p>
              </Link>
            ))}
          </div>
        </section>
      ) : null}

      <section className="mt-14 text-center">
        <Link
          className="inline-flex h-12 items-center justify-center rounded-full bg-green-600 px-8 text-sm font-bold text-white transition-colors hover:bg-green-700"
          href="/products"
        >
          Start shopping
        </Link>
      </section>
    </div>
  );
}

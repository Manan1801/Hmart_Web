"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useAuth } from "@/src/hooks/use-auth";
import { formatPriceRange } from "@/src/lib/storefront/format";
import { addCartItemAction } from "@/src/lib/storefront/cart-actions";
import {
  addLocalCartItem,
  broadcastCartCount,
  readLocalCart,
  subscribeToLocalCart,
} from "@/src/lib/storefront/cart-storage";
import { CategoryArt } from "@/src/components/storefront/category-art";
import type { StorefrontProductCard } from "@/src/lib/storefront/types";

export function StorefrontEmptyState({
  description,
  title,
}: {
  description: string;
  title: string;
}) {
  return (
    <div className="rounded-3xl border border-dashed border-green-200 bg-white px-6 py-16 text-center">
      <div className="mx-auto mb-4 flex size-16 items-center justify-center rounded-2xl bg-green-50 text-green-600">
        <svg className="size-8" fill="none" stroke="currentColor" strokeWidth={1.6} viewBox="0 0 24 24">
          <path d="m21 21-4.35-4.35M10.5 18a7.5 7.5 0 1 1 0-15 7.5 7.5 0 0 1 0 15Z" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </div>
      <h2 className="text-lg font-semibold text-zinc-950">{title}</h2>
      <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-zinc-500">
        {description}
      </p>
      <Link
        className="mt-6 inline-flex h-10 items-center justify-center rounded-full bg-green-600 px-6 text-sm font-semibold text-white transition-colors hover:bg-green-700"
        href="/products"
      >
        Browse products
      </Link>
    </div>
  );
}

function AddToCartButton({ product }: { product: StorefrontProductCard }) {
  const { isAuthenticated } = useAuth();
  const [qty, setQty] = useState(0);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Guests: show the quantity already in the browser cart and stay in sync
  // when the cart drawer or another card changes it.
  useEffect(() => {
    if (isAuthenticated || !product.defaultVariantId) return;
    const sync = () => {
      const line = readLocalCart().find((item) => item.variantId === product.defaultVariantId);
      setQty(line?.quantity ?? 0);
    };
    sync();
    return subscribeToLocalCart(sync);
  }, [isAuthenticated, product.defaultVariantId]);

  useEffect(() => {
    if (!error) return;
    const timer = window.setTimeout(() => setError(null), 2500);
    return () => window.clearTimeout(timer);
  }, [error]);

  if (!product.inStock || !product.defaultVariantId) {
    return null;
  }

  async function add() {
    if (!product.defaultVariantId) return;
    setPending(true);
    try {
      if (isAuthenticated) {
        const result = await addCartItemAction({
          variantId: product.defaultVariantId,
          quantity: 1,
        });
        if (result.cart) broadcastCartCount(result.cart.summary.totalQuantity);
        if (result.status === "success") setQty((q) => q + 1);
        else setError(result.message);
      } else {
        // The local-cart subscription above updates qty from storage.
        const result = addLocalCartItem({
          variantId: product.defaultVariantId,
          quantity: 1,
          availableStock: product.availableStock,
        });
        if (result.status !== "success") setError(result.message);
      }
    } finally {
      setPending(false);
    }
  }

  async function remove() {
    if (!product.defaultVariantId || qty <= 0) return;
    setPending(true);
    try {
      if (isAuthenticated) {
        const { updateCartItemQuantityAction } = await import(
          "@/src/lib/storefront/cart-actions"
        );
        const result = await updateCartItemQuantityAction({
          variantId: product.defaultVariantId,
          quantity: qty - 1,
        });
        if (result.cart) broadcastCartCount(result.cart.summary.totalQuantity);
        if (result.status === "success") setQty((q) => q - 1);
      } else {
        const { updateLocalCartItem } = await import(
          "@/src/lib/storefront/cart-storage"
        );
        updateLocalCartItem({
          variantId: product.defaultVariantId,
          quantity: qty - 1,
          availableStock: product.availableStock,
        });
      }
    } finally {
      setPending(false);
    }
  }

  if (qty === 0) {
    return (
      <div className="relative">
        <button
          aria-label={`Add ${product.name} to cart`}
          className="inline-flex h-9 items-center gap-1.5 rounded-full border border-green-600 bg-white px-4 text-xs font-bold uppercase tracking-wide text-green-700 transition-all hover:bg-green-600 hover:text-white disabled:opacity-50"
          disabled={pending}
          onClick={(e) => { e.preventDefault(); e.stopPropagation(); add(); }}
          type="button"
        >
          <svg className="size-3.5" fill="none" stroke="currentColor" strokeWidth={3} viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
          </svg>
          {pending ? "Adding" : "Add"}
        </button>
        {error ? (
          <p className="absolute bottom-full right-0 mb-2 w-48 rounded-lg bg-zinc-900 px-3 py-2 text-[11px] leading-4 text-white shadow-lg">
            {error}
          </p>
        ) : null}
      </div>
    );
  }

  return (
    <div
      className="inline-flex h-9 items-center rounded-full bg-green-600 shadow-sm"
      onClick={(e) => { e.preventDefault(); e.stopPropagation(); }}
    >
      <button
        aria-label="Decrease quantity"
        className="flex h-full w-9 items-center justify-center rounded-l-full text-white transition-colors hover:bg-green-700 disabled:opacity-50"
        disabled={pending}
        onClick={remove}
        type="button"
      >
        <svg className="size-3.5" fill="none" stroke="currentColor" strokeWidth={2.5} viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 12h-15" />
        </svg>
      </button>
      <span className="min-w-[20px] text-center text-xs font-bold text-white">{qty}</span>
      <button
        aria-label="Increase quantity"
        className="flex h-full w-9 items-center justify-center rounded-r-full text-white transition-colors hover:bg-green-700 disabled:opacity-50"
        disabled={pending || qty >= product.availableStock}
        onClick={add}
        type="button"
      >
        <svg className="size-3.5" fill="none" stroke="currentColor" strokeWidth={2.5} viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
        </svg>
      </button>
    </div>
  );
}

export function ProductCard({ product }: { product: StorefrontProductCard }) {
  const outOfStock = !product.inStock;
  const lowStock = !outOfStock && product.availableStock > 0 && product.availableStock <= 5;

  return (
    <article className="group relative flex flex-col overflow-hidden rounded-2xl border border-zinc-200/80 bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-green-200 hover:shadow-xl hover:shadow-green-900/10">
      <Link className="block" href={`/products/${product.slug}`}>
        <div className="relative aspect-square overflow-hidden bg-zinc-100">
          {product.imageUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              alt={product.imageAlt ?? product.name}
              className={`h-full w-full object-cover transition-transform duration-500 group-hover:scale-105 ${outOfStock ? "grayscale opacity-60" : ""}`}
              loading="lazy"
              src={product.imageUrl}
            />
          ) : (
            <CategoryArt
              className={`h-full w-full transition-transform duration-500 group-hover:scale-105 ${outOfStock ? "grayscale opacity-60" : ""}`}
              name={`${product.categoryName} ${product.name}`}
              slug={product.categorySlug}
              variant="square"
            />
          )}
          {outOfStock ? (
            <span className="absolute left-3 top-3 rounded-full bg-zinc-900/85 px-3 py-1 text-[11px] font-bold uppercase tracking-wide text-white">
              Out of stock
            </span>
          ) : lowStock ? (
            <span className="absolute left-3 top-3 rounded-full bg-amber-400 px-3 py-1 text-[11px] font-bold uppercase tracking-wide text-amber-950">
              Only {product.availableStock} left
            </span>
          ) : null}
        </div>
      </Link>

      <div className="flex flex-1 flex-col p-4">
        <p className="truncate text-[11px] font-bold uppercase tracking-wider text-green-700">
          {product.brand ?? product.categoryName}
        </p>
        <Link href={`/products/${product.slug}`}>
          <h3 className="mt-1 line-clamp-2 min-h-[2.5rem] text-sm font-semibold leading-5 text-zinc-900 transition-colors group-hover:text-green-800">
            {product.name}
          </h3>
        </Link>
        <p className="mt-1 truncate text-xs text-zinc-500">{product.categoryName}</p>
        <div className="mt-auto flex flex-wrap items-center justify-between gap-2 pt-4">
          <p className="text-base font-bold text-zinc-950">
            {formatPriceRange(product.minPrice, product.maxPrice)}
          </p>
          {!outOfStock ? <AddToCartButton product={product} /> : null}
        </div>
      </div>
    </article>
  );
}

export function ProductGrid({ products }: { products: StorefrontProductCard[] }) {
  return (
    <div className="grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3 xl:grid-cols-4">
      {products.map((product) => (
        <ProductCard key={product.id} product={product} />
      ))}
    </div>
  );
}

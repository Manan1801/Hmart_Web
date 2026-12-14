import { AdminPageHeader } from "@/src/components/admin/admin-page-header";
import { ProductForm } from "@/src/components/admin/products/product-form";
import { ProductsPagination } from "@/src/components/admin/products/products-pagination";
import { ProductsSearch } from "@/src/components/admin/products/products-search";
import { ProductsTable } from "@/src/components/admin/products/products-table";
import {
  getProductCategoryOptions,
  getProducts,
} from "@/src/lib/admin/products";

export const dynamic = "force-dynamic";
export const metadata = { title: "Products" };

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

export default async function AdminProductsPage({
  searchParams,
}: ProductsPageProps) {
  const params = await searchParams;
  const search = getSearchParam(params, "q").trim();
  const categoryId = getSearchParam(params, "category").trim();
  const page = getPageParam(getSearchParam(params, "page"));
  const openCreate = getSearchParam(params, "new") === "1";

  const [productList, categoryOptions] = await Promise.all([
    getProducts({ categoryId, page, search }),
    getProductCategoryOptions(),
  ]);

  return (
    <>
      <AdminPageHeader
        description="Create, edit, and manage HMART products, SKUs, pricing, and status."
        eyebrow="Catalog"
        title="Products"
      />

      <div className="space-y-6">
        <details
          className="group scroll-mt-24 rounded-2xl border border-zinc-200/80 bg-white shadow-[0_1px_2px_rgba(16,24,40,0.04)]"
          id="create-product"
          open={openCreate}
        >
          <summary className="flex cursor-pointer list-none items-center justify-between gap-4 p-5 [&::-webkit-details-marker]:hidden">
            <div>
              <h2 className="text-base font-semibold text-zinc-950">Create product</h2>
              <p className="mt-1 text-sm text-zinc-500">
                Add a new catalog item with category, SKU and base price.
              </p>
            </div>
            <span className="inline-flex h-10 shrink-0 items-center gap-2 rounded-xl bg-green-700 px-4 text-sm font-semibold text-white shadow-sm group-open:bg-zinc-100 group-open:text-zinc-700">
              <span className="group-open:hidden">+ New product</span>
              <span className="hidden group-open:inline">Close</span>
            </span>
          </summary>
          <div className="border-t border-zinc-100 p-5">
            {categoryOptions.categories.length === 0 ? (
              <p className="text-sm text-zinc-600">
                Create at least one category before adding products.
              </p>
            ) : (
              <div className="max-w-3xl">
                <ProductForm
                  categories={categoryOptions.categories}
                  mode="create"
                />
              </div>
            )}
          </div>
        </details>

        <section className="space-y-4">
          <div className="rounded-2xl border border-zinc-200/80 bg-white shadow-[0_1px_2px_rgba(16,24,40,0.04)] p-5">
            <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
              <div>
                <h2 className="text-base font-semibold text-zinc-950">
                  Product Catalog
                </h2>
                <p className="mt-1 text-sm text-zinc-600">
                  {productList.totalCount} total products
                </p>
              </div>
              <ProductsSearch
                categories={categoryOptions.categories}
                categoryId={categoryId}
                search={search}
              />
            </div>
          </div>

          {productList.error || categoryOptions.error ? (
            <div className="rounded-2xl border border-red-200 bg-red-50 p-5 text-red-900">
              <h2 className="text-base font-semibold">Unable to load products</h2>
              <p className="mt-2 text-sm leading-6">
                {productList.error ?? categoryOptions.error}
              </p>
            </div>
          ) : (
            <>
              <ProductsTable
                categories={categoryOptions.categories}
                products={productList.products}
              />
              <ProductsPagination
                categoryId={categoryId}
                page={productList.page}
                pageSize={productList.pageSize}
                search={search}
                totalCount={productList.totalCount}
              />
            </>
          )}
        </section>
      </div>
    </>
  );
}

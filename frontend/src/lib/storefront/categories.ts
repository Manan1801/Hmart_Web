import { cache } from "react";
import { createClient } from "@/src/lib/supabase/server";
import {
  STOREFRONT_FEATURED_CATEGORIES_LIMIT,
  type StorefrontCategory,
} from "@/src/lib/storefront/types";

type CategoryRecord = {
  id: string;
  parent_id: string | null;
  name: string;
  slug: string;
  description: string | null;
  sort_order: number;
  image_url?: string | null;
};

export type StorefrontDepartment = StorefrontCategory & {
  children: StorefrontCategory[];
};

const BASE_COLUMNS = "id, parent_id, name, slug, description, sort_order";

function toStorefrontCategory(record: CategoryRecord): StorefrontCategory {
  return {
    id: record.id,
    name: record.name,
    slug: record.slug,
    description: record.description,
    imageUrl: record.image_url?.trim() ? record.image_url.trim() : null,
    parentId: record.parent_id,
  };
}

/**
 * Loads every active category once per request.
 *
 * `image_url` is added by the 20261214100000_category_image_url migration. If
 * that migration has not been applied yet, the query is retried without the
 * column so the storefront keeps working (categories then use their artwork).
 */
const loadCategories = cache(async (): Promise<{
  categories: StorefrontCategory[];
  error: string | null;
}> => {
  const supabase = await createClient();

  const run = (columns: string) =>
    supabase
      .from("categories")
      .select(columns)
      .is("deleted_at", null)
      .eq("is_active", true)
      .order("sort_order", { ascending: true })
      .order("name", { ascending: true })
      .limit(200)
      .returns<CategoryRecord[]>();

  let { data, error } = await run(`${BASE_COLUMNS}, image_url`);

  if (error && /image_url/i.test(error.message)) {
    ({ data, error } = await run(BASE_COLUMNS));
  }

  if (error) {
    return { categories: [], error: error.message };
  }

  return { categories: (data ?? []).map(toStorefrontCategory), error: null };
});

export async function getStorefrontCategories() {
  return loadCategories();
}

/** Top-level categories with their sub-categories, in display order. */
export async function getStorefrontDepartments(): Promise<{
  departments: StorefrontDepartment[];
  error: string | null;
}> {
  const { categories, error } = await loadCategories();
  const ids = new Set(categories.map((category) => category.id));

  const departments: StorefrontDepartment[] = categories
    .filter((category) => !category.parentId || !ids.has(category.parentId))
    .map((category) => ({
      ...category,
      children: categories.filter((child) => child.parentId === category.id),
    }));

  return { departments, error };
}

export async function getFeaturedCategories(): Promise<{
  categories: StorefrontCategory[];
  error: string | null;
}> {
  const { departments, error } = await getStorefrontDepartments();

  return {
    categories: departments.slice(0, STOREFRONT_FEATURED_CATEGORIES_LIMIT),
    error,
  };
}

export async function getCategoryBySlug(slug: string): Promise<{
  category: StorefrontCategory | null;
  childIds: string[];
  error: string | null;
}> {
  const { categories, error } = await loadCategories();

  if (error) {
    return { category: null, childIds: [], error };
  }

  const category = categories.find((item) => item.slug === slug) ?? null;

  if (!category) {
    return { category: null, childIds: [], error: null };
  }

  // Collect every descendant so a department shows all of its products.
  const childIds: string[] = [];
  const queue = [category.id];
  while (queue.length) {
    const parentId = queue.shift() as string;
    for (const child of categories) {
      if (child.parentId === parentId && !childIds.includes(child.id)) {
        childIds.push(child.id);
        queue.push(child.id);
      }
    }
  }

  return { category, childIds, error: null };
}

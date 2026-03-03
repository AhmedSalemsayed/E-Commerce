"use server";

import { cache } from "react";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { Product } from "@/types/domain";

export interface ProductFilters {
  categorySlug?: string;
  minPrice?: number;
  maxPrice?: number;
  inStock?: boolean;
  featured?: boolean;
  sale?: boolean;
  tags?: string[];
  sort?: "newest" | "price_asc" | "price_desc" | "popular";
  page?: number;
  limit?: number;
}

export interface ProductsResult {
  products: (Product & {
    product_images: { url: string; is_primary: boolean; sort_order: number }[];
    product_variants: { inventory_qty: number; price: number | null }[];
    categories: { name_en: string; name_ar: string; slug: string } | null;
  })[];
  total: number;
  page: number;
  totalPages: number;
}

export async function getProducts(
  filters: ProductFilters = {},
): Promise<ProductsResult> {
  const supabase = await createSupabaseServerClient();
  const {
    categorySlug,
    minPrice,
    maxPrice,
    featured,
    sale,
    sort = "newest",
    page = 1,
    limit = 24,
  } = filters;

  const offset = (page - 1) * limit;

  let query = supabase
    .from("products")
    .select(
      `
      *,
      categories(name_en, name_ar, slug),
      product_images(url, is_primary, sort_order),
      product_variants(inventory_qty, price)
    `,
      { count: "exact" },
    )
    .eq("is_active", true);

  if (categorySlug) {
    const { data: category } = await supabase
      .from("categories")
      .select("id")
      .eq("slug", categorySlug)
      .single();
    if (category) {
      query = query.eq("category_id", category.id);
    }
  }

  if (minPrice !== undefined) query = query.gte("base_price", minPrice);
  if (maxPrice !== undefined) query = query.lte("base_price", maxPrice);
  if (featured) query = query.eq("is_featured", true);
  if (sale) query = query.not("compare_at_price", "is", null);

  // Sorting
  switch (sort) {
    case "price_asc":
      query = query.order("base_price", { ascending: true });
      break;
    case "price_desc":
      query = query.order("base_price", { ascending: false });
      break;
    case "newest":
    default:
      query = query.order("created_at", { ascending: false });
  }

  const { data, count, error } = await query.range(offset, offset + limit - 1);

  if (error) throw error;

  return {
    products: (data ?? []) as ProductsResult["products"],
    total: count ?? 0,
    page,
    totalPages: Math.ceil((count ?? 0) / limit),
  };
}

export const getProductBySlug = cache(async function getProductBySlug(slug: string) {
  const supabase = await createSupabaseServerClient();

  const { data, error } = await supabase
    .from("products")
    .select(
      `
      *,
      categories(id, name_en, name_ar, slug),
      product_images(id, url, alt_en, alt_ar, is_primary, sort_order),
      product_variants(id, title, option1_name, option1_value, option2_name, option2_value, sku, price, compare_at_price, inventory_qty, image_url, is_active)
    `,
    )
    .eq("slug", slug)
    .eq("is_active", true)
    .single();

  if (error) return null;
  return data;
});

export async function getFeaturedProducts(limit = 8) {
  const supabase = await createSupabaseServerClient();

  const { data } = await supabase
    .from("products")
    .select(
      `
      id, slug, name_en, name_ar, base_price, compare_at_price, is_featured,
      product_images(url, is_primary, sort_order),
      product_variants(inventory_qty)
    `,
    )
    .eq("is_active", true)
    .eq("is_featured", true)
    .order("created_at", { ascending: false })
    .limit(limit);

  return data ?? [];
}

export async function getRelatedProducts(
  productId: string,
  categoryId: string | null,
  limit = 4,
) {
  const supabase = await createSupabaseServerClient();

  let query = supabase
    .from("products")
    .select(
      `
      id, slug, name_en, name_ar, base_price, compare_at_price,
      product_images(url, is_primary, sort_order),
      product_variants(inventory_qty)
    `,
    )
    .eq("is_active", true)
    .neq("id", productId)
    .limit(limit);

  if (categoryId) {
    query = query.eq("category_id", categoryId);
  }

  const { data } = await query.order("created_at", { ascending: false });
  return data ?? [];
}

export async function searchProducts(query: string, limit = 20) {
  if (!query.trim()) return [];

  const supabase = await createSupabaseServerClient();

  const { data } = await supabase.rpc("search_products", {
    search_query: query,
    p_limit: limit,
    p_offset: 0,
  });

  return data ?? [];
}

export async function getCategories() {
  const supabase = await createSupabaseServerClient();

  const { data } = await supabase
    .from("categories")
    .select("id, name_en, name_ar, slug, image_url, parent_id, sort_order")
    .eq("is_active", true)
    .order("sort_order");

  return data ?? [];
}

export async function getCategoryBySlug(slug: string) {
  const supabase = await createSupabaseServerClient();

  const { data } = await supabase
    .from("categories")
    .select("*")
    .eq("slug", slug)
    .eq("is_active", true)
    .single();

  return data;
}

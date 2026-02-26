"use server";

import { revalidatePath } from "next/cache";
import {
  createSupabaseServerClient,
  requireAdmin,
} from "@/lib/supabase/server";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { z } from "zod";

const productSchema = z.object({
  name_en: z.string().min(2),
  name_ar: z.string().min(2),
  slug: z.string().min(2),
  description_en: z.string().optional(),
  description_ar: z.string().optional(),
  short_desc_en: z.string().optional(),
  short_desc_ar: z.string().optional(),
  category_id: z.string().uuid().optional().nullable(),
  base_price: z.number().positive(),
  compare_at_price: z.number().positive().optional().nullable(),
  cost_per_item: z.number().optional().nullable(),
  sku: z.string().optional().nullable(),
  track_inventory: z.boolean().default(false),
  weight: z.number().optional().nullable(),
  is_active: z.boolean().default(true),
  is_featured: z.boolean().default(false),
  meta_title_en: z.string().optional().nullable(),
  meta_title_ar: z.string().optional().nullable(),
  meta_desc_en: z.string().optional().nullable(),
  meta_desc_ar: z.string().optional().nullable(),
  tags: z.array(z.string()).optional().default([]),
});

export type ProductFormInput = z.infer<typeof productSchema>;

export async function getAdminProducts(
  locale: string = "en",
  {
    search,
    categoryId,
    isActive,
    page = 1,
    limit = 20,
  }: {
    search?: string;
    categoryId?: string;
    isActive?: boolean;
    page?: number;
    limit?: number;
  } = {},
) {
  await requireAdmin(locale);
  const supabase = await createSupabaseServerClient();

  let query = supabase
    .from("products")
    .select(
      `
      id, name_en, name_ar, slug, base_price, is_active, is_featured,
      sku, track_inventory, created_at,
      categories(id, name_en, name_ar),
      product_images(url, is_primary)
    `,
      { count: "exact" },
    )
    .order("created_at", { ascending: false })
    .range((page - 1) * limit, page * limit - 1);

  if (search) {
    query = query.or(
      `name_en.ilike.%${search}%,name_ar.ilike.%${search}%,sku.ilike.%${search}%`,
    );
  }
  if (categoryId) query = query.eq("category_id", categoryId);
  if (isActive !== undefined) query = query.eq("is_active", isActive);

  const { data, error, count } = await query;
  if (error) throw error;
  return { products: data ?? [], total: count ?? 0 };
}

export async function getAdminProductById(id: string, locale: string = "en") {
  await requireAdmin(locale);
  const supabase = await createSupabaseServerClient();

  const { data, error } = await supabase
    .from("products")
    .select(
      `
      *,
      product_images(*),
      product_variants(*)
    `,
    )
    .eq("id", id)
    .single();

  if (error) return null;
  return data;
}

export async function createProduct(
  data: ProductFormInput,
  locale: string = "en",
): Promise<{ success: boolean; data?: { id: string }; error?: string }> {
  await requireAdmin(locale);
  const parsed = productSchema.safeParse(data);
  if (!parsed.success)
    return { success: false, error: parsed.error.errors[0]?.message };

  const adminClient = createSupabaseAdminClient();

  const { data: product, error } = await adminClient
    .from("products")
    .insert(parsed.data)
    .select("id")
    .single();

  if (error) return { success: false, error: error.message };

  revalidatePath("/products", "page");
  revalidatePath("/admin/products");
  return { success: true, data: { id: product.id } };
}

export async function updateProduct(
  id: string,
  data: ProductFormInput,
  locale: string = "en",
): Promise<{ success: boolean; error?: string }> {
  await requireAdmin(locale);
  const parsed = productSchema.safeParse(data);
  if (!parsed.success)
    return { success: false, error: parsed.error.errors[0]?.message };

  const adminClient = createSupabaseAdminClient();

  const { error } = await adminClient
    .from("products")
    .update(parsed.data)
    .eq("id", id);

  if (error) return { success: false, error: error.message };

  revalidatePath("/products", "page");
  revalidatePath(`/products/${parsed.data.slug}`, "page");
  revalidatePath("/admin/products");
  return { success: true };
}

export async function deleteProduct(
  id: string,
  locale: string = "en",
): Promise<{ success: boolean; error?: string }> {
  await requireAdmin(locale);
  const adminClient = createSupabaseAdminClient();

  const { error } = await adminClient.from("products").delete().eq("id", id);

  if (error) return { success: false, error: error.message };

  revalidatePath("/products", "page");
  revalidatePath("/admin/products");
  return { success: true };
}

export async function upsertProductVariant(
  productId: string,
  variant: {
    id?: string;
    title: string;
    sku?: string;
    price?: number | null;
    compare_at_price?: number | null;
    inventory_qty: number;
    option1_name?: string;
    option1_value?: string;
    option2_name?: string;
    option2_value?: string;
    is_active: boolean;
  },
  locale: string = "en",
): Promise<{ success: boolean; error?: string }> {
  await requireAdmin(locale);
  const adminClient = createSupabaseAdminClient();

  if (variant.id) {
    const { id, ...rest } = variant;
    const { error } = await adminClient
      .from("product_variants")
      .update({ ...rest, product_id: productId })
      .eq("id", id);
    if (error) return { success: false, error: error.message };
  } else {
    const { error } = await adminClient
      .from("product_variants")
      .insert({ ...variant, product_id: productId });
    if (error) return { success: false, error: error.message };
  }

  revalidatePath("/admin/products");
  return { success: true };
}

export async function deleteProductVariant(
  variantId: string,
  locale: string = "en",
): Promise<{ success: boolean; error?: string }> {
  await requireAdmin(locale);
  const adminClient = createSupabaseAdminClient();

  const { error } = await adminClient
    .from("product_variants")
    .delete()
    .eq("id", variantId);

  if (error) return { success: false, error: error.message };

  revalidatePath("/admin/products");
  return { success: true };
}

export async function addProductImage(
  productId: string,
  imageData: {
    url: string;
    alt_en: string;
    alt_ar: string;
    sort_order: number;
    is_primary: boolean;
  },
  locale: string = "en",
): Promise<{ success: boolean; error?: string }> {
  await requireAdmin(locale);
  const adminClient = createSupabaseAdminClient();

  if (imageData.is_primary) {
    await adminClient
      .from("product_images")
      .update({ is_primary: false })
      .eq("product_id", productId);
  }

  const { error } = await adminClient
    .from("product_images")
    .insert({ ...imageData, product_id: productId });

  if (error) return { success: false, error: error.message };

  revalidatePath("/admin/products");
  return { success: true };
}

export async function deleteProductImage(
  imageId: string,
  locale: string = "en",
): Promise<{ success: boolean; error?: string }> {
  await requireAdmin(locale);
  const adminClient = createSupabaseAdminClient();

  const { error } = await adminClient
    .from("product_images")
    .delete()
    .eq("id", imageId);

  if (error) return { success: false, error: error.message };

  revalidatePath("/admin/products");
  return { success: true };
}

export async function getAdminCategories(locale: string = "en") {
  await requireAdmin(locale);
  const supabase = await createSupabaseServerClient();

  const { data, error } = await supabase
    .from("categories")
    .select("id, name_en, name_ar, slug, is_active, parent_id, sort_order")
    .order("sort_order", { ascending: true });

  if (error) throw error;
  return data ?? [];
}

export async function upsertCategory(
  data: {
    id?: string;
    name_en: string;
    name_ar: string;
    slug: string;
    description_en?: string;
    description_ar?: string;
    parent_id?: string | null;
    sort_order?: number;
    is_active: boolean;
  },
  locale: string = "en",
): Promise<{ success: boolean; error?: string }> {
  await requireAdmin(locale);
  const adminClient = createSupabaseAdminClient();

  if (data.id) {
    const { id, ...rest } = data;
    const { error } = await adminClient
      .from("categories")
      .update(rest)
      .eq("id", id);
    if (error) return { success: false, error: error.message };
  } else {
    const { error } = await adminClient.from("categories").insert(data);
    if (error) return { success: false, error: error.message };
  }

  revalidatePath("/admin/categories");
  revalidatePath("/products", "page");
  return { success: true };
}

export async function getAdminCoupons(locale: string = "en") {
  await requireAdmin(locale);
  const supabase = await createSupabaseServerClient();

  const { data, error } = await supabase
    .from("coupons")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) throw error;
  return data ?? [];
}

export async function upsertCoupon(
  data: {
    id?: string;
    code: string;
    description_en?: string;
    description_ar?: string;
    discount_type: "percentage" | "fixed_amount" | "free_shipping";
    discount_value: number;
    minimum_amount?: number | null;
    maximum_uses?: number | null;
    expires_at?: string | null;
    is_active: boolean;
  },
  locale: string = "en",
): Promise<{ success: boolean; error?: string }> {
  await requireAdmin(locale);
  const adminClient = createSupabaseAdminClient();

  if (data.id) {
    const { id, ...rest } = data;
    const { error } = await adminClient
      .from("coupons")
      .update(rest)
      .eq("id", id);
    if (error) return { success: false, error: error.message };
  } else {
    const { error } = await adminClient.from("coupons").insert(data);
    if (error) return { success: false, error: error.message };
  }

  revalidatePath("/admin/coupons");
  return { success: true };
}

export async function deleteCoupon(
  id: string,
  locale: string = "en",
): Promise<{ success: boolean; error?: string }> {
  await requireAdmin(locale);
  const adminClient = createSupabaseAdminClient();

  const { error } = await adminClient.from("coupons").delete().eq("id", id);
  if (error) return { success: false, error: error.message };

  revalidatePath("/admin/coupons");
  return { success: true };
}

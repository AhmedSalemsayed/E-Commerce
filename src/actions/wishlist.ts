"use server";

import { revalidatePath } from "next/cache";
import { createSupabaseServerClient, requireAuth } from "@/lib/supabase/server";
import type { ActionResult } from "./auth";

export async function getWishlistProducts(locale: string = "en") {
  const user = await requireAuth(locale);
  const supabase = await createSupabaseServerClient();

  const { data, error } = await supabase
    .from("wishlist_items")
    .select(
      `
      product_id,
      products(
        id, slug, name_en, name_ar, base_price, compare_at_price, is_active,
        product_images(url, alt_en, alt_ar, is_primary)
      )
    `,
    )
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  if (error) throw error;
  return (data ?? []).map((item: any) => item.products).filter(Boolean);
}

export async function addToWishlist(
  productId: string,
  locale: string = "en",
): Promise<ActionResult> {
  const user = await requireAuth(locale);
  const supabase = await createSupabaseServerClient();

  const { error } = await supabase
    .from("wishlist_items")
    .upsert(
      { user_id: user.id, product_id: productId },
      { onConflict: "user_id,product_id" },
    );

  if (error) return { success: false, error: error.message };

  revalidatePath(`/${locale}/wishlist`);
  return { success: true };
}

export async function removeFromWishlist(
  productId: string,
  locale: string = "en",
): Promise<ActionResult> {
  const user = await requireAuth(locale);
  const supabase = await createSupabaseServerClient();

  const { error } = await supabase
    .from("wishlist_items")
    .delete()
    .eq("user_id", user.id)
    .eq("product_id", productId);

  if (error) return { success: false, error: error.message };

  revalidatePath(`/${locale}/wishlist`);
  return { success: true };
}

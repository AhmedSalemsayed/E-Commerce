"use server";

import { createSupabaseServerClient, requireAuth } from "@/lib/supabase/server";
import type { ActionResult } from "@/types/domain";

export async function getOrders(locale: string = "en"): Promise<ActionResult<any[]>> {
  try {
    const user = await requireAuth(locale);
    const supabase = await createSupabaseServerClient();

    const { data, error } = await supabase
      .from("orders")
      .select(
        `
        id, order_number, status, payment_status, total_amount, currency,
        created_at, tracking_number,
        order_items(id, product_name_en, product_name_ar, variant_title, quantity, unit_price, image_url)
      `,
      )
      .eq("user_id", user.id)
      .order("created_at", { ascending: false });

    if (error) return { success: false, error: error.message };
    return { success: true, data: data ?? [] };
  } catch (err) {
    return { success: false, error: err instanceof Error ? err.message : "Failed to fetch orders" };
  }
}

export async function getOrderById(orderId: string, locale: string = "en"): Promise<ActionResult<any>> {
  try {
    const user = await requireAuth(locale);
    const supabase = await createSupabaseServerClient();

    const { data, error } = await supabase
      .from("orders")
      .select(
        `
        *,
        order_items(*),
        order_status_history(*, profiles(full_name))
      `,
      )
      .eq("id", orderId)
      .eq("user_id", user.id)
      .single();

    if (error) return { success: false, error: error.message };
    return { success: true, data };
  } catch (err) {
    return { success: false, error: err instanceof Error ? err.message : "Failed to fetch order" };
  }
}

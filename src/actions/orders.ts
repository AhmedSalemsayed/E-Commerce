"use server";

import { createSupabaseServerClient, requireAuth } from "@/lib/supabase/server";

export async function getOrders(locale: string = "en") {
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

  if (error) throw error;
  return data ?? [];
}

export async function getOrderById(orderId: string, locale: string = "en") {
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

  if (error) return null;
  return data;
}

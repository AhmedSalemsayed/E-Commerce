"use server";

import {
  createSupabaseServerClient,
  requireAdmin,
} from "@/lib/supabase/server";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { revalidatePath } from "next/cache";
import type { ActionResult } from "@/types/domain";

interface DashboardStats {
  todayRevenue: number;
  monthlyOrderCount: number;
  totalCustomers: number;
  avgOrderValue: number;
  recentOrders: any[];
  lowStockVariants: any[];
  salesData: { date: string; revenue: number }[];
}

export async function getDashboardStats(locale: string = "en"): Promise<ActionResult<DashboardStats>> {
  try {
    await requireAdmin(locale);
    const supabase = await createSupabaseServerClient();

    const now = new Date();
    const startOfToday = new Date(
      now.getFullYear(),
      now.getMonth(),
      now.getDate(),
    ).toISOString();
    const thirtyDaysAgo = new Date(
      Date.now() - 30 * 24 * 60 * 60 * 1000,
    ).toISOString();

    const [
      { data: todayRevenue },
      { data: monthlyOrders },
      { count: totalCustomers },
      { data: recentOrders },
      { data: lowStock },
    ] = await Promise.all([
      supabase
        .from("orders")
        .select("total_amount")
        .eq("payment_status", "paid")
        .gte("created_at", startOfToday),
      supabase
        .from("orders")
        .select("id, total_amount, created_at")
        .gte("created_at", thirtyDaysAgo)
        .eq("payment_status", "paid"),
      supabase
        .from("profiles")
        .select("id", { count: "exact", head: true })
        .eq("role", "customer"),
      supabase
        .from("orders")
        .select(
          `
          id, order_number, status, total_amount, created_at,
          profiles(full_name, email)
        `,
        )
        .order("created_at", { ascending: false })
        .limit(10),
      supabase
        .from("product_variants")
        .select(
          `
          id, sku, inventory_qty, title,
          products(id, name_en, name_ar, slug)
        `,
        )
        .lt("inventory_qty", 5)
        .eq("is_active", true)
        .limit(10),
    ]);

    const todayTotal = (todayRevenue ?? []).reduce(
      (sum: number, o: any) => sum + o.total_amount,
      0,
    );
    const monthTotal = (monthlyOrders ?? []).reduce(
      (sum: number, o: any) => sum + o.total_amount,
      0,
    );
    const avgOrderValue = monthlyOrders?.length
      ? monthTotal / monthlyOrders.length
      : 0;

    return {
      success: true,
      data: {
        todayRevenue: todayTotal,
        monthlyOrderCount: monthlyOrders?.length ?? 0,
        totalCustomers: totalCustomers ?? 0,
        avgOrderValue,
        recentOrders: recentOrders ?? [],
        lowStockVariants: lowStock ?? [],
        salesData: buildSalesData(monthlyOrders ?? []),
      },
    };
  } catch (err) {
    return { success: false, error: err instanceof Error ? err.message : "Failed to fetch dashboard stats" };
  }
}

function buildSalesData(orders: any[]) {
  const map = new Map<string, number>();
  orders.forEach((o) => {
    const day = o.created_at.slice(0, 10);
    map.set(day, (map.get(day) ?? 0) + o.total_amount);
  });
  return Array.from(map.entries())
    .map(([date, revenue]) => ({ date, revenue }))
    .sort((a, b) => a.date.localeCompare(b.date));
}

export async function getAdminOrders(
  locale: string = "en",
  {
    status,
    page = 1,
    limit = 20,
  }: { status?: "pending" | "confirmed" | "processing" | "shipped" | "delivered" | "cancelled" | "refunded"; page?: number; limit?: number } = {},
): Promise<ActionResult<{ orders: any[]; total: number }>> {
  try {
    await requireAdmin(locale);
    const supabase = await createSupabaseServerClient();

    let query = supabase
      .from("orders")
      .select(
        `
        id, order_number, status, payment_status, total_amount, currency,
        created_at, shipping_name, shipping_city, shipping_country,
        profiles(full_name, email)
      `,
        { count: "exact" },
      )
      .order("created_at", { ascending: false })
      .range((page - 1) * limit, page * limit - 1);

    if (status) query = query.eq("status", status);

    const { data, error, count } = await query;
    if (error) return { success: false, error: error.message };
    return { success: true, data: { orders: data ?? [], total: count ?? 0 } };
  } catch (err) {
    return { success: false, error: err instanceof Error ? err.message : "Failed to fetch admin orders" };
  }
}

export async function updateOrderStatus(
  orderId: string,
  status: string,
  trackingNumber?: string,
  locale: string = "en",
) {
  await requireAdmin(locale);
  const supabase = await createSupabaseServerClient();
  const adminClient = createSupabaseAdminClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const updates: Record<string, any> = { status };
  if (trackingNumber) updates.tracking_number = trackingNumber;
  if (status === "shipped") updates.shipped_at = new Date().toISOString();
  if (status === "delivered") updates.delivered_at = new Date().toISOString();

  const { error } = await adminClient
    .from("orders")
    .update(updates)
    .eq("id", orderId);

  if (error) return { success: false, error: error.message };

  await adminClient.from("order_status_history").insert({
    order_id: orderId,
    to_status: status,
    changed_by: user?.id,
    note: trackingNumber ? `Tracking: ${trackingNumber}` : undefined,
  });

  revalidatePath(`/admin/orders`);
  revalidatePath(`/admin/orders/${orderId}`);
  return { success: true };
}

export async function getAdminUsers(
  locale: string = "en",
  { page = 1, limit = 20 }: { page?: number; limit?: number } = {},
) {
  await requireAdmin(locale);
  const supabase = await createSupabaseServerClient();

  const { data, error, count } = await supabase
    .from("profiles")
    .select("id, full_name, email, role, created_at", { count: "exact" })
    .order("created_at", { ascending: false })
    .range((page - 1) * limit, page * limit - 1);

  if (error) throw error;
  return { users: data ?? [], total: count ?? 0 };
}

export async function updateUserRole(
  userId: string,
  role: "customer" | "admin",
  locale: string = "en",
) {
  await requireAdmin(locale);
  const adminClient = createSupabaseAdminClient();

  const { error } = await adminClient
    .from("profiles")
    .update({ role })
    .eq("id", userId);

  if (error) return { success: false, error: error.message };

  revalidatePath(`/admin/users`);
  return { success: true };
}

export async function getSiteSettings(locale: string = "en") {
  await requireAdmin(locale);
  const supabase = await createSupabaseServerClient();

  const { data } = await supabase.from("site_settings").select("key, value");
  return Object.fromEntries((data ?? []).map((s) => [s.key, s.value]));
}

export async function updateSiteSettings(
  settings: Record<string, any>,
  locale: string = "en",
) {
  await requireAdmin(locale);
  const adminClient = createSupabaseAdminClient();

  const rows = Object.entries(settings).map(([key, value]) => ({
    key,
    value,
    updated_at: new Date().toISOString(),
  }));

  const { error } = await adminClient
    .from("site_settings")
    .upsert(rows, { onConflict: "key" });

  if (error) return { success: false, error: error.message };

  revalidatePath("/", "layout");
  return { success: true };
}

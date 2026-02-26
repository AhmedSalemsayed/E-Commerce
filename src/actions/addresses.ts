"use server";

import { revalidatePath } from "next/cache";
import { createSupabaseServerClient, requireAuth } from "@/lib/supabase/server";
import { addressSchema, type AddressInput } from "@/lib/validations/address";
import type { ActionResult } from "./auth";

export async function getUserAddresses(locale: string = "en") {
  const user = await requireAuth(locale);
  const supabase = await createSupabaseServerClient();

  const { data, error } = await supabase
    .from("addresses")
    .select("*")
    .eq("user_id", user.id)
    .order("is_default", { ascending: false });

  if (error) throw error;
  return data ?? [];
}

export async function createAddress(
  data: AddressInput,
  locale: string = "en",
): Promise<ActionResult<{ id: string }>> {
  const user = await requireAuth(locale);
  const parsed = addressSchema.safeParse(data);
  if (!parsed.success) {
    return { success: false, error: parsed.error.errors[0]?.message };
  }

  const supabase = await createSupabaseServerClient();
  const { data: address, error } = await supabase
    .from("addresses")
    .insert({ ...parsed.data, user_id: user.id })
    .select("id")
    .single();

  if (error) return { success: false, error: error.message };

  revalidatePath(`/${locale}/addresses`);
  return { success: true, data: { id: address.id } };
}

export async function updateAddress(
  id: string,
  data: AddressInput,
  locale: string = "en",
): Promise<ActionResult> {
  const user = await requireAuth(locale);
  const parsed = addressSchema.safeParse(data);
  if (!parsed.success) {
    return { success: false, error: parsed.error.errors[0]?.message };
  }

  const supabase = await createSupabaseServerClient();
  const { error } = await supabase
    .from("addresses")
    .update(parsed.data)
    .eq("id", id)
    .eq("user_id", user.id);

  if (error) return { success: false, error: error.message };

  revalidatePath(`/${locale}/addresses`);
  return { success: true };
}

export async function deleteAddress(
  id: string,
  locale: string = "en",
): Promise<ActionResult> {
  const user = await requireAuth(locale);
  const supabase = await createSupabaseServerClient();

  const { error } = await supabase
    .from("addresses")
    .delete()
    .eq("id", id)
    .eq("user_id", user.id);

  if (error) return { success: false, error: error.message };

  revalidatePath(`/${locale}/addresses`);
  return { success: true };
}

export async function setDefaultAddress(
  id: string,
  locale: string = "en",
): Promise<ActionResult> {
  const user = await requireAuth(locale);
  const supabase = await createSupabaseServerClient();

  // Reset all
  await supabase
    .from("addresses")
    .update({ is_default: false })
    .eq("user_id", user.id);

  // Set new default
  const { error } = await supabase
    .from("addresses")
    .update({ is_default: true })
    .eq("id", id)
    .eq("user_id", user.id);

  if (error) return { success: false, error: error.message };

  revalidatePath(`/${locale}/addresses`);
  return { success: true };
}

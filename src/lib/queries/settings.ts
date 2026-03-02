import { cache } from "react";
import { createSupabaseServerClient } from "@/lib/supabase/server";

/**
 * Cached per-request query for store settings.
 * React.cache() deduplicates calls within the same server request,
 * so multiple components (Header, Footer) can call this without extra DB hits.
 */
export const getStoreSettings = cache(async () => {
  const supabase = await createSupabaseServerClient();
  const { data: settings } = await supabase
    .from("site_settings")
    .select("key, value")
    .in("key", ["store_name", "store_name_ar"]);

  const storeNameEn =
    (settings?.find((s) => s.key === "store_name")?.value as string) ??
    "My Store";
  const storeNameAr =
    (settings?.find((s) => s.key === "store_name_ar")?.value as string) ??
    "متجري";

  return { storeNameEn, storeNameAr };
});

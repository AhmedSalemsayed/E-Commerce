import { createClient } from "@supabase/supabase-js";
import { type Database } from "@/types/database";

/**
 * Admin/service-role Supabase client — bypasses RLS.
 * NEVER expose to the browser. Use only in Server Actions and API routes.
 */
export function createSupabaseAdminClient() {
  return createClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
      },
    },
  );
}

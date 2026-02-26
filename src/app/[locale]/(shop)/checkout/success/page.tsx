import { createSupabaseServerClient } from "@/lib/supabase/server";
import { CheckoutSuccessClient } from "@/components/checkout/CheckoutSuccessClient";

interface CheckoutSuccessPageProps {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ session_id?: string }>;
}

export default async function CheckoutSuccessPage({
  params,
  searchParams,
}: CheckoutSuccessPageProps) {
  const { locale } = await params;
  const { session_id } = await searchParams;

  let orderNumber: string | null = null;

  if (session_id) {
    const supabase = await createSupabaseServerClient();
    const { data } = await supabase
      .from("orders")
      .select("order_number")
      .eq("stripe_session_id", session_id)
      .single();
    orderNumber = data?.order_number ?? null;
  }

  return <CheckoutSuccessClient locale={locale} orderNumber={orderNumber} />;
}

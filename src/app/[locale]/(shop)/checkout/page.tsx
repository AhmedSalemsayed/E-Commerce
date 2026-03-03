import type { Metadata } from "next";
import { CheckoutPageClient } from "@/components/checkout/CheckoutPageClient";
import { getOptionalUser } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Checkout" };

interface CheckoutPageProps {
  params: Promise<{ locale: string }>;
}

export default async function CheckoutPage({ params }: CheckoutPageProps) {
  const { locale } = await params;
  const user = await getOptionalUser();

  return <CheckoutPageClient locale={locale} isAuthenticated={!!user} />;
}

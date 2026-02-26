import { requireAdmin } from "@/lib/supabase/server";
import { getAdminCoupons } from "@/actions/admin/products";
import { CouponsClient } from "@/components/admin/CouponsClient";

interface AdminCouponsPageProps {
  params: Promise<{ locale: string }>;
}

export default async function AdminCouponsPage({
  params,
}: AdminCouponsPageProps) {
  const { locale } = await params;
  await requireAdmin(locale);

  const coupons = await getAdminCoupons(locale).catch(() => []);

  return <CouponsClient locale={locale} initialCoupons={coupons as any} />;
}

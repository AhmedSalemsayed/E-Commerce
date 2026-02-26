import { requireAuth } from "@/lib/supabase/server";
import { getWishlistProducts } from "@/actions/wishlist";
import { WishlistClient } from "@/components/account/WishlistClient";

interface WishlistPageProps {
  params: Promise<{ locale: string }>;
}

export default async function WishlistPage({ params }: WishlistPageProps) {
  const { locale } = await params;
  await requireAuth(locale);

  const products = await getWishlistProducts(locale).catch(() => []);

  return <WishlistClient locale={locale} initialProducts={products as any} />;
}

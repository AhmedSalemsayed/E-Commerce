import { getWishlistProducts } from "@/actions/wishlist";
import { WishlistClient } from "@/components/account/WishlistClient";

interface WishlistPageProps {
  params: Promise<{ locale: string }>;
}

export default async function WishlistPage({ params }: WishlistPageProps) {
  const { locale } = await params;

  const products = await getWishlistProducts(locale).catch(() => []);

  return <WishlistClient locale={locale} initialProducts={products} />;
}

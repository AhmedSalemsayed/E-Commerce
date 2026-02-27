import Link from "next/link";
import Image from "next/image";
import { ShoppingBag } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils/cn";

interface ProductCardProps {
  product: {
    id: string;
    slug: string;
    name_en: string;
    name_ar: string;
    base_price: number;
    compare_at_price: number | null;
    product_images: { url: string; is_primary: boolean; sort_order: number }[];
    product_variants?: { inventory_qty: number }[];
  };
  locale: string;
  translations: {
    sale: string;
    outOfStock: string;
    new?: string;
  };
}

export function ProductCard({
  product,
  locale,
  translations: t,
}: ProductCardProps) {
  const isArabic = locale === "ar";
  const name = isArabic ? product.name_ar : product.name_en;
  const isOnSale =
    product.compare_at_price && product.compare_at_price > product.base_price;
  const totalStock =
    product.product_variants?.reduce((sum, v) => sum + v.inventory_qty, 0) ?? 0;
  const isOutOfStock = totalStock === 0;

  const primaryImage =
    product.product_images?.find((img) => img.is_primary) ??
    product.product_images?.sort((a, b) => a.sort_order - b.sort_order)[0];

  const priceDisplay = isArabic
    ? `${product.base_price.toFixed(2)} ر.س`
    : `SAR ${product.base_price.toFixed(2)}`;
  const comparePriceDisplay = product.compare_at_price
    ? isArabic
      ? `${product.compare_at_price.toFixed(2)} ر.س`
      : `SAR ${product.compare_at_price.toFixed(2)}`
    : null;

  return (
    <Link href={`/${locale}/products/${product.slug}`} className="group block focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-lg">
      <div className="relative rounded-lg overflow-hidden border bg-card hover:border-primary/50 transition-all duration-200 motion-reduce:transition-none hover:shadow-md">
        {/* Image */}
        <div className="relative aspect-square bg-muted overflow-hidden">
          {primaryImage ? (
            <Image
              src={primaryImage.url}
              alt={name}
              fill
              sizes="(max-width: 768px) 50vw, (max-width: 1280px) 33vw, 25vw"
              className="object-cover group-hover:scale-105 transition-transform duration-300 motion-reduce:transform-none motion-reduce:transition-none"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center">
              <ShoppingBag className="h-16 w-16 text-muted-foreground/30" />
            </div>
          )}

          {/* Badges */}
          <div className="absolute top-2 start-2 flex flex-col gap-1">
            {isOnSale && <Badge variant="destructive">{t.sale}</Badge>}
            {isOutOfStock && <Badge variant="secondary">{t.outOfStock}</Badge>}
          </div>
        </div>

        {/* Info */}
        <div className="p-3">
          <h3
            className={cn(
              "font-medium text-sm line-clamp-2 mb-2",
              isOutOfStock && "text-muted-foreground",
            )}
          >
            {name}
          </h3>
          <div className="flex items-center gap-2">
            <span
              className={cn(
                "font-bold text-sm",
                isOnSale && "text-destructive",
                isOutOfStock && "text-muted-foreground",
              )}
            >
              {priceDisplay}
            </span>
            {isOnSale && comparePriceDisplay && (
              <span className="text-xs text-muted-foreground line-through">
                {comparePriceDisplay}
              </span>
            )}
          </div>
        </div>
      </div>
    </Link>
  );
}

"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import Image from "next/image";
import { removeFromWishlist } from "@/actions/wishlist";
import { useCartStore } from "@/store/cart-store";
import { Button } from "@/components/ui/button";
import { Heart, ShoppingCart, Trash2 } from "lucide-react";
import { toast } from "sonner";

interface Product {
  id: string;
  slug: string;
  name_en: string;
  name_ar: string;
  base_price: number;
  compare_at_price?: number | null;
  product_images?: {
    url: string;
    alt_en: string;
    alt_ar: string;
    is_primary: boolean;
  }[];
}

interface WishlistClientProps {
  locale: string;
  initialProducts: Product[];
}

export function WishlistClient({
  locale,
  initialProducts,
}: WishlistClientProps) {
  const isArabic = locale === "ar";
  const [products, setProducts] = useState(initialProducts);
  const [isPending, startTransition] = useTransition();
  const addItem = useCartStore((s) => s.addItem);

  const handleRemove = (productId: string) => {
    startTransition(async () => {
      const result = await removeFromWishlist(productId, locale);
      if (result.success) {
        setProducts((prev) => prev.filter((p) => p.id !== productId));
        toast.success(
          isArabic ? "تم الإزالة من المفضلة" : "Removed from wishlist",
        );
      } else {
        toast.error(result.error);
      }
    });
  };

  const handleAddToCart = (product: Product) => {
    const primaryImage =
      product.product_images?.find((i) => i.is_primary) ??
      product.product_images?.[0];
    addItem({
      productId: product.id,
      variantId: product.id,
      name_en: product.name_en,
      name_ar: product.name_ar,
      variantTitle: null,
      price: product.base_price,
      quantity: 1,
      imageUrl: primaryImage?.url ?? null,
      sku: null,
    } as any);
    toast.success(isArabic ? "تمت الإضافة إلى السلة" : "Added to cart", {
      action: {
        label: isArabic ? "عرض السلة" : "View Cart",
        onClick: () => (window.location.href = `/${locale}/cart`),
      },
    });
  };

  if (products.length === 0) {
    return (
      <div className="space-y-6">
        <h1 className="text-2xl font-bold">
          {isArabic ? "المفضلة" : "Wishlist"}
        </h1>
        <div className="text-center py-16 border rounded-lg bg-card">
          <Heart className="h-10 w-10 text-muted-foreground mx-auto mb-3" />
          <p className="text-muted-foreground mb-4">
            {isArabic ? "قائمة المفضلة فارغة." : "Your wishlist is empty."}
          </p>
          <Link href={`/${locale}/products`}>
            <Button variant="outline">
              {isArabic ? "استكشف المنتجات" : "Explore Products"}
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">
          {isArabic ? "المفضلة" : "Wishlist"}
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          {isArabic
            ? `${products.length} منتج`
            : `${products.length} item${products.length !== 1 ? "s" : ""}`}
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {products.map((product) => {
          const primaryImage =
            product.product_images?.find((i) => i.is_primary) ??
            product.product_images?.[0];
          const name = isArabic ? product.name_ar : product.name_en;
          const hasDiscount =
            product.compare_at_price &&
            product.compare_at_price > product.base_price;

          return (
            <div
              key={product.id}
              className="border rounded-lg bg-card overflow-hidden group"
            >
              <Link
                href={`/${locale}/products/${product.slug}`}
                className="block relative aspect-square bg-muted"
              >
                {primaryImage ? (
                  <Image
                    src={primaryImage.url}
                    alt={isArabic ? primaryImage.alt_ar : primaryImage.alt_en}
                    fill
                    className="object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-muted-foreground text-sm">
                    {isArabic ? "لا توجد صورة" : "No image"}
                  </div>
                )}
              </Link>
              <div className="p-4 space-y-3">
                <Link href={`/${locale}/products/${product.slug}`}>
                  <p className="font-medium text-sm hover:text-primary transition-colors line-clamp-2">
                    {name}
                  </p>
                </Link>
                <div className="flex items-center gap-2">
                  <span className="font-bold text-sm">
                    {isArabic
                      ? `${product.base_price.toFixed(2)} ر.س`
                      : `SAR ${product.base_price.toFixed(2)}`}
                  </span>
                  {hasDiscount && (
                    <span className="text-xs text-muted-foreground line-through">
                      {isArabic
                        ? `${product.compare_at_price!.toFixed(2)} ر.س`
                        : `SAR ${product.compare_at_price!.toFixed(2)}`}
                    </span>
                  )}
                </div>
                <div className="flex gap-2">
                  <Button
                    size="sm"
                    className="flex-1"
                    onClick={() => handleAddToCart(product)}
                  >
                    <ShoppingCart className="h-4 w-4 me-1" />
                    {isArabic ? "أضف للسلة" : "Add to Cart"}
                  </Button>
                  <Button
                    variant="outline"
                    size="icon"
                    className="h-9 w-9 text-destructive hover:text-destructive"
                    onClick={() => handleRemove(product.id)}
                    disabled={isPending}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

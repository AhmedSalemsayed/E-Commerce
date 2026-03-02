import { Suspense } from "react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { getProductBySlug, getRelatedProducts } from "@/actions/products";
import { AddToCartButton } from "@/components/product/AddToCartButton";
import { WishlistButton } from "@/components/product/WishlistButton";
import { ProductCard } from "@/components/product/ProductCard";
import { ProductCardSkeleton } from "@/components/skeletons";
import { VariantSelector } from "@/components/product/VariantSelector";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { ShoppingBag } from "lucide-react";

export const revalidate = 900;

interface ProductDetailPageProps {
  params: Promise<{ locale: string; slug: string }>;
}

export async function generateMetadata({
  params,
}: ProductDetailPageProps): Promise<Metadata> {
  const { locale, slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) return { title: "Product Not Found" };

  const isArabic = locale === "ar";
  return {
    title: isArabic ? product.name_ar : product.name_en,
    description: isArabic
      ? (product.short_desc_ar ?? product.meta_desc_ar)
      : (product.short_desc_en ?? product.meta_desc_en),
  };
}

export default async function ProductDetailPage({
  params,
}: ProductDetailPageProps) {
  const { locale, slug } = await params;
  const supabase = await createSupabaseServerClient();
  const [product, { data: { user } }, t, tc] = await Promise.all([
    getProductBySlug(slug),
    supabase.auth.getUser(),
    getTranslations("product"),
    getTranslations("common"),
  ]);

  if (!product) notFound();

  const isArabic = locale === "ar";

  const name = isArabic ? product.name_ar : product.name_en;
  const description = isArabic
    ? product.description_ar
    : product.description_en;
  const shortDesc = isArabic ? product.short_desc_ar : product.short_desc_en;
  const categoryName = product.categories
    ? isArabic
      ? product.categories.name_ar
      : product.categories.name_en
    : null;

  const sortedImages = [...(product.product_images ?? [])].sort(
    (a: any, b: any) => a.sort_order - b.sort_order,
  );
  const primaryImage =
    sortedImages.find((img: any) => img.is_primary) ?? sortedImages[0];
  const activeVariants = (product.product_variants ?? []).filter(
    (v: any) => v.is_active,
  );
  const isOnSale =
    product.compare_at_price && product.compare_at_price > product.base_price;

  const priceDisplay = isArabic
    ? `${product.base_price.toFixed(2)} ر.س`
    : `SAR ${product.base_price.toFixed(2)}`;
  const comparePriceDisplay = product.compare_at_price
    ? isArabic
      ? `${product.compare_at_price.toFixed(2)} ر.س`
      : `SAR ${product.compare_at_price.toFixed(2)}`
    : null;

  const defaultVariant = activeVariants[0] ?? null;

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12">
        {/* Images */}
        <div className="space-y-3">
          <div className="aspect-square rounded-lg overflow-hidden border bg-muted relative">
            {primaryImage ? (
              <Image
                src={primaryImage.url}
                alt={name}
                fill
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover"
                priority
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center">
                <ShoppingBag className="h-24 w-24 text-muted-foreground/30" />
              </div>
            )}
          </div>
          {sortedImages.length > 1 && (
            <div
              className="flex gap-2 overflow-x-auto pb-1"
              role="list"
              aria-label={isArabic ? "صور المنتج" : "Product images"}
            >
              {sortedImages.map((img: any, index: number) => (
                <div
                  key={img.id}
                  role="listitem"
                  className="relative shrink-0 w-20 h-20 rounded-md overflow-hidden border hover:border-primary transition-colors"
                >
                  <Image
                    src={img.url}
                    alt={`${name} - ${isArabic ? "صورة" : "image"} ${index + 1}`}
                    fill
                    sizes="80px"
                    className="object-cover"
                  />
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Product Info */}
        <div className="space-y-6">
          {categoryName && (
            <nav
              aria-label="Breadcrumb"
              className="text-sm text-muted-foreground"
            >
              <Link
                href={`/${locale}/products`}
                className="hover:text-primary focus-visible:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded"
              >
                {isArabic ? "المنتجات" : "Products"}
              </Link>
              {" / "}
              <Link
                href={`/${locale}/categories/${product.categories?.slug}`}
                className="hover:text-primary focus-visible:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded"
              >
                {categoryName}
              </Link>
            </nav>
          )}

          <div>
            <div className="flex items-start justify-between gap-4">
              <h1 className="text-2xl md:text-3xl font-bold">{name}</h1>
            </div>
            {shortDesc && (
              <p className="mt-2 text-muted-foreground">{shortDesc}</p>
            )}
          </div>

          <div className="flex items-center gap-3">
            <span className="text-3xl font-bold">{priceDisplay}</span>
            {isOnSale && comparePriceDisplay && (
              <>
                <span className="text-xl text-muted-foreground line-through">
                  {comparePriceDisplay}
                </span>
                <Badge variant="destructive">{tc("sale")}</Badge>
              </>
            )}
          </div>

          <Separator />

          {activeVariants.length > 0 && activeVariants[0]?.option1_name && (
            <VariantSelector
              variants={activeVariants}
              optionName={activeVariants[0].option1_name}
              label={t("select_variant", {
                option: activeVariants[0].option1_name,
              })}
            />
          )}

          <AddToCartButton
            product={{
              id: product.id,
              name_en: product.name_en,
              name_ar: product.name_ar,
            }}
            selectedVariant={defaultVariant}
            basePrice={product.base_price}
            primaryImageUrl={primaryImage?.url ?? null}
            locale={locale}
            translations={{
              addToCart:
                t("add_to_wishlist")
                  .replace("Wishlist", "Cart")
                  .replace("المفضلة", "السلة") ||
                (isArabic ? "أضف إلى السلة" : "Add to Cart"),
              outOfStock: t("out_of_stock"),
              selectVariant: isArabic
                ? "يرجى اختيار المتغير"
                : "Please select a variant",
              addedToCart: isArabic
                ? "تمت الإضافة إلى السلة!"
                : "Added to cart!",
              viewCart: isArabic ? "عرض السلة" : "View Cart",
            }}
          />

          <WishlistButton
            productId={product.id}
            locale={locale}
            isAuthenticated={!!user}
            translations={{
              add: t("add_to_wishlist"),
              remove: t("remove_from_wishlist"),
              loginRequired: isArabic
                ? "يرجى تسجيل الدخول أولاً"
                : "Please sign in first",
            }}
          />

          {description && (
            <div>
              <Separator className="mb-4" />
              <h2 className="font-semibold mb-2">{t("description")}</h2>
              <div className="prose prose-sm max-w-none text-muted-foreground">
                <p>{description}</p>
              </div>
            </div>
          )}

          <div className="text-xs text-muted-foreground space-y-1">
            {product.sku && (
              <p>
                {t("sku")}: {product.sku}
              </p>
            )}
            {categoryName && (
              <p>
                {t("category")}: {categoryName}
              </p>
            )}
          </div>
        </div>
      </div>

      <Suspense fallback={<RelatedProductsSkeleton />}>
        <RelatedProducts
          productId={product.id}
          categoryId={product.category_id}
          locale={locale}
        />
      </Suspense>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Async sub-component — streams in after main product info renders  */
/* ------------------------------------------------------------------ */

async function RelatedProducts({
  productId,
  categoryId,
  locale,
}: {
  productId: string;
  categoryId: string;
  locale: string;
}) {
  const [relatedProducts, t] = await Promise.all([
    getRelatedProducts(productId, categoryId, 4),
    getTranslations("product"),
  ]);

  if (relatedProducts.length === 0) return null;

  const isArabic = locale === "ar";

  return (
    <div className="mt-16">
      <h2 className="text-2xl font-bold mb-6">{t("related_products")}</h2>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {relatedProducts.map((related: any) => (
          <ProductCard
            key={related.id}
            product={related}
            locale={locale}
            translations={{
              sale: isArabic ? "تخفيض" : "Sale",
              outOfStock: isArabic ? "نفد" : "Out of Stock",
            }}
          />
        ))}
      </div>
    </div>
  );
}

function RelatedProductsSkeleton() {
  return (
    <div className="mt-16">
      <Skeleton className="h-8 w-48 mb-6" />
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <ProductCardSkeleton key={i} />
        ))}
      </div>
    </div>
  );
}

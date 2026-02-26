import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { getProductBySlug, getRelatedProducts } from "@/actions/products";
import { AddToCartButton } from "@/components/product/AddToCartButton";
import { ProductCard } from "@/components/product/ProductCard";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { ShoppingBag, Star } from "lucide-react";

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
  const product = await getProductBySlug(slug);

  if (!product) notFound();

  const relatedProducts = await getRelatedProducts(
    product.id,
    product.category_id,
    4,
  );

  const t = await getTranslations("product");
  const tc = await getTranslations("common");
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

  // Default to first active variant
  const defaultVariant = activeVariants[0] ?? null;

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12">
        {/* Images */}
        <div className="space-y-3">
          {/* Primary Image */}
          <div className="aspect-square rounded-lg overflow-hidden border bg-muted">
            {primaryImage ? (
              <img
                src={primaryImage.url}
                alt={name}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center">
                <ShoppingBag className="h-24 w-24 text-muted-foreground/30" />
              </div>
            )}
          </div>
          {/* Thumbnail Strip */}
          {sortedImages.length > 1 && (
            <div className="flex gap-2 overflow-x-auto pb-1">
              {sortedImages.map((img: any) => (
                <div
                  key={img.id}
                  className="relative shrink-0 w-20 h-20 rounded-md overflow-hidden border cursor-pointer hover:border-primary transition-colors"
                >
                  <img
                    src={img.url}
                    alt={name}
                    className="w-full h-full object-cover"
                  />
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Product Info */}
        <div className="space-y-6">
          {/* Breadcrumb */}
          {categoryName && (
            <div className="text-sm text-muted-foreground">
              <a href={`/${locale}/products`} className="hover:text-primary">
                {isArabic ? "المنتجات" : "Products"}
              </a>
              {" / "}
              <a
                href={`/${locale}/categories/${product.categories?.slug}`}
                className="hover:text-primary"
              >
                {categoryName}
              </a>
            </div>
          )}

          <div>
            <div className="flex items-start justify-between gap-4">
              <h1 className="text-2xl md:text-3xl font-bold">{name}</h1>
            </div>
            {shortDesc && (
              <p className="mt-2 text-muted-foreground">{shortDesc}</p>
            )}
          </div>

          {/* Price */}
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

          {/* Variants */}
          {activeVariants.length > 0 && (
            <div>
              {/* Group by option name */}
              {activeVariants[0]?.option1_name && (
                <div className="space-y-3">
                  <p className="font-medium text-sm">
                    {t("select_variant", {
                      option: activeVariants[0].option1_name,
                    })}
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {activeVariants.map((variant: any) => (
                      <div
                        key={variant.id}
                        className="px-4 py-2 border rounded-md text-sm font-medium cursor-pointer hover:border-primary hover:bg-primary/5 transition-colors"
                      >
                        {variant.option1_value}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Add to Cart — Client component for interactivity */}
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

          {/* Description */}
          {description && (
            <div>
              <Separator className="mb-4" />
              <h2 className="font-semibold mb-2">{t("description")}</h2>
              <div className="prose prose-sm max-w-none text-muted-foreground">
                <p>{description}</p>
              </div>
            </div>
          )}

          {/* Meta info */}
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

      {/* Related Products */}
      {relatedProducts.length > 0 && (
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
      )}
    </div>
  );
}

import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  ArrowRight,
  ShoppingBag,
  Truck,
  Shield,
  RefreshCw,
} from "lucide-react";

export const revalidate = 3600;

export async function generateMetadata(): Promise<Metadata> {
  return {
    title: "Home | Premium Fashion Store",
    description:
      "Discover the latest trends in fashion. Shop premium quality products.",
  };
}

interface HomePageProps {
  params: Promise<{ locale: string }>;
}

async function getFeaturedProducts(locale: string) {
  const supabase = await createSupabaseServerClient();
  const { data } = await supabase
    .from("products")
    .select(
      `
      id, slug, name_en, name_ar, base_price, compare_at_price, is_featured,
      product_images!inner(url, is_primary, sort_order)
    `,
    )
    .eq("is_active", true)
    .eq("is_featured", true)
    .order("created_at", { ascending: false })
    .limit(8);

  return data ?? [];
}

async function getCategories(locale: string) {
  const supabase = await createSupabaseServerClient();
  const { data } = await supabase
    .from("categories")
    .select("id, name_en, name_ar, slug, image_url")
    .eq("is_active", true)
    .is("parent_id", null)
    .order("sort_order")
    .limit(6);

  return data ?? [];
}

export default async function HomePage({ params }: HomePageProps) {
  const { locale } = await params;
  const t = await getTranslations("home");
  const tc = await getTranslations("common");

  const [featuredProducts, categories] = await Promise.all([
    getFeaturedProducts(locale),
    getCategories(locale),
  ]);

  const isArabic = locale === "ar";

  return (
    <main id="main-content" className="flex flex-col min-h-screen">
      {/* Hero Section */}
      <section className="relative bg-gradient-to-br from-slate-900 to-slate-700 text-white">
        <div className="container mx-auto px-4 py-24 md:py-32">
          <div className="max-w-2xl">
            <Badge variant="secondary" className="mb-4 text-slate-900">
              {tc("new")}
            </Badge>
            <h1 className="text-4xl md:text-6xl font-bold leading-tight mb-6">
              {t("hero_title")}
            </h1>
            <p className="text-lg md:text-xl text-slate-300 mb-8">
              {t("hero_subtitle")}
            </p>
            <div className="flex flex-wrap gap-4">
              <Button asChild size="lg" className="gap-2">
                <Link href={`/${locale}/products`}>
                  <ShoppingBag className="h-5 w-5" />
                  {t("hero_cta")}
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Features Bar */}
      <section className="border-b bg-background">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 py-8">
            {[
              { icon: Truck, text: isArabic ? "شحن سريع" : "Fast Shipping" },
              { icon: Shield, text: isArabic ? "دفع آمن" : "Secure Payment" },
              {
                icon: RefreshCw,
                text: isArabic ? "إرجاع سهل" : "Easy Returns",
              },
              {
                icon: ShoppingBag,
                text: isArabic ? "جودة ضمانة" : "Quality Guaranteed",
              },
            ].map(({ icon: Icon, text }) => (
              <div key={text} className="flex items-center gap-3">
                <Icon className="h-6 w-6 text-primary shrink-0" />
                <span className="text-sm font-medium">{text}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Categories */}
      {categories.length > 0 && (
        <section className="py-12 md:py-16 bg-muted/30">
          <div className="container mx-auto px-4">
            <div className="flex items-center justify-between mb-8">
              <h2 className="text-2xl md:text-3xl font-bold">
                {t("shop_by_category")}
              </h2>
              <Link
                href={`/${locale}/products`}
                className="flex items-center gap-1 text-sm text-muted-foreground hover:text-primary transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                {t("view_all")}
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {categories.map((category) => (
                <Link
                  key={category.id}
                  href={`/${locale}/categories/${category.slug}`}
                  className="group relative rounded-lg overflow-hidden bg-card border hover:border-primary transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <div className="aspect-square bg-muted flex items-center justify-center relative">
                    {category.image_url ? (
                      <Image
                        src={category.image_url}
                        alt={isArabic ? category.name_ar : category.name_en}
                        fill
                        sizes="(max-width: 768px) 50vw, (max-width: 1024px) 33vw, 25vw"
                        className="object-cover group-hover:scale-105 transition-transform duration-300 motion-reduce:transform-none motion-reduce:transition-none"
                      />
                    ) : (
                      <ShoppingBag className="h-12 w-12 text-muted-foreground" />
                    )}
                  </div>
                  <div className="p-3 text-center">
                    <h3 className="font-medium text-sm">
                      {isArabic ? category.name_ar : category.name_en}
                    </h3>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Featured Products */}
      {featuredProducts.length > 0 && (
        <section className="py-12 md:py-16">
          <div className="container mx-auto px-4">
            <div className="flex items-center justify-between mb-8">
              <h2 className="text-2xl md:text-3xl font-bold">
                {t("featured_products")}
              </h2>
              <Link
                href={`/${locale}/products`}
                className="flex items-center gap-1 text-sm text-muted-foreground hover:text-primary transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                {t("view_all")}
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
              {featuredProducts.map((product) => {
                const primaryImage =
                  (product.product_images as any[])?.find(
                    (img: { is_primary: boolean }) => img.is_primary,
                  ) ?? (product.product_images as any[])?.[0];
                const name = isArabic ? product.name_ar : product.name_en;
                const isOnSale =
                  product.compare_at_price &&
                  product.compare_at_price > product.base_price;

                return (
                  <Link
                    key={product.id}
                    href={`/${locale}/products/${product.slug}`}
                    className="group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-lg"
                  >
                    <div className="relative rounded-lg overflow-hidden border bg-card">
                      <div className="aspect-square bg-muted overflow-hidden relative">
                        {primaryImage ? (
                          <Image
                            src={primaryImage.url}
                            alt={name}
                            fill
                            sizes="(max-width: 768px) 50vw, (max-width: 1024px) 33vw, 25vw"
                            className="object-cover group-hover:scale-105 transition-transform duration-300 motion-reduce:transform-none motion-reduce:transition-none"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center">
                            <ShoppingBag className="h-16 w-16 text-muted-foreground/50" />
                          </div>
                        )}
                        {isOnSale && (
                          <div className="absolute top-2 start-2">
                            <Badge variant="destructive">{tc("sale")}</Badge>
                          </div>
                        )}
                      </div>
                      <div className="p-3">
                        <h3 className="font-medium text-sm line-clamp-2 mb-1">
                          {name}
                        </h3>
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-sm">
                            {isArabic
                              ? `${product.base_price} ر.س`
                              : `SAR ${product.base_price}`}
                          </span>
                          {isOnSale && (
                            <span className="text-xs text-muted-foreground line-through">
                              {isArabic
                                ? `${product.compare_at_price} ر.س`
                                : `SAR ${product.compare_at_price}`}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* CTA Banner */}
      <section className="py-12 bg-primary text-primary-foreground">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-2xl md:text-3xl font-bold mb-4">
            {isArabic ? "انضم إلى عائلتنا" : "Join Our Family"}
          </h2>
          <p className="text-primary-foreground/80 mb-6">
            {isArabic
              ? "سجل الآن واحصل على خصم 10٪ على طلبك الأول"
              : "Sign up now and get 10% off your first order"}
          </p>
          <Button asChild variant="secondary" size="lg">
            <Link href={`/${locale}/register`}>
              {isArabic ? "إنشاء حساب" : "Create Account"}
            </Link>
          </Button>
        </div>
      </section>
    </main>
  );
}

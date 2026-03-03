import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { AnimatedSection } from "@/components/ui/animated-section";
import {
  ArrowRight,
  ShoppingBag,
  Truck,
  Shield,
  RefreshCw,
  Sparkles,
} from "lucide-react";
import { GRADIENTS, getGradientByHash } from "@/lib/constants/gradients";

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
      {/* Hero Section — Animated gradient */}
      <section className="relative overflow-hidden text-white">
        {/* Gradient background */}
        <div
          className="absolute inset-0 bg-gradient-to-br from-indigo-600 via-purple-600 to-pink-500 animate-gradient-x"
          style={{ backgroundSize: "200% 200%" }}
        />

        {/* Decorative floating shapes */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <svg
            className="absolute -top-10 -right-10 w-72 h-72 opacity-10 animate-float"
            viewBox="0 0 200 200"
            fill="currentColor"
          >
            <circle cx="100" cy="100" r="80" />
          </svg>
          <svg
            className="absolute bottom-10 -left-10 w-56 h-56 opacity-10 animate-float"
            style={{ animationDelay: "2s" }}
            viewBox="0 0 200 200"
            fill="currentColor"
          >
            <rect x="30" y="30" width="140" height="140" rx="30" ry="30" />
          </svg>
          <svg
            className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 opacity-[0.07] animate-float"
            style={{ animationDelay: "4s" }}
            viewBox="0 0 200 200"
            fill="currentColor"
          >
            <polygon points="100,10 190,150 10,150" />
          </svg>
        </div>

        <div className="relative container mx-auto px-4 py-24 md:py-36">
          <div className="max-w-2xl">
            <Badge
              variant="secondary"
              className="mb-4 animate-fade-in bg-white/20 text-white border-white/30 backdrop-blur-sm"
            >
              <Sparkles className="h-3 w-3 mr-1" />
              {tc("new")}
            </Badge>
            <h1
              className="text-4xl md:text-6xl font-bold leading-tight mb-6 animate-fade-in-up"
              style={{ animationDelay: "100ms" }}
            >
              {t("hero_title")}
            </h1>
            <p
              className="text-lg md:text-xl text-white/80 mb-8 animate-fade-in-up"
              style={{ animationDelay: "250ms" }}
            >
              {t("hero_subtitle")}
            </p>
            <div
              className="flex flex-wrap gap-4 animate-fade-in-up"
              style={{ animationDelay: "400ms" }}
            >
              <Button
                asChild
                size="lg"
                className="gap-2 bg-white text-indigo-700 hover:bg-white/90"
              >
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
      <AnimatedSection>
        <section className="border-b bg-background">
          <div className="container mx-auto px-4">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6 py-8">
              {[
                {
                  icon: Truck,
                  text: isArabic ? "شحن سريع" : "Fast Shipping",
                },
                {
                  icon: Shield,
                  text: isArabic ? "دفع آمن" : "Secure Payment",
                },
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
                  <div className="flex items-center justify-center w-10 h-10 rounded-full bg-primary/10">
                    <Icon className="h-5 w-5 text-primary shrink-0" />
                  </div>
                  <span className="text-sm font-medium">{text}</span>
                </div>
              ))}
            </div>
          </div>
        </section>
      </AnimatedSection>

      {/* Categories */}
      {categories.length > 0 && (
        <AnimatedSection delay={100}>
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
                {categories.map((category, index) => (
                  <Link
                    key={category.id}
                    href={`/${locale}/categories/${category.slug}`}
                    className="group relative rounded-lg overflow-hidden bg-card border hover:border-primary/50 hover:-translate-y-1 hover:shadow-lg transition-all duration-300 motion-reduce:transform-none motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <div className="aspect-square flex items-center justify-center relative overflow-hidden">
                      {category.image_url ? (
                        <Image
                          src={category.image_url}
                          alt={isArabic ? category.name_ar : category.name_en}
                          fill
                          sizes="(max-width: 768px) 50vw, (max-width: 1024px) 33vw, 25vw"
                          className="object-cover group-hover:scale-105 transition-transform duration-300 motion-reduce:transform-none motion-reduce:transition-none"
                        />
                      ) : (
                        <div
                          className={`w-full h-full bg-gradient-to-br ${GRADIENTS[index % GRADIENTS.length]} opacity-80 group-hover:opacity-100 transition-opacity duration-300`}
                        >
                          <div className="w-full h-full flex items-center justify-center">
                            <ShoppingBag className="h-12 w-12 text-white/70" />
                          </div>
                        </div>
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
        </AnimatedSection>
      )}

      {/* Featured Products */}
      {featuredProducts.length > 0 && (
        <AnimatedSection delay={150}>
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
                    product.product_images?.find(
                      (img) => img.is_primary,
                    ) ?? product.product_images?.[0];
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
                      <div className="relative rounded-lg overflow-hidden border bg-card hover:shadow-lg hover:-translate-y-0.5 transition-all duration-300 motion-reduce:transform-none motion-reduce:transition-none">
                        <div className="aspect-square overflow-hidden relative">
                          {primaryImage ? (
                            <Image
                              src={primaryImage.url}
                              alt={name}
                              fill
                              sizes="(max-width: 768px) 50vw, (max-width: 1024px) 33vw, 25vw"
                              className="object-cover group-hover:scale-105 transition-transform duration-300 motion-reduce:transform-none motion-reduce:transition-none"
                            />
                          ) : (
                            <div
                              className={`w-full h-full bg-gradient-to-br ${getGradientByHash(product.id)}`}
                            >
                              <div className="w-full h-full flex items-center justify-center">
                                <ShoppingBag className="h-16 w-16 text-white/50" />
                              </div>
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
        </AnimatedSection>
      )}

      {/* CTA Banner — Animated gradient */}
      <section className="relative py-16 overflow-hidden text-white">
        <div
          className="absolute inset-0 bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-500 animate-gradient-x"
          style={{ backgroundSize: "200% 200%" }}
        />
        {/* Decorative dots */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-4 right-[20%] w-3 h-3 rounded-full bg-white/20 animate-float" />
          <div
            className="absolute bottom-8 left-[15%] w-2 h-2 rounded-full bg-white/15 animate-float"
            style={{ animationDelay: "1s" }}
          />
          <div
            className="absolute top-1/2 right-[10%] w-4 h-4 rounded-full bg-white/10 animate-float"
            style={{ animationDelay: "3s" }}
          />
        </div>
        <div className="relative container mx-auto px-4 text-center">
          <h2 className="text-2xl md:text-3xl font-bold mb-4">
            {isArabic ? "انضم إلى عائلتنا" : "Join Our Family"}
          </h2>
          <p className="text-white/80 mb-6">
            {isArabic
              ? "سجل الآن واحصل على خصم 10٪ على طلبك الأول"
              : "Sign up now and get 10% off your first order"}
          </p>
          <Button
            asChild
            size="lg"
            className="bg-white text-indigo-700 hover:bg-white/90"
          >
            <Link href={`/${locale}/register`}>
              {isArabic ? "إنشاء حساب" : "Create Account"}
            </Link>
          </Button>
        </div>
      </section>
    </main>
  );
}

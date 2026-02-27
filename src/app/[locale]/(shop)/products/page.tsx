import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { ProductCard } from "@/components/product/ProductCard";
import { getProducts, getCategories } from "@/actions/products";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import Link from "next/link";
import { SlidersHorizontal } from "lucide-react";
import { SortSelect } from "@/components/product/SortSelect";

export const revalidate = 0;

export async function generateMetadata(): Promise<Metadata> {
  return { title: "Products" };
}

interface ProductsPageProps {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{
    category?: string;
    sort?: string;
    min_price?: string;
    max_price?: string;
    page?: string;
    featured?: string;
    sale?: string;
  }>;
}

export default async function ProductsPage({
  params,
  searchParams,
}: ProductsPageProps) {
  const { locale } = await params;
  const sp = await searchParams;

  const page = Number(sp.page) || 1;
  const sort = (sp.sort as "newest" | "price_asc" | "price_desc") || "newest";
  const isArabic = locale === "ar";

  const [{ products, total, totalPages }, categories] = await Promise.all([
    getProducts({
      categorySlug: sp.category,
      sort,
      minPrice: sp.min_price ? Number(sp.min_price) : undefined,
      maxPrice: sp.max_price ? Number(sp.max_price) : undefined,
      featured: sp.featured === "true",
      sale: sp.sale === "true",
      page,
      limit: 24,
    }),
    getCategories(),
  ]);

  const topLevelCategories = categories.filter((c) => c.parent_id === null);

  const sortOptions = [
    { value: "newest", label: isArabic ? "الأحدث" : "Newest" },
    {
      value: "price_asc",
      label: isArabic ? "السعر: من الأقل" : "Price: Low to High",
    },
    {
      value: "price_desc",
      label: isArabic ? "السعر: من الأعلى" : "Price: High to Low",
    },
  ];

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold mb-6">
        {isArabic ? "المنتجات" : "Products"}
      </h1>
      <div className="flex flex-col md:flex-row gap-8">
        {/* Sidebar Filters */}
        <aside className="w-full md:w-64 shrink-0" aria-label={isArabic ? "فلاتر المنتجات" : "Product filters"}>
          <div className="space-y-6">
            <div>
              <h2 className="font-semibold mb-3">
                {isArabic ? "الفئات" : "Categories"}
              </h2>
              <div className="space-y-1">
                <Link
                  href={`/${locale}/products`}
                  aria-current={!sp.category ? "page" : undefined}
                  className={`block text-sm py-1.5 px-2 rounded hover:bg-muted focus-visible:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring transition-colors ${
                    !sp.category
                      ? "bg-muted font-medium"
                      : "text-muted-foreground"
                  }`}
                >
                  {isArabic ? "الكل" : "All Products"}
                </Link>
                {topLevelCategories.map((cat) => (
                  <Link
                    key={cat.id}
                    href={`/${locale}/products?category=${cat.slug}${sp.sort ? `&sort=${sp.sort}` : ""}`}
                    aria-current={sp.category === cat.slug ? "page" : undefined}
                    className={`block text-sm py-1.5 px-2 rounded hover:bg-muted focus-visible:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring transition-colors ${
                      sp.category === cat.slug
                        ? "bg-muted font-medium text-primary"
                        : "text-muted-foreground"
                    }`}
                  >
                    {isArabic ? cat.name_ar : cat.name_en}
                  </Link>
                ))}
              </div>
            </div>

            <div>
              <h2 className="font-semibold mb-3">
                {isArabic ? "العروض" : "Offers"}
              </h2>
              <Link
                href={`/${locale}/products?sale=true${sp.sort ? `&sort=${sp.sort}` : ""}`}
              >
                <Badge
                  variant={sp.sale === "true" ? "destructive" : "outline"}
                  className="cursor-pointer"
                >
                  {isArabic ? "عروض التخفيضات" : "On Sale"}
                </Badge>
              </Link>
            </div>
          </div>
        </aside>

        {/* Main Content */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
            <p className="text-sm text-muted-foreground">
              {isArabic
                ? `${total} منتج`
                : `${total} product${total !== 1 ? "s" : ""}`}
            </p>

            <div className="flex items-center gap-2">
              <SlidersHorizontal className="h-4 w-4 text-muted-foreground" />
              <SortSelect defaultValue={sort} options={sortOptions} />
            </div>
          </div>

          {products.length === 0 ? (
            <div className="text-center py-20">
              <p className="text-muted-foreground text-lg mb-4">
                {isArabic ? "لا توجد منتجات" : "No products found"}
              </p>
              <Button asChild variant="outline">
                <Link href={`/${locale}/products`}>
                  {isArabic ? "مسح الفلاتر" : "Clear Filters"}
                </Link>
              </Button>
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4">
              {products.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  locale={locale}
                  translations={{
                    sale: isArabic ? "تخفيض" : "Sale",
                    outOfStock: isArabic ? "نفد" : "Out of Stock",
                  }}
                />
              ))}
            </div>
          )}

          {totalPages > 1 && (
            <nav aria-label={isArabic ? "التصفح" : "Pagination"} className="flex justify-center gap-2 mt-10">
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => {
                const url = new URL(
                  `/${locale}/products`,
                  process.env.NEXT_PUBLIC_APP_URL,
                );
                if (p !== 1) url.searchParams.set("page", String(p));
                if (sp.sort) url.searchParams.set("sort", sp.sort);
                if (sp.category) url.searchParams.set("category", sp.category);

                return (
                  <Button
                    key={p}
                    asChild
                    variant={p === page ? "default" : "outline"}
                    size="sm"
                  >
                    <Link
                      href={url.pathname + "?" + url.searchParams.toString()}
                      aria-current={p === page ? "page" : undefined}
                    >
                      {p}
                    </Link>
                  </Button>
                );
              })}
            </nav>
          )}
        </div>
      </div>
    </div>
  );
}

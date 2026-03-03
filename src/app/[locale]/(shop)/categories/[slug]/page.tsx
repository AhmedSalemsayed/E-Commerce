import Image from "next/image";
import { notFound } from "next/navigation";
import { getProducts, getCategoryBySlug } from "@/actions/products";
import { getStoreSettings } from "@/lib/queries/settings";
import { ProductCard } from "@/components/product/ProductCard";
import { Pagination } from "@/components/ui/pagination";
import { ShoppingBag } from "lucide-react";
import { getGradientByHash } from "@/lib/constants/gradients";

interface CategoryPageProps {
  params: Promise<{ locale: string; slug: string }>;
  searchParams: Promise<{ page?: string }>;
}

export default async function CategoryPage({
  params,
  searchParams,
}: CategoryPageProps) {
  const { locale, slug } = await params;
  const { page: pageStr } = await searchParams;
  const isArabic = locale === "ar";
  const page = parseInt(pageStr ?? "1", 10);

  const [category, { storeNameEn, storeNameAr }] = await Promise.all([
    getCategoryBySlug(slug),
    getStoreSettings(),
  ]);

  if (!category) notFound();

  const storeName = isArabic ? storeNameAr : storeNameEn;

  const { products, total } = await getProducts({
    categorySlug: slug,
    page,
    limit: 12,
  });

  const totalPages = Math.ceil(total / 12);
  const categoryName = isArabic ? category.name_ar : category.name_en;
  const categoryDescription = isArabic
    ? category.description_ar
    : category.description_en;

  const productTranslations = {
    sale: isArabic ? "تخفيض" : "Sale",
    outOfStock: isArabic ? "نفذت الكمية" : "Out of Stock",
  };

  return (
    <div className="flex flex-col min-h-screen">
      {/* Category Banner */}
      <div className="relative h-48 md:h-56 overflow-hidden">
        {category.image_url ? (
          <Image
            src={category.image_url}
            alt={categoryName}
            fill
            sizes="100vw"
            className="object-cover"
            priority
          />
        ) : (
          <div
            className={`w-full h-full bg-gradient-to-br ${getGradientByHash(slug, true)}`}
          >
            <div className="w-full h-full flex items-center justify-center">
              <ShoppingBag className="h-16 w-16 text-white/30" />
            </div>
          </div>
        )}
        <div className="absolute inset-0 bg-black/40" />
        <div className="absolute inset-0 flex items-center">
          <div className="container mx-auto px-4">
            <h1 className="text-3xl md:text-4xl font-bold text-white">
              {categoryName}
            </h1>
            {categoryDescription && (
              <p className="text-white/80 mt-2 max-w-2xl">
                {categoryDescription}
              </p>
            )}
            <p className="text-sm text-white/60 mt-1">
              {isArabic
                ? `${total} منتج`
                : `${total} product${total !== 1 ? "s" : ""}`}
            </p>
          </div>
        </div>
      </div>

      <main className="flex-1 container mx-auto px-4 py-8">

        {products.length === 0 ? (
          <div className="text-center py-16">
            <p className="text-muted-foreground">
              {isArabic
                ? "لا توجد منتجات في هذه الفئة."
                : "No products in this category."}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {products.map((product: any) => (
              <ProductCard
                key={product.id}
                product={product}
                locale={locale}
                translations={productTranslations}
              />
            ))}
          </div>
        )}

        <div className="mt-8">
          <Pagination
            currentPage={page}
            totalPages={totalPages}
            buildHref={(p) => `?page=${p}`}
          />
        </div>
      </main>
    </div>
  );
}

import { notFound } from "next/navigation";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { getProducts } from "@/actions/products";
import { ProductCard } from "@/components/product/ProductCard";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";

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
  const supabase = await createSupabaseServerClient();

  const [{ data: category }, { data: settings }] = await Promise.all([
    supabase
      .from("categories")
      .select("*")
      .eq("slug", slug)
      .eq("is_active", true)
      .single(),
    supabase
      .from("site_settings")
      .select("key, value")
      .in("key", ["store_name", "store_name_ar"]),
  ]);

  if (!category) notFound();

  const storeNameEn =
    (settings?.find((s) => s.key === "store_name")?.value as string) ??
    "My Store";
  const storeNameAr =
    (settings?.find((s) => s.key === "store_name_ar")?.value as string) ??
    "متجري";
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
      <Header
        locale={locale}
        storeName={storeName}
        isAuthenticated={false}
        translations={{
          home: isArabic ? "الرئيسية" : "Home",
          products: isArabic ? "المنتجات" : "Products",
          categories: isArabic ? "الفئات" : "Categories",
          searchPlaceholder: isArabic ? "ابحث..." : "Search...",
          cart: isArabic ? "السلة" : "Cart",
          account: isArabic ? "حسابي" : "Account",
          login: isArabic ? "تسجيل الدخول" : "Sign In",
          logout: isArabic ? "تسجيل الخروج" : "Sign Out",
          switchTo: isArabic ? "English" : "العربية",
        }}
      />
      <main className="flex-1 container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold">{categoryName}</h1>
          {categoryDescription && (
            <p className="text-muted-foreground mt-2">{categoryDescription}</p>
          )}
          <p className="text-sm text-muted-foreground mt-1">
            {isArabic
              ? `${total} منتج`
              : `${total} product${total !== 1 ? "s" : ""}`}
          </p>
        </div>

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
              <ProductCard key={product.id} product={product} locale={locale} translations={productTranslations} />
            ))}
          </div>
        )}

        {totalPages > 1 && (
          <div className="flex justify-center gap-2 mt-8">
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
              <a
                key={p}
                href={`?page=${p}`}
                className={`inline-flex items-center justify-center w-9 h-9 rounded-md border text-sm transition-colors ${
                  p === page
                    ? "bg-primary text-primary-foreground border-primary"
                    : "hover:bg-muted border-border"
                }`}
              >
                {p}
              </a>
            ))}
          </div>
        )}
      </main>
      <Footer locale={locale} storeName={storeName} />
    </div>
  );
}

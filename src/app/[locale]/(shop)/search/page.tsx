import { createSupabaseServerClient } from "@/lib/supabase/server";
import { searchProducts } from "@/actions/products";
import { ProductCard } from "@/components/product/ProductCard";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { Search } from "lucide-react";

interface SearchPageProps {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ q?: string }>;
}

export default async function SearchPage({
  params,
  searchParams,
}: SearchPageProps) {
  const { locale } = await params;
  const { q } = await searchParams;
  const isArabic = locale === "ar";
  const supabase = await createSupabaseServerClient();

  const { data: settings } = await supabase
    .from("site_settings")
    .select("key, value")
    .in("key", ["store_name", "store_name_ar"]);

  const storeNameEn =
    (settings?.find((s) => s.key === "store_name")?.value as string) ??
    "My Store";
  const storeNameAr =
    (settings?.find((s) => s.key === "store_name_ar")?.value as string) ??
    "متجري";
  const storeName = isArabic ? storeNameAr : storeNameEn;

  const productTranslations = {
    sale: isArabic ? "تخفيض" : "Sale",
    outOfStock: isArabic ? "نفذت الكمية" : "Out of Stock",
  };

  const products = q ? await searchProducts(q, 24).catch(() => []) : [];
  const total = products.length;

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
        {/* Search form */}
        <div className="max-w-lg mx-auto mb-8">
          <form method="GET" className="relative">
            <Search className="absolute start-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <input
              name="q"
              defaultValue={q}
              placeholder={
                isArabic ? "ابحث عن منتجات..." : "Search for products..."
              }
              autoFocus
              className="w-full border rounded-lg ps-10 pe-4 py-2.5 text-sm bg-background focus:outline-none focus:ring-2 focus:ring-primary"
            />
          </form>
        </div>

        {q ? (
          <>
            <div className="mb-6">
              <h1 className="text-xl font-semibold">
                {isArabic
                  ? `نتائج البحث عن "${q}"`
                  : `Search results for "${q}"`}
              </h1>
              <p className="text-sm text-muted-foreground mt-1">
                {isArabic
                  ? `${total} نتيجة`
                  : `${total} result${total !== 1 ? "s" : ""}`}
              </p>
            </div>

            {products.length === 0 ? (
              <div className="text-center py-16">
                <Search className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <p className="text-muted-foreground">
                  {isArabic ? "لم يتم العثور على نتائج." : "No results found."}
                </p>
              </div>
            ) : (
              <>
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
              </>
            )}
          </>
        ) : (
          <div className="text-center py-16">
            <Search className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <p className="text-lg font-medium">
              {isArabic
                ? "ابحث عن منتجاتك المفضلة"
                : "Search for your favourite products"}
            </p>
            <p className="text-sm text-muted-foreground mt-1">
              {isArabic
                ? "أدخل كلمة البحث في الأعلى للعثور على ما تريد"
                : "Enter a search term above to find what you're looking for"}
            </p>
          </div>
        )}
      </main>
      <Footer locale={locale} storeName={storeName} />
    </div>
  );
}

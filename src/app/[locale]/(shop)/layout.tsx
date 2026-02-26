import { createSupabaseServerClient } from "@/lib/supabase/server";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";

interface ShopLayoutProps {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}

export default async function ShopLayout({
  children,
  params,
}: ShopLayoutProps) {
  const { locale } = await params;
  const supabase = await createSupabaseServerClient();

  const [
    {
      data: { user },
    },
    { data: settings },
  ] = await Promise.all([
    supabase.auth.getUser(),
    supabase
      .from("site_settings")
      .select("key, value")
      .in("key", ["store_name", "store_name_ar"]),
  ]);

  const storeNameEn =
    (settings?.find((s) => s.key === "store_name")?.value as string) ??
    "My Store";
  const storeNameAr =
    (settings?.find((s) => s.key === "store_name_ar")?.value as string) ??
    "متجري";
  const storeName = locale === "ar" ? storeNameAr : storeNameEn;

  return (
    <div className="flex flex-col min-h-screen">
      <Header
        locale={locale}
        storeName={storeName}
        isAuthenticated={!!user}
        translations={{
          home: locale === "ar" ? "الرئيسية" : "Home",
          products: locale === "ar" ? "المنتجات" : "Products",
          categories: locale === "ar" ? "الفئات" : "Categories",
          searchPlaceholder: locale === "ar" ? "ابحث..." : "Search...",
          cart: locale === "ar" ? "السلة" : "Cart",
          account: locale === "ar" ? "حسابي" : "Account",
          login: locale === "ar" ? "تسجيل الدخول" : "Sign In",
          logout: locale === "ar" ? "تسجيل الخروج" : "Sign Out",
          switchTo: locale === "ar" ? "English" : "العربية",
        }}
      />
      <main className="flex-1">{children}</main>
      <Footer locale={locale} storeName={storeName} />
    </div>
  );
}

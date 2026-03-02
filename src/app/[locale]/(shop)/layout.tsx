import { Suspense } from "react";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { CartDrawer } from "@/components/cart/CartDrawer";
import { getStoreSettings } from "@/lib/queries/settings";
import { HeaderSkeleton, FooterSkeleton } from "@/components/skeletons";

interface ShopLayoutProps {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}

async function AsyncHeader({ locale }: { locale: string }) {
  const supabase = await createSupabaseServerClient();
  const [
    {
      data: { user },
    },
    { storeNameEn, storeNameAr },
  ] = await Promise.all([supabase.auth.getUser(), getStoreSettings()]);

  const storeName = locale === "ar" ? storeNameAr : storeNameEn;

  return (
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
  );
}

async function AsyncFooter({ locale }: { locale: string }) {
  const { storeNameEn, storeNameAr } = await getStoreSettings();
  const storeName = locale === "ar" ? storeNameAr : storeNameEn;
  return <Footer locale={locale} storeName={storeName} />;
}

export default async function ShopLayout({
  children,
  params,
}: ShopLayoutProps) {
  const { locale } = await params;

  return (
    <div className="flex flex-col min-h-screen">
      <Suspense fallback={<HeaderSkeleton />}>
        <AsyncHeader locale={locale} />
      </Suspense>
      <main className="flex-1">{children}</main>
      <Suspense fallback={<FooterSkeleton />}>
        <AsyncFooter locale={locale} />
      </Suspense>
      <CartDrawer locale={locale} />
    </div>
  );
}

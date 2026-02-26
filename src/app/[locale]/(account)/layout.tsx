import { requireAuth } from "@/lib/supabase/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import Link from "next/link";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import {
  User,
  ShoppingBag,
  MapPin,
  Heart,
  Settings,
  ChevronRight,
} from "lucide-react";
import { cn } from "@/lib/utils/cn";

interface AccountLayoutProps {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}

export default async function AccountLayout({
  children,
  params,
}: AccountLayoutProps) {
  const { locale } = await params;
  const user = await requireAuth(locale);
  const supabase = await createSupabaseServerClient();

  const [{ data: profile }, { data: settings }] = await Promise.all([
    supabase
      .from("profiles")
      .select("full_name, email, role")
      .eq("id", user.id)
      .single(),
    supabase
      .from("site_settings")
      .select("key, value")
      .in("key", ["store_name", "store_name_ar"]),
  ]);

  const isArabic = locale === "ar";
  const storeNameEn =
    (settings?.find((s) => s.key === "store_name")?.value as string) ??
    "My Store";
  const storeNameAr =
    (settings?.find((s) => s.key === "store_name_ar")?.value as string) ??
    "متجري";
  const storeName = isArabic ? storeNameAr : storeNameEn;

  const navItems = [
    {
      href: `/${locale}/account`,
      icon: User,
      label: isArabic ? "نظرة عامة" : "Overview",
    },
    {
      href: `/${locale}/orders`,
      icon: ShoppingBag,
      label: isArabic ? "الطلبات" : "Orders",
    },
    {
      href: `/${locale}/profile`,
      icon: Settings,
      label: isArabic ? "الملف الشخصي" : "Profile",
    },
    {
      href: `/${locale}/addresses`,
      icon: MapPin,
      label: isArabic ? "العناوين" : "Addresses",
    },
    {
      href: `/${locale}/wishlist`,
      icon: Heart,
      label: isArabic ? "المفضلة" : "Wishlist",
    },
  ];

  return (
    <div className="flex flex-col min-h-screen">
      <Header
        locale={locale}
        storeName={storeName}
        isAuthenticated={true}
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
        <div className="flex flex-col md:flex-row gap-8">
          {/* Sidebar */}
          <aside className="w-full md:w-64 shrink-0">
            <div className="border rounded-lg overflow-hidden">
              <div className="p-4 bg-muted/50 border-b">
                <p className="font-semibold truncate">
                  {profile?.full_name || (isArabic ? "مستخدم" : "User")}
                </p>
                <p className="text-sm text-muted-foreground truncate">
                  {profile?.email}
                </p>
              </div>
              <nav className="divide-y">
                {navItems.map(({ href, icon: Icon, label }) => (
                  <Link
                    key={href}
                    href={href}
                    className="flex items-center justify-between px-4 py-3 text-sm hover:bg-muted/50 transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      <Icon className="h-4 w-4 text-muted-foreground" />
                      {label}
                    </div>
                    <ChevronRight className="h-4 w-4 text-muted-foreground" />
                  </Link>
                ))}
              </nav>
            </div>
          </aside>

          {/* Content */}
          <div className="flex-1 min-w-0">{children}</div>
        </div>
      </main>
      <Footer locale={locale} storeName={storeName} />
    </div>
  );
}

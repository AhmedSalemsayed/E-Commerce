import { requireAdmin } from "@/lib/supabase/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import Link from "next/link";
import { Header } from "@/components/layout/Header";
import {
  LayoutDashboard,
  Package,
  ShoppingCart,
  Users,
  Tag,
  Ticket,
  BarChart2,
  Settings,
  ChevronRight,
} from "lucide-react";

interface AdminLayoutProps {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}

export default async function AdminLayout({
  children,
  params,
}: AdminLayoutProps) {
  const { locale } = await params;
  await requireAdmin(locale);
  const supabase = await createSupabaseServerClient();
  const isArabic = locale === "ar";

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

  const navItems = [
    {
      href: `/${locale}/admin`,
      icon: LayoutDashboard,
      label: isArabic ? "لوحة التحكم" : "Dashboard",
    },
    {
      href: `/${locale}/admin/products`,
      icon: Package,
      label: isArabic ? "المنتجات" : "Products",
    },
    {
      href: `/${locale}/admin/categories`,
      icon: Tag,
      label: isArabic ? "الفئات" : "Categories",
    },
    {
      href: `/${locale}/admin/orders`,
      icon: ShoppingCart,
      label: isArabic ? "الطلبات" : "Orders",
    },
    {
      href: `/${locale}/admin/coupons`,
      icon: Ticket,
      label: isArabic ? "الكوبونات" : "Coupons",
    },
    {
      href: `/${locale}/admin/users`,
      icon: Users,
      label: isArabic ? "المستخدمون" : "Users",
    },
    {
      href: `/${locale}/admin/settings`,
      icon: Settings,
      label: isArabic ? "الإعدادات" : "Settings",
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
      <div className="flex flex-1">
        {/* Sidebar */}
        <aside className="w-64 border-e shrink-0 bg-card hidden md:block">
          <div className="p-4 border-b">
            <p className="font-semibold text-sm text-muted-foreground uppercase tracking-wider">
              {isArabic ? "إدارة المتجر" : "Store Admin"}
            </p>
          </div>
          <nav className="p-2 space-y-0.5">
            {navItems.map(({ href, icon: Icon, label }) => (
              <Link
                key={href}
                href={href}
                className="flex items-center gap-3 px-3 py-2 rounded-md text-sm hover:bg-muted transition-colors"
              >
                <Icon className="h-4 w-4 text-muted-foreground" />
                {label}
              </Link>
            ))}
          </nav>
        </aside>

        {/* Mobile nav */}
        <div className="md:hidden w-full border-b overflow-x-auto">
          <nav className="flex px-2 py-1 gap-0.5 min-w-max">
            {navItems.map(({ href, icon: Icon, label }) => (
              <Link
                key={href}
                href={href}
                className="flex items-center gap-1.5 px-3 py-2 rounded-md text-xs hover:bg-muted transition-colors whitespace-nowrap"
              >
                <Icon className="h-3.5 w-3.5" />
                {label}
              </Link>
            ))}
          </nav>
        </div>

        {/* Content */}
        <main className="flex-1 p-6 overflow-auto min-w-0">{children}</main>
      </div>
    </div>
  );
}

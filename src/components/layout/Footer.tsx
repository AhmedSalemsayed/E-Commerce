import Link from "next/link";
import { ShoppingCart, Instagram, Twitter, Facebook } from "lucide-react";
import { Separator } from "@/components/ui/separator";

interface FooterProps {
  locale: string;
  storeName: string;
}

export function Footer({ locale, storeName }: FooterProps) {
  const isArabic = locale === "ar";
  const currentYear = new Date().getFullYear();

  const links = {
    shop: [
      {
        href: `/${locale}/products`,
        label: isArabic ? "جميع المنتجات" : "All Products",
      },
      {
        href: `/${locale}/products?featured=true`,
        label: isArabic ? "المنتجات المميزة" : "Featured",
      },
      {
        href: `/${locale}/products?sort=newest`,
        label: isArabic ? "وصل حديثاً" : "New Arrivals",
      },
      {
        href: `/${locale}/products?sale=true`,
        label: isArabic ? "العروض" : "Sale",
      },
    ],
    account: [
      { href: `/${locale}/account`, label: isArabic ? "حسابي" : "My Account" },
      { href: `/${locale}/orders`, label: isArabic ? "طلباتي" : "My Orders" },
      { href: `/${locale}/wishlist`, label: isArabic ? "المفضلة" : "Wishlist" },
    ],
    support: [
      {
        href: `/${locale}/contact`,
        label: isArabic ? "اتصل بنا" : "Contact Us",
      },
      { href: `/${locale}/faq`, label: isArabic ? "الأسئلة الشائعة" : "FAQ" },
      {
        href: `/${locale}/returns`,
        label: isArabic ? "سياسة الإرجاع" : "Returns Policy",
      },
      {
        href: `/${locale}/privacy`,
        label: isArabic ? "سياسة الخصوصية" : "Privacy Policy",
      },
    ],
  };

  return (
    <footer className="border-t bg-muted/30 mt-auto">
      <div className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {/* Brand */}
          <div className="space-y-4">
            <div className="flex items-center gap-2 font-bold text-lg">
              <ShoppingCart className="h-5 w-5 text-primary" />
              {storeName}
            </div>
            <p className="text-sm text-muted-foreground">
              {isArabic
                ? "تسوق أحدث الصيحات بجودة عالية وأسعار مناسبة."
                : "Shop the latest trends with premium quality and competitive prices."}
            </p>
            <div className="flex gap-3">
              <a
                href="https://example.com"
                className="text-muted-foreground hover:text-primary focus-visible:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded transition-colors"
                aria-label="Instagram"
              >
                <Instagram className="h-5 w-5" />
              </a>
              <a
                href="https://example.com"
                className="text-muted-foreground hover:text-primary focus-visible:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded transition-colors"
                aria-label="Twitter"
              >
                <Twitter className="h-5 w-5" />
              </a>
              <a
                href="https://example.com"
                className="text-muted-foreground hover:text-primary focus-visible:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded transition-colors"
                aria-label="Facebook"
              >
                <Facebook className="h-5 w-5" />
              </a>
            </div>
          </div>

          <nav aria-label="Footer" className="contents">
          {/* Shop */}
          <div>
            <h3 className="font-semibold mb-4">
              {isArabic ? "التسوق" : "Shop"}
            </h3>
            <ul className="space-y-2">
              {links.shop.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-sm text-muted-foreground hover:text-primary focus-visible:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Account */}
          <div>
            <h3 className="font-semibold mb-4">
              {isArabic ? "الحساب" : "Account"}
            </h3>
            <ul className="space-y-2">
              {links.account.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-sm text-muted-foreground hover:text-primary focus-visible:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Support */}
          <div>
            <h3 className="font-semibold mb-4">
              {isArabic ? "الدعم" : "Support"}
            </h3>
            <ul className="space-y-2">
              {links.support.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-sm text-muted-foreground hover:text-primary focus-visible:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          </nav>
        </div>

        <Separator className="my-8" />

        <div className="flex flex-col md:flex-row items-center justify-between gap-4 text-sm text-muted-foreground">
          <p>
            © {currentYear} {storeName}.{" "}
            {isArabic ? "جميع الحقوق محفوظة" : "All rights reserved."}
          </p>
          <div className="flex items-center gap-4">
            <Link
              href={`/${locale}/terms`}
              className="hover:text-primary focus-visible:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded transition-colors"
            >
              {isArabic ? "الشروط والأحكام" : "Terms of Service"}
            </Link>
            <Link
              href={`/${locale}/privacy`}
              className="hover:text-primary focus-visible:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded transition-colors"
            >
              {isArabic ? "سياسة الخصوصية" : "Privacy Policy"}
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}

"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { ShoppingCart, Search, Menu, User, Heart, Globe } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useCartStore } from "@/store/cart-store";
import { useUIStore } from "@/store/ui-store";
import { cn } from "@/lib/utils/cn";

interface HeaderProps {
  locale: string;
  storeName: string;
  translations: {
    home: string;
    products: string;
    categories: string;
    searchPlaceholder: string;
    cart: string;
    account: string;
    login: string;
    logout: string;
    switchTo: string;
  };
  isAuthenticated: boolean;
}

export function Header({
  locale,
  storeName,
  translations: t,
  isAuthenticated,
}: HeaderProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { toggleCart } = useUIStore();
  const { setMobileMenuOpen } = useUIStore();
  const totalItems = useCartStore((s) =>
    s.items.reduce((sum, i) => sum + i.quantity, 0),
  );

  const isArabic = locale === "ar";
  const otherLocale = isArabic ? "en" : "ar";

  // Build the URL for the same page in the other locale
  const switchLocaleHref =
    pathname.replace(`/${locale}`, `/${otherLocale}`) || `/${otherLocale}`;

  const navLinks = [
    { href: `/${locale}`, label: t.home },
    { href: `/${locale}/products`, label: t.products },
  ];

  return (
    <header className="sticky top-0 z-50 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container mx-auto px-4">
        <div className="flex h-16 items-center justify-between gap-4">
          {/* Logo */}
          <Link
            href={`/${locale}`}
            className="flex items-center gap-2 font-bold text-xl shrink-0"
          >
            <ShoppingCart className="h-6 w-6 text-primary" />
            <span className="hidden sm:inline">{storeName}</span>
          </Link>

          {/* Nav Links (desktop) */}
          <nav className="hidden md:flex items-center gap-6">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                aria-current={pathname === link.href ? "page" : undefined}
                className={cn(
                  "text-sm font-medium transition-colors hover:text-primary",
                  pathname === link.href
                    ? "text-primary"
                    : "text-muted-foreground",
                )}
              >
                {link.label}
              </Link>
            ))}
          </nav>

          {/* Actions */}
          <div className="flex items-center gap-1">
            {/* Search */}
            <Button
              variant="ghost"
              size="icon"
              aria-label={t.searchPlaceholder}
              asChild
            >
              <Link href={`/${locale}/search`}>
                <Search className="h-5 w-5" />
              </Link>
            </Button>

            {/* Wishlist */}
            {isAuthenticated && (
              <Button variant="ghost" size="icon" aria-label={isArabic ? "قائمة الأمنيات" : "Wishlist"} asChild>
                <Link href={`/${locale}/wishlist`}>
                  <Heart className="h-5 w-5" />
                </Link>
              </Button>
            )}

            {/* Account */}
            <Button
              variant="ghost"
              size="icon"
              aria-label={isAuthenticated ? t.account : t.login}
              asChild
            >
              <Link
                href={`/${locale}/${isAuthenticated ? "account" : "login"}`}
              >
                <User className="h-5 w-5" />
              </Link>
            </Button>

            {/* Locale Switch */}
            <Button variant="ghost" size="icon" aria-label={t.switchTo} asChild>
              <Link href={switchLocaleHref}>
                <Globe className="h-5 w-5" />
              </Link>
            </Button>

            {/* Cart */}
            <Button
              variant="ghost"
              size="icon"
              onClick={toggleCart}
              aria-label={t.cart}
              className="relative"
            >
              <ShoppingCart className="h-5 w-5" />
              {totalItems > 0 && (
                <span className="absolute -top-1 -end-1 flex h-5 w-5 items-center justify-center rounded-full bg-primary text-primary-foreground text-xs font-bold">
                  {totalItems > 99 ? "99+" : totalItems}
                </span>
              )}
            </Button>

            {/* Mobile Menu */}
            <Button
              variant="ghost"
              size="icon"
              className="md:hidden"
              onClick={() => setMobileMenuOpen(true)}
              aria-label={isArabic ? "القائمة" : "Menu"}
            >
              <Menu className="h-5 w-5" />
            </Button>
          </div>
        </div>
      </div>
    </header>
  );
}

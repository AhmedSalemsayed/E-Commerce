import type { Metadata } from "next";
import { CartPageClient } from "@/components/cart/CartPageClient";

export const metadata: Metadata = { title: "Shopping Cart" };

interface CartPageProps {
  params: Promise<{ locale: string }>;
}

export default async function CartPage({ params }: CartPageProps) {
  const { locale } = await params;
  const isArabic = locale === "ar";

  return (
    <CartPageClient
      locale={locale}
      translations={{
        title: isArabic ? "سلة التسوق" : "Shopping Cart",
        empty: isArabic ? "سلتك فارغة" : "Your cart is empty",
        emptySub: isArabic
          ? "أضف بعض المنتجات للبدء"
          : "Add some products to get started",
        continueShopping: isArabic ? "مواصلة التسوق" : "Continue Shopping",
        remove: isArabic ? "إزالة" : "Remove",
        subtotal: isArabic ? "المجموع الفرعي" : "Subtotal",
        checkout: isArabic ? "إتمام الشراء" : "Proceed to Checkout",
        coupon: isArabic ? "كود الكوبون" : "Coupon Code",
        applyCoupon: isArabic ? "تطبيق" : "Apply",
        total: isArabic ? "الإجمالي" : "Total",
        discount: isArabic ? "الخصم" : "Discount",
        qty: isArabic ? "الكمية" : "Quantity",
      }}
    />
  );
}

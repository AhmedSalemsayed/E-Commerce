"use client";

import { useEffect } from "react";
import Link from "next/link";
import { CheckCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useCartStore } from "@/store/cart-store";

interface CheckoutSuccessClientProps {
  locale: string;
  orderNumber?: string | null;
}

export function CheckoutSuccessClient({
  locale,
  orderNumber,
}: CheckoutSuccessClientProps) {
  const clearCart = useCartStore((s) => s.clearCart);
  const isArabic = locale === "ar";

  useEffect(() => {
    clearCart();
  }, [clearCart]);

  return (
    <div className="container mx-auto px-4 py-20 text-center">
      <div className="max-w-md mx-auto">
        <div className="flex justify-center mb-6">
          <div className="rounded-full bg-green-100 p-4">
            <CheckCircle className="h-16 w-16 text-green-500" />
          </div>
        </div>
        <h1 className="text-3xl font-bold mb-2">
          {isArabic ? "تم تأكيد طلبك!" : "Order Confirmed!"}
        </h1>
        <p className="text-muted-foreground mb-4">
          {isArabic
            ? "شكراً لاتمام عملية الشراء. سنبدأ تجهيز طلبك قريباً."
            : "Thank you for your purchase. We will start processing your order shortly."}
        </p>
        {orderNumber && (
          <div className="bg-muted rounded-lg p-4 mb-6">
            <p className="text-sm text-muted-foreground mb-1">
              {isArabic ? "رقم الطلب" : "Order Number"}
            </p>
            <p className="text-xl font-bold">{orderNumber}</p>
          </div>
        )}
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <Link href={`/${locale}/orders`}>
            <Button variant="outline">
              {isArabic ? "عرض طلباتي" : "View My Orders"}
            </Button>
          </Link>
          <Link href={`/${locale}/products`}>
            <Button>{isArabic ? "مواصلة التسوق" : "Continue Shopping"}</Button>
          </Link>
        </div>
      </div>
    </div>
  );
}

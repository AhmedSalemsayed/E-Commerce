"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { Minus, Plus, Trash2, ShoppingBag } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import {
  useCartStore,
  selectSubtotal,
  selectDiscountAmount,
  selectTotal,
} from "@/store/cart-store";

interface CartPageClientProps {
  locale: string;
  translations: {
    title: string;
    empty: string;
    emptySub: string;
    continueShopping: string;
    remove: string;
    subtotal: string;
    checkout: string;
    coupon: string;
    applyCoupon: string;
    total: string;
    discount: string;
    qty: string;
  };
}

export function CartPageClient({
  locale,
  translations: t,
}: CartPageClientProps) {
  const items = useCartStore((s) => s.items);
  const removeItem = useCartStore((s) => s.removeItem);
  const updateQuantity = useCartStore((s) => s.updateQuantity);
  const coupon = useCartStore((s) => s.coupon);
  const subtotal = useCartStore(selectSubtotal);
  const discountAmount = useCartStore(selectDiscountAmount);
  const total = useCartStore(selectTotal);

  // Zustand persist rehydrates from localStorage asynchronously.
  // Wait for hydration before rendering so we don't flash the empty state.
  const [hydrated, setHydrated] = useState(false);
  useEffect(() => {
    setHydrated(true);
  }, []);

  const isArabic = locale === "ar";

  if (!hydrated) {
    return null;
  }

  if (items.length === 0) {
    return (
      <div className="container mx-auto px-4 py-20 text-center">
        <ShoppingBag className="h-20 w-20 mx-auto text-muted-foreground/50 mb-4" />
        <h1 className="text-2xl font-bold mb-2">{t.empty}</h1>
        <p className="text-muted-foreground mb-6">{t.emptySub}</p>
        <Button asChild>
          <Link href={`/${locale}/products`}>{t.continueShopping}</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-8">{t.title}</h1>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Cart Items */}
        <div className="lg:col-span-2 space-y-4">
          {items.map((item) => {
            const name = isArabic ? item.name_ar : item.name_en;
            const itemTotal = item.price * item.quantity;
            const priceDisplay = isArabic
              ? `${item.price.toFixed(2)} ر.س`
              : `SAR ${item.price.toFixed(2)}`;
            const totalDisplay = isArabic
              ? `${itemTotal.toFixed(2)} ر.س`
              : `SAR ${itemTotal.toFixed(2)}`;

            return (
              <div
                key={item.variantId}
                className="flex gap-4 p-4 border rounded-lg bg-card"
              >
                {/* Image */}
                <div className="w-24 h-24 shrink-0 rounded-md overflow-hidden bg-muted relative">
                  {item.imageUrl ? (
                    <Image
                      src={item.imageUrl}
                      alt={name}
                      fill
                      sizes="96px"
                      className="object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <ShoppingBag className="h-8 w-8 text-muted-foreground/50" />
                    </div>
                  )}
                </div>

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3 className="font-medium text-sm line-clamp-2">
                        {name}
                      </h3>
                      {item.variantTitle && (
                        <p className="text-xs text-muted-foreground mt-0.5">
                          {item.variantTitle}
                        </p>
                      )}
                    </div>
                    <span className="font-bold text-sm shrink-0">
                      {totalDisplay}
                    </span>
                  </div>

                  <div className="flex items-center justify-between mt-3">
                    <div className="flex items-center gap-1 border rounded-md">
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-9 w-9"
                        onClick={() =>
                          updateQuantity(item.variantId, item.quantity - 1)
                        }
                        aria-label={isArabic ? "تقليل الكمية" : "Decrease quantity"}
                      >
                        <Minus className="h-3 w-3" />
                      </Button>
                      <span className="w-8 text-center text-sm font-medium">
                        {item.quantity}
                      </span>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-9 w-9"
                        onClick={() =>
                          updateQuantity(item.variantId, item.quantity + 1)
                        }
                        disabled={item.quantity >= item.maxQty}
                        aria-label={isArabic ? "زيادة الكمية" : "Increase quantity"}
                      >
                        <Plus className="h-3 w-3" />
                      </Button>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className="text-xs text-muted-foreground">
                        {priceDisplay}
                      </span>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-9 w-9 text-destructive hover:text-destructive"
                        onClick={() => removeItem(item.variantId)}
                        aria-label={t.remove}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Order Summary */}
        <div className="lg:col-span-1">
          <div className="border rounded-lg p-6 bg-card space-y-4 sticky top-20">
            <h2 className="font-bold text-lg">
              {isArabic ? "ملخص الطلب" : "Order Summary"}
            </h2>
            <Separator />

            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">{t.subtotal}</span>
                <span>
                  {isArabic
                    ? `${subtotal.toFixed(2)} ر.س`
                    : `SAR ${subtotal.toFixed(2)}`}
                </span>
              </div>
              {discountAmount > 0 && (
                <div className="flex justify-between text-green-600">
                  <span>
                    {t.discount} {coupon?.code && `(${coupon.code})`}
                  </span>
                  <span>
                    -
                    {isArabic
                      ? `${discountAmount.toFixed(2)} ر.س`
                      : `SAR ${discountAmount.toFixed(2)}`}
                  </span>
                </div>
              )}
              <div className="flex justify-between">
                <span className="text-muted-foreground">
                  {isArabic ? "الشحن" : "Shipping"}
                </span>
                <span className="text-muted-foreground">
                  {isArabic ? "يُحسب عند الدفع" : "Calculated at checkout"}
                </span>
              </div>
            </div>

            <Separator />

            <div className="flex justify-between font-bold">
              <span>{t.total}</span>
              <span>
                {isArabic
                  ? `${total.toFixed(2)} ر.س`
                  : `SAR ${total.toFixed(2)}`}
              </span>
            </div>

            <Button asChild className="w-full" size="lg">
              <Link href={`/${locale}/checkout`}>{t.checkout}</Link>
            </Button>

            <Button asChild variant="outline" className="w-full">
              <Link href={`/${locale}/products`}>{t.continueShopping}</Link>
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}

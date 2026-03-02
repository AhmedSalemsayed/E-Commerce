"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Minus, Plus, Trash2, ShoppingBag } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { useCartStore, selectSubtotal, selectTotal } from "@/store/cart-store";
import { useUIStore } from "@/store/ui-store";

interface CartDrawerProps {
  locale: string;
}

export function CartDrawer({ locale }: CartDrawerProps) {
  const isCartOpen = useUIStore((s) => s.isCartOpen);
  const setCartOpen = useUIStore((s) => s.setCartOpen);

  const items = useCartStore((s) => s.items);
  const removeItem = useCartStore((s) => s.removeItem);
  const updateQuantity = useCartStore((s) => s.updateQuantity);
  const subtotal = useCartStore(selectSubtotal);
  const total = useCartStore(selectTotal);

  const [hydrated, setHydrated] = useState(false);
  useEffect(() => {
    setHydrated(true);
  }, []);

  const isArabic = locale === "ar";
  const side = isArabic ? "left" : "right";

  if (!hydrated) return null;

  return (
    <Sheet open={isCartOpen} onOpenChange={setCartOpen}>
      <SheetContent side={side} className="flex flex-col p-0">
        <SheetHeader className="px-4 py-4 border-b">
          <SheetTitle>
            {isArabic ? "سلة التسوق" : "Shopping Cart"}
            {items.length > 0 && (
              <span className="text-muted-foreground font-normal text-sm ms-2">
                ({items.length})
              </span>
            )}
          </SheetTitle>
        </SheetHeader>

        {items.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center gap-4 p-6">
            <ShoppingBag className="h-16 w-16 text-muted-foreground/40" />
            <p className="text-muted-foreground text-sm">
              {isArabic ? "سلتك فارغة" : "Your cart is empty"}
            </p>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setCartOpen(false)}
              asChild
            >
              <Link href={`/${locale}/products`}>
                {isArabic ? "تصفح المنتجات" : "Browse Products"}
              </Link>
            </Button>
          </div>
        ) : (
          <>
            {/* Items list */}
            <div className="flex-1 overflow-y-auto divide-y">
              {items.map((item) => {
                const name = isArabic ? item.name_ar : item.name_en;
                const priceDisplay = isArabic
                  ? `${item.price.toFixed(2)} ر.س`
                  : `SAR ${item.price.toFixed(2)}`;

                return (
                  <div key={item.variantId} className="flex gap-3 p-4">
                    {/* Thumbnail */}
                    <div className="w-16 h-16 shrink-0 rounded-md overflow-hidden bg-muted relative">
                      {item.imageUrl ? (
                        <Image
                          src={item.imageUrl}
                          alt={name}
                          fill
                          sizes="64px"
                          className="object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center">
                          <ShoppingBag className="h-6 w-6 text-muted-foreground/40" />
                        </div>
                      )}
                    </div>

                    {/* Details */}
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium line-clamp-1">{name}</p>
                      {item.variantTitle && (
                        <p className="text-xs text-muted-foreground">
                          {item.variantTitle}
                        </p>
                      )}
                      <p className="text-sm font-semibold mt-1">
                        {priceDisplay}
                      </p>

                      <div className="flex items-center justify-between mt-2">
                        <div className="flex items-center gap-1 border rounded-md">
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-7 w-7"
                            onClick={() =>
                              updateQuantity(item.variantId, item.quantity - 1)
                            }
                            aria-label={
                              isArabic ? "تقليل الكمية" : "Decrease quantity"
                            }
                          >
                            <Minus className="h-3 w-3" />
                          </Button>
                          <span className="w-6 text-center text-xs font-medium">
                            {item.quantity}
                          </span>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-7 w-7"
                            onClick={() =>
                              updateQuantity(item.variantId, item.quantity + 1)
                            }
                            disabled={item.quantity >= item.maxQty}
                            aria-label={
                              isArabic ? "زيادة الكمية" : "Increase quantity"
                            }
                          >
                            <Plus className="h-3 w-3" />
                          </Button>
                        </div>

                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-7 w-7 text-destructive hover:text-destructive"
                          onClick={() => removeItem(item.variantId)}
                          aria-label={isArabic ? "حذف" : "Remove"}
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Footer with totals and actions */}
            <div className="border-t p-4 space-y-3">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">
                  {isArabic ? "المجموع الفرعي" : "Subtotal"}
                </span>
                <span className="font-medium">
                  {isArabic
                    ? `${subtotal.toFixed(2)} ر.س`
                    : `SAR ${subtotal.toFixed(2)}`}
                </span>
              </div>
              <Separator />
              <div className="flex justify-between font-bold">
                <span>{isArabic ? "الإجمالي" : "Total"}</span>
                <span>
                  {isArabic
                    ? `${total.toFixed(2)} ر.س`
                    : `SAR ${total.toFixed(2)}`}
                </span>
              </div>

              <Button
                className="w-full"
                size="lg"
                onClick={() => setCartOpen(false)}
                asChild
              >
                <Link href={`/${locale}/checkout`}>
                  {isArabic ? "إتمام الشراء" : "Checkout"}
                </Link>
              </Button>

              <Button
                variant="outline"
                className="w-full"
                onClick={() => setCartOpen(false)}
                asChild
              >
                <Link href={`/${locale}/cart`}>
                  {isArabic ? "عرض السلة" : "View Cart"}
                </Link>
              </Button>
            </div>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}

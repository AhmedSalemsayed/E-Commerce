"use client";

import Image from "next/image";
import { useEffect, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { AddressFormFields } from "@/components/shared/AddressFormFields";
import {
  useCartStore,
  selectSubtotal,
  selectDiscountAmount,
  selectTotal,
} from "@/store/cart-store";
import { createCheckoutSession } from "@/actions/checkout";
import {
  checkoutShippingSchema,
  type CheckoutShippingInput,
} from "@/lib/validations/address";
import { toast } from "sonner";
import { formatPrice } from "@/lib/utils/currency";

interface CheckoutPageClientProps {
  locale: string;
  isAuthenticated: boolean;
}

export function CheckoutPageClient({
  locale,
  isAuthenticated,
}: CheckoutPageClientProps) {
  const router = useRouter();
  const items = useCartStore((s) => s.items);
  const coupon = useCartStore((s) => s.coupon);
  const subtotal = useCartStore(selectSubtotal);
  const discountAmount = useCartStore(selectDiscountAmount);
  const total = useCartStore(selectTotal);
  const [serverError, setServerError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const isArabic = locale === "ar";

  // Zustand persist rehydrates from localStorage asynchronously.
  const [hydrated, setHydrated] = useState(false);
  useEffect(() => {
    setHydrated(true);
  }, []);

  const {
    handleSubmit,
    formState: { errors },
    watch,
    setValue,
  } = useForm<CheckoutShippingInput>({
    resolver: zodResolver(checkoutShippingSchema),
    defaultValues: { country: "SA" },
  });

  const watchedValues = watch();

  const handleFieldChange = (field: string, value: string) => {
    setValue(field as keyof CheckoutShippingInput, value, {
      shouldValidate: true,
      shouldDirty: true,
    });
  };

  const fieldErrors: Partial<Record<string, string>> = {};
  for (const key of Object.keys(errors) as (keyof typeof errors)[]) {
    if (errors[key]?.message) {
      fieldErrors[key] = errors[key].message;
    }
  }

  if (!hydrated) {
    return null;
  }

  if (items.length === 0) {
    router.push(`/${locale}/cart`);
    return null;
  }

  const onSubmit = (data: CheckoutShippingInput) => {
    setServerError(null);
    startTransition(async () => {
      const result = await createCheckoutSession({
        cartItems: items.map((i) => ({
          productId: i.productId,
          variantId: i.variantId,
          quantity: i.quantity,
          name_en: i.name_en,
          name_ar: i.name_ar,
          variantTitle: i.variantTitle,
          price: i.price,
          imageUrl: i.imageUrl,
          sku: i.sku,
        })),
        shipping: {
          full_name: data.full_name,
          phone: data.phone,
          line1: data.line1,
          line2: data.line2,
          city: data.city,
          state: data.state,
          postal_code: data.postal_code,
          country: data.country,
        },
        couponCode: coupon?.code ?? null,
        locale,
      });

      if (result.success) {
        window.location.href = result.sessionUrl;
      } else {
        setServerError(result.error);
        toast.error(result.error);
      }
    });
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-8">
        {isArabic ? "إتمام الطلب" : "Checkout"}
      </h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Shipping Form */}
        <div className="lg:col-span-2">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            <div>
              <h2 className="text-lg font-semibold mb-4">
                {isArabic ? "معلومات الشحن" : "Shipping Information"}
              </h2>
              <AddressFormFields
                values={watchedValues}
                onChange={handleFieldChange}
                locale={locale}
                errors={fieldErrors}
                idPrefix="checkout"
              />
            </div>

            {serverError && (
              <div role="alert" className="rounded-md bg-destructive/15 p-3 text-sm text-destructive">
                {serverError}
              </div>
            )}

            <Button
              type="submit"
              size="lg"
              className="w-full gap-2"
              disabled={isPending}
            >
              {isPending ? (
                <Loader2 className="h-5 w-5 animate-spin" />
              ) : (
                <ShieldCheck className="h-5 w-5" />
              )}
              {isPending
                ? isArabic
                  ? "جاري المعالجة..."
                  : "Processing..."
                : isArabic
                  ? "الدفع الآمن"
                  : "Proceed to Secure Payment"}
            </Button>

            <p className="text-center text-xs text-muted-foreground">
              {isArabic
                ? "دفع آمن بواسطة Stripe. لن يتم تخزين بيانات بطاقتك لدينا."
                : "Secure payment powered by Stripe. We never store your card details."}
            </p>
          </form>
        </div>

        {/* Order Summary */}
        <div>
          <div className="border rounded-lg p-6 bg-card space-y-4 sticky top-20">
            <h2 className="font-bold text-lg">
              {isArabic ? "ملخص الطلب" : "Order Summary"}
            </h2>
            <Separator />
            <div className="space-y-3">
              {items.map((item) => {
                const name = isArabic ? item.name_ar : item.name_en;
                return (
                  <div key={item.variantId} className="flex gap-3 text-sm">
                    {item.imageUrl && (
                      <div className="w-12 h-12 shrink-0 rounded overflow-hidden bg-muted relative">
                        <Image
                          src={item.imageUrl}
                          alt={name}
                          fill
                          sizes="48px"
                          className="object-cover"
                        />
                      </div>
                    )}
                    <div className="flex-1 min-w-0">
                      <p className="font-medium line-clamp-1">{name}</p>
                      {item.variantTitle && (
                        <p className="text-xs text-muted-foreground">
                          {item.variantTitle}
                        </p>
                      )}
                      <p className="text-xs text-muted-foreground">
                        x{item.quantity}
                      </p>
                    </div>
                    <span className="font-medium shrink-0">
                      {formatPrice(item.price * item.quantity, locale)}
                    </span>
                  </div>
                );
              })}
            </div>
            <Separator />
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">
                  {isArabic ? "المجموع الفرعي" : "Subtotal"}
                </span>
                <span>
                  {formatPrice(subtotal, locale)}
                </span>
              </div>
              {discountAmount > 0 && (
                <div className="flex justify-between text-green-600">
                  <span>{isArabic ? "خصم" : "Discount"}</span>
                  <span>
                    -
                    {formatPrice(discountAmount, locale)}
                  </span>
                </div>
              )}
              <div className="flex justify-between">
                <span className="text-muted-foreground">
                  {isArabic ? "الشحن" : "Shipping"}
                </span>
                <span>{formatPrice(15, locale)}</span>
              </div>
            </div>
            <Separator />
            <div className="flex justify-between font-bold text-lg">
              <span>{isArabic ? "الإجمالي" : "Total"}</span>
              <span>
                {formatPrice(total + 15, locale)}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

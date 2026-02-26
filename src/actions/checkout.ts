"use server";

import { stripe } from "@/lib/stripe/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

interface CartItemInput {
  productId: string;
  variantId: string;
  quantity: number;
  name_en: string;
  name_ar: string;
  variantTitle: string | null;
  price: number;
  imageUrl: string | null;
  sku: string | null;
}

interface ShippingInput {
  full_name: string;
  phone: string;
  line1: string;
  line2?: string | null;
  city: string;
  state?: string | null;
  postal_code?: string | null;
  country: string;
}

interface CreateCheckoutInput {
  cartItems: CartItemInput[];
  shipping: ShippingInput;
  couponCode?: string | null;
  locale: string;
}

export type CheckoutResult =
  | { success: true; sessionUrl: string }
  | { success: false; error: string };

export async function createCheckoutSession(
  input: CreateCheckoutInput,
): Promise<CheckoutResult> {
  const { cartItems, shipping, couponCode, locale } = input;

  if (!cartItems.length) {
    return { success: false, error: "Cart is empty" };
  }

  // 1. Get authenticated user (optional — supports guest checkout)
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  // 2. Validate cart items against DB
  const admin = createSupabaseAdminClient();
  const variantIds = cartItems.map((i) => i.variantId);

  const { data: variants, error: variantError } = await admin
    .from("product_variants")
    .select(
      "id, price, inventory_qty, sku, product_id, products(name_en, name_ar, base_price)",
    )
    .in("id", variantIds)
    .eq("is_active", true);

  if (variantError || !variants?.length) {
    return { success: false, error: "Some products are no longer available" };
  }

  // Validate stock and build line items
  const lineItems: { price_data: object; quantity: number }[] = [];

  for (const cartItem of cartItems) {
    const dbVariant = variants.find((v) => v.id === cartItem.variantId);
    if (!dbVariant) {
      return {
        success: false,
        error: `Product variant not found: ${cartItem.variantId}`,
      };
    }
    if (dbVariant.inventory_qty < cartItem.quantity) {
      const product = dbVariant.products as any;
      return {
        success: false,
        error: `Insufficient stock for ${locale === "ar" ? product?.name_ar : product?.name_en}`,
      };
    }

    const price =
      dbVariant.price ??
      (dbVariant.products as any)?.base_price ??
      cartItem.price;
    const productName =
      locale === "ar"
        ? (dbVariant.products as any)?.name_ar
        : (dbVariant.products as any)?.name_en;

    lineItems.push({
      price_data: {
        currency: "sar",
        product_data: {
          name: cartItem.variantTitle
            ? `${productName} - ${cartItem.variantTitle}`
            : productName,
          images: cartItem.imageUrl ? [cartItem.imageUrl] : [],
          metadata: { variantId: cartItem.variantId },
        },
        unit_amount: Math.round(price * 100),
      },
      quantity: cartItem.quantity,
    });
  }

  // 3. Validate coupon if provided
  let stripeCouponId: string | undefined;
  let couponData: any = null;

  if (couponCode) {
    const { data: coupon } = await admin
      .from("coupons")
      .select("*")
      .eq("code", couponCode.toUpperCase())
      .eq("is_active", true)
      .single();

    if (coupon) {
      const isExpired =
        coupon.expires_at && new Date(coupon.expires_at) < new Date();
      const isMaxedOut =
        coupon.maximum_uses && coupon.used_count >= coupon.maximum_uses;

      if (!isExpired && !isMaxedOut) {
        couponData = coupon;
        // Create a Stripe coupon dynamically or use a predefined one
        try {
          const sc = await stripe.coupons.create({
            id: `${coupon.code}-${Date.now()}`,
            ...(coupon.discount_type === "percentage"
              ? { percent_off: coupon.discount_value }
              : {
                  amount_off: Math.round(coupon.discount_value * 100),
                  currency: "sar",
                }),
            duration: "once",
          });
          stripeCouponId = sc.id;
        } catch {
          // Ignore coupon creation errors — continue without discount
        }
      }
    }
  }

  // 4. Create Stripe Checkout Session
  const appUrl = process.env.NEXT_PUBLIC_APP_URL!;

  const session = await stripe.checkout.sessions.create({
    mode: "payment",
    line_items: lineItems as any,
    customer_email: user?.email ?? undefined,
    metadata: {
      userId: user?.id ?? "",
      locale,
      cartJson: JSON.stringify(
        cartItems.map((i) => ({
          ...i,
          dbPrice: variants.find((v) => v.id === i.variantId)?.price,
        })),
      ),
      shippingJson: JSON.stringify(shipping),
      couponId: couponData?.id ?? "",
      couponCode: couponCode ?? "",
    },
    shipping_options: [
      {
        shipping_rate_data: {
          type: "fixed_amount",
          fixed_amount: { amount: 1500, currency: "sar" },
          display_name: locale === "ar" ? "شحن عادي" : "Standard Shipping",
          delivery_estimate: {
            minimum: { unit: "business_day", value: 3 },
            maximum: { unit: "business_day", value: 7 },
          },
        },
      },
    ],
    discounts: stripeCouponId ? [{ coupon: stripeCouponId }] : [],
    success_url: `${appUrl}/${locale}/checkout/success?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${appUrl}/${locale}/checkout/cancel`,
  });

  if (!session.url) {
    return { success: false, error: "Failed to create checkout session" };
  }

  return { success: true, sessionUrl: session.url };
}

export async function validateCoupon(
  code: string,
  cartTotal: number,
): Promise<
  | {
      valid: true;
      coupon: {
        id: string;
        code: string;
        discountType: string;
        discountValue: number;
        minimumAmount: number | null;
      };
    }
  | { valid: false; error: string }
> {
  const admin = createSupabaseAdminClient();

  const { data: coupon } = await admin
    .from("coupons")
    .select("*")
    .eq("code", code.toUpperCase())
    .eq("is_active", true)
    .single();

  if (!coupon) return { valid: false, error: "Invalid coupon code" };

  if (coupon.expires_at && new Date(coupon.expires_at) < new Date()) {
    return { valid: false, error: "This coupon has expired" };
  }

  if (coupon.maximum_uses && coupon.used_count >= coupon.maximum_uses) {
    return { valid: false, error: "This coupon has reached its usage limit" };
  }

  if (coupon.minimum_amount && cartTotal < coupon.minimum_amount) {
    return {
      valid: false,
      error: `Minimum order amount is SAR ${coupon.minimum_amount}`,
    };
  }

  return {
    valid: true,
    coupon: {
      id: coupon.id,
      code: coupon.code,
      discountType: coupon.discount_type,
      discountValue: coupon.discount_value,
      minimumAmount: coupon.minimum_amount,
    },
  };
}

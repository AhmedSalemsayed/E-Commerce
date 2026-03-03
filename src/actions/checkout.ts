"use server";

import { stripe } from "@/lib/stripe/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { SHIPPING_COST_CENTS, CURRENCY } from "@/lib/constants/config";
import { toStripeAmount } from "@/lib/utils/currency";
import type Stripe from "stripe";
import type { Coupon } from "@/types/domain";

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

// ---------------------------------------------------------------------------
// Helper: check whether a coupon record is still valid (not expired / maxed)
// ---------------------------------------------------------------------------
function isCouponValid(coupon: {
  is_active: boolean;
  expires_at: string | null;
  maximum_uses: number | null;
  used_count: number;
}): boolean {
  if (!coupon.is_active) return false;
  if (coupon.expires_at && new Date(coupon.expires_at) < new Date())
    return false;
  if (coupon.maximum_uses && coupon.used_count >= coupon.maximum_uses)
    return false;
  return true;
}

// ---------------------------------------------------------------------------
// Helper: validate that every cart item has a matching active variant with
//         sufficient inventory
// ---------------------------------------------------------------------------
interface InventoryVariant {
  id: string;
  price: number | null;
  inventory_qty: number;
  sku: string | null;
  product_id: string;
  products: { name_en: string; name_ar: string; base_price: number } | null;
}

async function validateInventory(
  admin: ReturnType<typeof createSupabaseAdminClient>,
  cartItems: CartItemInput[],
  locale: string,
): Promise<
  | {
      success: true;
      variants: InventoryVariant[];
    }
  | { success: false; error: string }
> {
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

  for (const cartItem of cartItems) {
    const dbVariant = variants.find((v) => v.id === cartItem.variantId);
    if (!dbVariant) {
      return {
        success: false,
        error: `Product variant not found: ${cartItem.variantId}`,
      };
    }
    if (dbVariant.inventory_qty < cartItem.quantity) {
      const product = dbVariant.products;
      return {
        success: false,
        error: `Insufficient stock for ${locale === "ar" ? product?.name_ar : product?.name_en}`,
      };
    }
  }

  return { success: true, variants };
}

// ---------------------------------------------------------------------------
// Helper: transform cart items + DB variants into Stripe line_items format
// ---------------------------------------------------------------------------
function buildStripeLineItems(
  cartItems: CartItemInput[],
  variants: InventoryVariant[],
  locale: string,
): Stripe.Checkout.SessionCreateParams.LineItem[] {
  return cartItems.map((cartItem) => {
    const dbVariant = variants.find((v) => v.id === cartItem.variantId)!;
    const price =
      dbVariant.price ??
      dbVariant.products?.base_price ??
      cartItem.price;
    const productName =
      locale === "ar"
        ? dbVariant.products?.name_ar
        : dbVariant.products?.name_en;

    return {
      price_data: {
        currency: CURRENCY,
        product_data: {
          name: cartItem.variantTitle
            ? `${productName ?? cartItem.name_en} - ${cartItem.variantTitle}`
            : productName ?? cartItem.name_en,
          images: cartItem.imageUrl ? [cartItem.imageUrl] : [],
          metadata: { variantId: cartItem.variantId },
        },
        unit_amount: toStripeAmount(price),
      },
      quantity: cartItem.quantity,
    };
  });
}

// ---------------------------------------------------------------------------
// Helper: validate the coupon and create a one-time Stripe coupon if valid
// ---------------------------------------------------------------------------
async function applyStripeCoupon(
  admin: ReturnType<typeof createSupabaseAdminClient>,
  couponCode: string,
): Promise<{ stripeCouponId?: string; couponData?: Coupon }> {
  const { data: coupon } = await admin
    .from("coupons")
    .select("*")
    .eq("code", couponCode.toUpperCase())
    .eq("is_active", true)
    .single();

  if (!coupon || !isCouponValid(coupon)) {
    return {};
  }

  try {
    const sc = await stripe.coupons.create({
      id: `${coupon.code}-${Date.now()}`,
      ...(coupon.discount_type === "percentage"
        ? { percent_off: coupon.discount_value }
        : {
            amount_off: toStripeAmount(coupon.discount_value),
            currency: CURRENCY,
          }),
      duration: "once",
    });
    return { stripeCouponId: sc.id, couponData: coupon };
  } catch {
    // Ignore coupon creation errors -- continue without discount
    return {};
  }
}

// ---------------------------------------------------------------------------
// Exported: create a full Stripe Checkout Session
// ---------------------------------------------------------------------------
export async function createCheckoutSession(
  input: CreateCheckoutInput,
): Promise<CheckoutResult> {
  const { cartItems, shipping, couponCode, locale } = input;

  if (!cartItems.length) {
    return { success: false, error: "Cart is empty" };
  }

  // 1. Get authenticated user (optional -- supports guest checkout)
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  // 2. Validate cart items against DB
  const admin = createSupabaseAdminClient();
  const inventoryResult = await validateInventory(admin, cartItems, locale);

  if (!inventoryResult.success) {
    return { success: false, error: inventoryResult.error };
  }

  const { variants } = inventoryResult;

  // 3. Build Stripe line items
  const lineItems = buildStripeLineItems(cartItems, variants, locale);

  // 4. Validate coupon if provided
  let stripeCouponId: string | undefined;
  let couponData: Coupon | null = null;

  if (couponCode) {
    const couponResult = await applyStripeCoupon(admin, couponCode);
    stripeCouponId = couponResult.stripeCouponId;
    couponData = couponResult.couponData ?? null;
  }

  // 5. Create Stripe Checkout Session
  const appUrl = process.env.NEXT_PUBLIC_APP_URL!;

  const session = await stripe.checkout.sessions.create({
    mode: "payment",
    line_items: lineItems,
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
          fixed_amount: { amount: SHIPPING_COST_CENTS, currency: CURRENCY },
          display_name: locale === "ar" ? "\u0634\u062d\u0646 \u0639\u0627\u062f\u064a" : "Standard Shipping",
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

// ---------------------------------------------------------------------------
// Exported: validate a coupon code from the client side
// ---------------------------------------------------------------------------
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

  if (!isCouponValid(coupon)) {
    if (coupon.expires_at && new Date(coupon.expires_at) < new Date()) {
      return { valid: false, error: "This coupon has expired" };
    }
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

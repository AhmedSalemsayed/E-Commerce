import { type NextRequest, NextResponse } from "next/server";
import { stripe } from "@/lib/stripe/server";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import type Stripe from "stripe";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  const body = await req.text();
  const signature = req.headers.get("stripe-signature");

  if (!signature) {
    return NextResponse.json(
      { error: "Missing stripe-signature header" },
      { status: 400 },
    );
  }

  let event: Stripe.Event;

  try {
    event = stripe.webhooks.constructEvent(
      body,
      signature,
      process.env.STRIPE_WEBHOOK_SECRET!,
    );
  } catch (err: any) {
    console.error("Webhook signature verification failed:", err.message);
    return NextResponse.json(
      { error: `Webhook Error: ${err.message}` },
      { status: 400 },
    );
  }

  const admin = createSupabaseAdminClient();

  switch (event.type) {
    case "checkout.session.completed": {
      const session = event.data.object as Stripe.Checkout.Session;

      if (session.payment_status === "paid") {
        await handleSuccessfulCheckout(session, admin);
      }
      break;
    }

    case "checkout.session.async_payment_succeeded": {
      const session = event.data.object as Stripe.Checkout.Session;
      await handleSuccessfulCheckout(session, admin);
      break;
    }

    case "checkout.session.async_payment_failed": {
      const session = event.data.object as Stripe.Checkout.Session;
      // Update order payment_status to failed if order was created
      if (session.metadata?.orderId) {
        await admin
          .from("orders")
          .update({ payment_status: "unpaid", status: "cancelled" })
          .eq("stripe_session_id", session.id);
      }
      break;
    }

    case "charge.refunded": {
      const charge = event.data.object as Stripe.Charge;
      const paymentIntentId = charge.payment_intent as string;

      if (paymentIntentId) {
        const refundedAmount = charge.amount_refunded;
        const totalAmount = charge.amount;
        const isFullRefund = refundedAmount >= totalAmount;

        await admin
          .from("orders")
          .update({
            payment_status: isFullRefund
              ? "fully_refunded"
              : "partially_refunded",
            status: isFullRefund ? "refunded" : undefined,
          })
          .eq("stripe_payment_intent_id", paymentIntentId);
      }
      break;
    }

    default:
      console.log(`Unhandled event type: ${event.type}`);
  }

  return NextResponse.json({ received: true });
}

async function handleSuccessfulCheckout(
  session: Stripe.Checkout.Session,
  admin: ReturnType<typeof createSupabaseAdminClient>,
) {
  // Prevent duplicate processing
  const { data: existingOrder } = await admin
    .from("orders")
    .select("id")
    .eq("stripe_session_id", session.id)
    .single();

  if (existingOrder) {
    console.log("Order already created for session:", session.id);
    return;
  }

  const metadata = session.metadata ?? {};
  const userId = metadata.userId || null;
  let cartItems: any[] = [];
  let shipping: any = {};
  let couponId: string | null = null;
  let couponCode: string | null = null;

  try {
    cartItems = JSON.parse(metadata.cartJson || "[]");
    shipping = JSON.parse(metadata.shippingJson || "{}");
    couponId = metadata.couponId || null;
    couponCode = metadata.couponCode || null;
  } catch (e) {
    console.error("Failed to parse checkout metadata:", e);
    return;
  }

  // Calculate order totals from session
  const subtotal = (session.amount_subtotal ?? 0) / 100;
  const discountAmount = (session.total_details?.amount_discount ?? 0) / 100;
  const shippingAmount = (session.total_details?.amount_shipping ?? 0) / 100;
  const taxAmount = (session.total_details?.amount_tax ?? 0) / 100;
  const totalAmount = (session.amount_total ?? 0) / 100;

  // Insert order
  const { data: order, error: orderError } = await admin
    .from("orders")
    .insert({
      user_id: userId || null,
      guest_email: userId ? null : session.customer_details?.email,
      status: "confirmed",
      payment_status: "paid",
      stripe_payment_intent_id: session.payment_intent as string,
      stripe_session_id: session.id,
      subtotal,
      discount_amount: discountAmount,
      shipping_amount: shippingAmount,
      tax_amount: taxAmount,
      total_amount: totalAmount,
      currency: session.currency?.toUpperCase() ?? "SAR",
      coupon_id: couponId || null,
      coupon_code: couponCode || null,
      shipping_name: shipping.full_name,
      shipping_phone: shipping.phone,
      shipping_line1: shipping.line1,
      shipping_line2: shipping.line2 || null,
      shipping_city: shipping.city,
      shipping_state: shipping.state || null,
      shipping_postal: shipping.postal_code || null,
      shipping_country: shipping.country || "SA",
    })
    .select("id, order_number")
    .single();

  if (orderError || !order) {
    console.error("Failed to create order:", orderError);
    return;
  }

  // Batch fetch all variants in a single query (fixes N+1)
  const variantIds = cartItems.map((item) => item.variantId).filter(Boolean);
  const { data: variants } = await admin
    .from("product_variants")
    .select(
      "id, sku, price, inventory_qty, products(id, name_en, name_ar, base_price)",
    )
    .in("id", variantIds);

  const variantMap = new Map(
    (variants ?? []).map((v) => [v.id, v]),
  );

  // Build all order items for batch insert
  const orderItemsToInsert = cartItems
    .map((item) => {
      const variant = variantMap.get(item.variantId);
      if (!variant) return null;

      const product = variant.products as any;
      const unitPrice =
        item.dbPrice ?? variant.price ?? product?.base_price ?? item.price;

      return {
        order_id: order.id,
        product_id: product?.id ?? item.productId,
        variant_id: item.variantId,
        product_name_en: product?.name_en ?? item.name_en,
        product_name_ar: product?.name_ar ?? item.name_ar,
        variant_title: item.variantTitle,
        sku: variant.sku ?? item.sku,
        image_url: item.imageUrl,
        unit_price: unitPrice,
        quantity: item.quantity,
        total_price: unitPrice * item.quantity,
      };
    })
    .filter((item): item is NonNullable<typeof item> => item !== null);

  // Single batch insert for all order items
  if (orderItemsToInsert.length > 0) {
    await admin.from("order_items").insert(orderItemsToInsert);
  }

  // Decrement inventory for each variant
  for (const item of cartItems) {
    const variant = variantMap.get(item.variantId);
    if (!variant) continue;

    await admin
      .from("product_variants")
      .update({
        inventory_qty: Math.max(0, variant.inventory_qty - item.quantity),
      })
      .eq("id", item.variantId);
  }

  // Atomic coupon counter increment (fixes race condition)
  if (couponId) {
    await admin.rpc("increment_coupon_usage" as any, { p_coupon_id: couponId });
  }

  console.log(`Order ${order.order_number} created successfully`);
}

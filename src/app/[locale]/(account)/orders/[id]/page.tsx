import Link from "next/link";
import { notFound } from "next/navigation";
import { requireAuth } from "@/lib/supabase/server";
import { getOrderById } from "@/actions/orders";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Package, MapPin, CreditCard } from "lucide-react";

interface OrderDetailPageProps {
  params: Promise<{ locale: string; id: string }>;
}

const statusVariant: Record<string, any> = {
  pending: "warning",
  confirmed: "success",
  processing: "secondary",
  shipped: "secondary",
  delivered: "success",
  cancelled: "destructive",
  refunded: "outline",
};

const statusLabelAr: Record<string, string> = {
  pending: "قيد الانتظار",
  confirmed: "مؤكد",
  processing: "قيد التجهيز",
  shipped: "تم الشحن",
  delivered: "تم التوصيل",
  cancelled: "ملغي",
  refunded: "مسترجع",
};

export default async function OrderDetailPage({
  params,
}: OrderDetailPageProps) {
  const { locale, id } = await params;
  await requireAuth(locale);
  const isArabic = locale === "ar";

  const order = await getOrderById(id, locale).catch(() => null);
  if (!order) notFound();

  const shippingAddress = {
    name: order.shipping_name,
    phone: order.shipping_phone,
    line1: order.shipping_line1,
    line2: order.shipping_line2,
    city: order.shipping_city,
    state: order.shipping_state,
    postalCode: order.shipping_postal,
    country: order.shipping_country,
  };

  return (
    <div className="space-y-6">
      {/* Back link + title */}
      <div className="flex items-center gap-3">
        <Link href={`/${locale}/orders`}>
          <Button variant="outline" size="sm">
            <ArrowLeft className="h-4 w-4 me-1" />
            {isArabic ? "العودة" : "Back"}
          </Button>
        </Link>
        <div>
          <h1 className="text-2xl font-bold">
            {isArabic
              ? `الطلب #${order.order_number}`
              : `Order #${order.order_number}`}
          </h1>
          <p className="text-sm text-muted-foreground">
            {new Date(order.created_at).toLocaleDateString(
              isArabic ? "ar-SA" : "en-US",
              { year: "numeric", month: "long", day: "numeric" },
            )}
          </p>
        </div>
        <Badge
          variant={statusVariant[order.status] ?? "outline"}
          className="ms-auto"
        >
          {isArabic
            ? (statusLabelAr[order.status] ?? order.status)
            : order.status}
        </Badge>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Order Items */}
        <div className="lg:col-span-2 space-y-4">
          <div className="border rounded-lg bg-card overflow-hidden">
            <div className="p-4 border-b flex items-center gap-2">
              <Package className="h-4 w-4 text-muted-foreground" />
              <h2 className="font-semibold">
                {isArabic ? "المنتجات" : "Items"}
              </h2>
            </div>
            <div className="divide-y">
              {(order.order_items ?? []).map((item: any) => (
                <div key={item.id} className="p-4 flex gap-4">
                  {item.image_url && (
                    <img
                      src={item.image_url}
                      alt={
                        isArabic ? item.product_name_ar : item.product_name_en
                      }
                      className="w-16 h-16 object-cover rounded-md border shrink-0"
                    />
                  )}
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-sm">
                      {isArabic ? item.product_name_ar : item.product_name_en}
                    </p>
                    {item.variant_title && (
                      <p className="text-xs text-muted-foreground">
                        {item.variant_title}
                      </p>
                    )}
                    <p className="text-xs text-muted-foreground mt-1">
                      {isArabic ? `SKU: ${item.sku}` : `SKU: ${item.sku}`}
                    </p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="text-sm font-medium">
                      {isArabic
                        ? `${item.unit_price.toFixed(2)} ر.س`
                        : `SAR ${item.unit_price.toFixed(2)}`}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {isArabic
                        ? `الكمية: ${item.quantity}`
                        : `Qty: ${item.quantity}`}
                    </p>
                    <p className="text-sm font-semibold mt-1">
                      {isArabic
                        ? `${item.total_price.toFixed(2)} ر.س`
                        : `SAR ${item.total_price.toFixed(2)}`}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Tracking info */}
          {order.tracking_number && (
            <div className="border rounded-lg bg-card p-4">
              <h2 className="font-semibold mb-2">
                {isArabic ? "تتبع الشحنة" : "Tracking"}
              </h2>
              <p className="text-sm">
                {isArabic ? "رقم التتبع: " : "Tracking number: "}
                <span className="font-mono font-medium">
                  {order.tracking_number}
                </span>
              </p>
            </div>
          )}
        </div>

        {/* Sidebar */}
        <div className="space-y-4">
          {/* Order summary */}
          <div className="border rounded-lg bg-card p-4 space-y-3">
            <div className="flex items-center gap-2 mb-2">
              <CreditCard className="h-4 w-4 text-muted-foreground" />
              <h2 className="font-semibold">
                {isArabic ? "ملخص الطلب" : "Order Summary"}
              </h2>
            </div>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">
                  {isArabic ? "المجموع الفرعي" : "Subtotal"}
                </span>
                <span>
                  {isArabic
                    ? `${order.subtotal.toFixed(2)} ر.س`
                    : `SAR ${order.subtotal.toFixed(2)}`}
                </span>
              </div>
              {order.discount_amount > 0 && (
                <div className="flex justify-between text-green-600">
                  <span>{isArabic ? "خصم" : "Discount"}</span>
                  <span>
                    -
                    {isArabic
                      ? `${order.discount_amount.toFixed(2)} ر.س`
                      : `SAR ${order.discount_amount.toFixed(2)}`}
                  </span>
                </div>
              )}
              <div className="flex justify-between">
                <span className="text-muted-foreground">
                  {isArabic ? "الشحن" : "Shipping"}
                </span>
                <span>
                  {order.shipping_amount === 0
                    ? isArabic
                      ? "مجاني"
                      : "Free"
                    : isArabic
                      ? `${order.shipping_amount.toFixed(2)} ر.س`
                      : `SAR ${order.shipping_amount.toFixed(2)}`}
                </span>
              </div>
              {order.tax_amount > 0 && (
                <div className="flex justify-between">
                  <span className="text-muted-foreground">
                    {isArabic ? "الضريبة" : "Tax"}
                  </span>
                  <span>
                    {isArabic
                      ? `${order.tax_amount.toFixed(2)} ر.س`
                      : `SAR ${order.tax_amount.toFixed(2)}`}
                  </span>
                </div>
              )}
              <div className="flex justify-between font-bold pt-2 border-t">
                <span>{isArabic ? "الإجمالي" : "Total"}</span>
                <span>
                  {isArabic
                    ? `${order.total_amount.toFixed(2)} ر.س`
                    : `SAR ${order.total_amount.toFixed(2)}`}
                </span>
              </div>
            </div>
            {order.coupon_code && (
              <p className="text-xs text-muted-foreground">
                {isArabic
                  ? `كوبون مستخدم: ${order.coupon_code}`
                  : `Coupon applied: ${order.coupon_code}`}
              </p>
            )}
          </div>

          {/* Shipping address */}
          <div className="border rounded-lg bg-card p-4">
            <div className="flex items-center gap-2 mb-3">
              <MapPin className="h-4 w-4 text-muted-foreground" />
              <h2 className="font-semibold">
                {isArabic ? "عنوان الشحن" : "Shipping Address"}
              </h2>
            </div>
            <div className="text-sm space-y-0.5">
              <p className="font-medium">{shippingAddress.name}</p>
              {shippingAddress.phone && (
                <p className="text-muted-foreground">{shippingAddress.phone}</p>
              )}
              <p>{shippingAddress.line1}</p>
              {shippingAddress.line2 && <p>{shippingAddress.line2}</p>}
              <p>
                {[
                  shippingAddress.city,
                  shippingAddress.state,
                  shippingAddress.postalCode,
                ]
                  .filter(Boolean)
                  .join(", ")}
              </p>
              <p>{shippingAddress.country}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

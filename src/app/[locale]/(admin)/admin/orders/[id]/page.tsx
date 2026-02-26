import Link from "next/link";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/supabase/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Package, MapPin, CreditCard, Clock } from "lucide-react";
import { OrderStatusUpdater } from "@/components/admin/OrderStatusUpdater";

interface AdminOrderDetailPageProps {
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

export default async function AdminOrderDetailPage({
  params,
}: AdminOrderDetailPageProps) {
  const { locale, id } = await params;
  await requireAdmin(locale);
  const isArabic = locale === "ar";
  const supabase = await createSupabaseServerClient();

  const { data: order } = await supabase
    .from("orders")
    .select(
      `
      *,
      order_items(*),
      order_status_history(*, profiles(full_name)),
      profiles(full_name, email)
    `,
    )
    .eq("id", id)
    .single();

  if (!order) notFound();

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <Link href={`/${locale}/admin/orders`}>
          <Button variant="outline" size="sm">
            <ArrowLeft className="h-4 w-4 me-1" />
            {isArabic ? "العودة" : "Back"}
          </Button>
        </Link>
        <div>
          <h1 className="text-2xl font-bold">#{order.order_number}</h1>
          <p className="text-sm text-muted-foreground">
            {order.profiles?.full_name} · {order.profiles?.email}
          </p>
        </div>
        <Badge
          variant={statusVariant[order.status] ?? "outline"}
          className="ms-auto"
        >
          {order.status}
        </Badge>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Left: items + history */}
        <div className="xl:col-span-2 space-y-4">
          {/* Items */}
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
                      alt=""
                      className="w-14 h-14 object-cover rounded border shrink-0"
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
                    <p className="text-xs text-muted-foreground font-mono">
                      {item.sku}
                    </p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="text-sm font-medium">
                      {isArabic
                        ? `${item.unit_price.toFixed(2)} ر.س`
                        : `SAR ${item.unit_price.toFixed(2)}`}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      × {item.quantity}
                    </p>
                    <p className="text-sm font-bold">
                      {isArabic
                        ? `${item.total_price.toFixed(2)} ر.س`
                        : `SAR ${item.total_price.toFixed(2)}`}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Status history */}
          {order.order_status_history &&
            order.order_status_history.length > 0 && (
              <div className="border rounded-lg bg-card overflow-hidden">
                <div className="p-4 border-b flex items-center gap-2">
                  <Clock className="h-4 w-4 text-muted-foreground" />
                  <h2 className="font-semibold">
                    {isArabic ? "سجل الحالة" : "Status History"}
                  </h2>
                </div>
                <div className="divide-y">
                  {order.order_status_history.map((h: any) => (
                    <div
                      key={h.id}
                      className="px-4 py-3 flex items-center gap-3"
                    >
                      <Badge
                        variant={statusVariant[h.status] ?? "outline"}
                        className="text-xs"
                      >
                        {h.status}
                      </Badge>
                      <span className="text-xs text-muted-foreground">
                        {new Date(h.created_at).toLocaleDateString(
                          isArabic ? "ar-SA" : "en-US",
                          {
                            year: "numeric",
                            month: "short",
                            day: "numeric",
                            hour: "2-digit",
                            minute: "2-digit",
                          },
                        )}
                      </span>
                      {h.profiles && (
                        <span className="text-xs text-muted-foreground ms-auto">
                          {isArabic
                            ? `بواسطة: ${h.profiles.full_name}`
                            : `by ${h.profiles.full_name}`}
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}
        </div>

        {/* Right sidebar */}
        <div className="space-y-4">
          {/* Status updater */}
          <div className="border rounded-lg bg-card p-4">
            <h2 className="font-semibold mb-4">
              {isArabic ? "تحديث الحالة" : "Update Status"}
            </h2>
            <OrderStatusUpdater
              orderId={order.id}
              currentStatus={order.status}
              locale={locale}
            />
          </div>

          {/* Order summary */}
          <div className="border rounded-lg bg-card p-4 space-y-3">
            <div className="flex items-center gap-2">
              <CreditCard className="h-4 w-4 text-muted-foreground" />
              <h2 className="font-semibold">{isArabic ? "ملخص" : "Summary"}</h2>
            </div>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">
                  {isArabic ? "المجموع الفرعي" : "Subtotal"}
                </span>
                <span>SAR {order.subtotal.toFixed(2)}</span>
              </div>
              {order.discount_amount > 0 && (
                <div className="flex justify-between text-green-600">
                  <span>{isArabic ? "خصم" : "Discount"}</span>
                  <span>-SAR {order.discount_amount.toFixed(2)}</span>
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
                    : `SAR ${order.shipping_amount.toFixed(2)}`}
                </span>
              </div>
              <div className="flex justify-between font-bold pt-2 border-t">
                <span>{isArabic ? "الإجمالي" : "Total"}</span>
                <span>SAR {order.total_amount.toFixed(2)}</span>
              </div>
            </div>
            <div className="pt-2 space-y-1 text-xs text-muted-foreground">
              <p>
                {isArabic ? "حالة الدفع:" : "Payment:"}{" "}
                <span className="font-medium text-foreground">
                  {order.payment_status}
                </span>
              </p>
              {order.stripe_payment_intent_id && (
                <p className="font-mono truncate">
                  {order.stripe_payment_intent_id}
                </p>
              )}
            </div>
          </div>

          {/* Shipping address */}
          <div className="border rounded-lg bg-card p-4">
            <div className="flex items-center gap-2 mb-3">
              <MapPin className="h-4 w-4 text-muted-foreground" />
              <h2 className="font-semibold">
                {isArabic ? "عنوان الشحن" : "Shipping"}
              </h2>
            </div>
            <div className="text-sm space-y-0.5">
              <p className="font-medium">{order.shipping_name}</p>
              {order.shipping_phone && (
                <p className="text-muted-foreground">{order.shipping_phone}</p>
              )}
              <p>{order.shipping_line1}</p>
              {order.shipping_line2 && <p>{order.shipping_line2}</p>}
              <p>
                {[
                  order.shipping_city,
                  order.shipping_state,
                  order.shipping_postal,
                ]
                  .filter(Boolean)
                  .join(", ")}
              </p>
              <p>{order.shipping_country}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

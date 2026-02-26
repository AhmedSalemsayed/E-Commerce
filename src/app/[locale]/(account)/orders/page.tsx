import Link from "next/link";
import { requireAuth } from "@/lib/supabase/server";
import { getOrders } from "@/actions/orders";
import { Badge } from "@/components/ui/badge";

interface OrdersPageProps {
  params: Promise<{ locale: string }>;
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

export default async function OrdersPage({ params }: OrdersPageProps) {
  const { locale } = await params;
  await requireAuth(locale);
  const isArabic = locale === "ar";

  const orders = await getOrders(locale).catch(() => []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">
          {isArabic ? "طلباتي" : "My Orders"}
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          {isArabic
            ? `${orders.length} طلب إجمالي`
            : `${orders.length} total order${orders.length !== 1 ? "s" : ""}`}
        </p>
      </div>

      {orders.length === 0 ? (
        <div className="text-center py-16 border rounded-lg bg-card">
          <p className="text-muted-foreground mb-4">
            {isArabic
              ? "لا توجد طلبات بعد."
              : "You haven't placed any orders yet."}
          </p>
          <Link
            href={`/${locale}/products`}
            className="text-primary hover:underline text-sm font-medium"
          >
            {isArabic ? "ابدأ التسوق" : "Start Shopping"}
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order: any) => (
            <Link
              key={order.id}
              href={`/${locale}/orders/${order.id}`}
              className="block border rounded-lg p-5 bg-card hover:border-primary transition-colors"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="space-y-1">
                  <p className="font-semibold">
                    {isArabic
                      ? `الطلب #${order.order_number}`
                      : `Order #${order.order_number}`}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    {new Date(order.created_at).toLocaleDateString(
                      isArabic ? "ar-SA" : "en-US",
                      { year: "numeric", month: "long", day: "numeric" },
                    )}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    {isArabic
                      ? `${order.order_items?.length ?? 0} منتج`
                      : `${order.order_items?.length ?? 0} item${(order.order_items?.length ?? 0) !== 1 ? "s" : ""}`}
                  </p>
                </div>
                <div className="flex items-center gap-4">
                  <Badge variant={statusVariant[order.status] ?? "outline"}>
                    {isArabic
                      ? (statusLabelAr[order.status as string] ?? order.status)
                      : order.status}
                  </Badge>
                  <span className="font-bold">
                    {isArabic
                      ? `${order.total_amount.toFixed(2)} ر.س`
                      : `SAR ${order.total_amount.toFixed(2)}`}
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

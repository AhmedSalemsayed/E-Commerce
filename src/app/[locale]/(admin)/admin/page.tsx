import Link from "next/link";
import dynamic from "next/dynamic";
import { requireAdmin } from "@/lib/supabase/server";
import { getDashboardStats } from "@/actions/admin/dashboard";
import { Badge } from "@/components/ui/badge";
import {
  DollarSign,
  ShoppingCart,
  Users,
  TrendingUp,
  AlertTriangle,
} from "lucide-react";

const SalesChart = dynamic(
  () => import("@/components/admin/SalesChart").then((mod) => mod.SalesChart),
  { ssr: false },
);

interface AdminPageProps {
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

export default async function AdminDashboardPage({ params }: AdminPageProps) {
  const { locale } = await params;
  await requireAdmin(locale);
  const isArabic = locale === "ar";

  const stats = await getDashboardStats(locale);

  const statCards = [
    {
      icon: DollarSign,
      label: isArabic ? "إيرادات اليوم" : "Today's Revenue",
      value: isArabic
        ? `${stats.todayRevenue.toFixed(2)} ر.س`
        : `SAR ${stats.todayRevenue.toFixed(2)}`,
    },
    {
      icon: ShoppingCart,
      label: isArabic ? "طلبات (30 يوم)" : "Orders (30d)",
      value: stats.monthlyOrderCount,
    },
    {
      icon: Users,
      label: isArabic ? "إجمالي العملاء" : "Total Customers",
      value: stats.totalCustomers,
    },
    {
      icon: TrendingUp,
      label: isArabic ? "متوسط قيمة الطلب" : "Avg Order Value",
      value: isArabic
        ? `${stats.avgOrderValue.toFixed(2)} ر.س`
        : `SAR ${stats.avgOrderValue.toFixed(2)}`,
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">
          {isArabic ? "لوحة التحكم" : "Dashboard"}
        </h1>
      </div>

      {/* Stats cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {statCards.map(({ icon: Icon, label, value }) => (
          <div
            key={label}
            className="border rounded-lg p-4 bg-card flex items-center gap-4"
          >
            <div className="rounded-full bg-primary/10 p-3 shrink-0">
              <Icon className="h-5 w-5 text-primary" />
            </div>
            <div>
              <p className="text-2xl font-bold">{value}</p>
              <p className="text-sm text-muted-foreground">{label}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Sales chart */}
      {stats.salesData.length > 0 && (
        <div className="border rounded-lg bg-card p-4">
          <h2 className="font-semibold mb-4">
            {isArabic ? "الإيرادات (30 يوم الماضية)" : "Revenue (Last 30 Days)"}
          </h2>
          <SalesChart data={stats.salesData} isArabic={isArabic} />
        </div>
      )}

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        {/* Recent orders */}
        <div className="border rounded-lg bg-card overflow-hidden">
          <div className="p-4 border-b flex items-center justify-between">
            <h2 className="font-semibold">
              {isArabic ? "آخر الطلبات" : "Recent Orders"}
            </h2>
            <Link
              href={`/${locale}/admin/orders`}
              className="text-sm text-primary hover:underline"
            >
              {isArabic ? "عرض الكل" : "View all"}
            </Link>
          </div>
          <div className="divide-y">
            {stats.recentOrders.length === 0 ? (
              <p className="text-sm text-muted-foreground p-4">
                {isArabic ? "لا توجد طلبات بعد." : "No orders yet."}
              </p>
            ) : (
              stats.recentOrders.map((order: any) => (
                <Link
                  key={order.id}
                  href={`/${locale}/admin/orders/${order.id}`}
                  className="flex items-center justify-between px-4 py-3 hover:bg-muted/50 transition-colors"
                >
                  <div>
                    <p className="text-sm font-medium">#{order.order_number}</p>
                    <p className="text-xs text-muted-foreground">
                      {order.profiles?.full_name ??
                        order.profiles?.email ??
                        "—"}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <Badge
                      variant={statusVariant[order.status] ?? "outline"}
                      className="text-xs"
                    >
                      {order.status}
                    </Badge>
                    <span className="text-sm font-medium">
                      {isArabic
                        ? `${order.total_amount.toFixed(2)} ر.س`
                        : `SAR ${order.total_amount.toFixed(2)}`}
                    </span>
                  </div>
                </Link>
              ))
            )}
          </div>
        </div>

        {/* Low stock */}
        <div className="border rounded-lg bg-card overflow-hidden">
          <div className="p-4 border-b flex items-center gap-2">
            <AlertTriangle className="h-4 w-4 text-amber-500" />
            <h2 className="font-semibold">
              {isArabic ? "مخزون منخفض" : "Low Stock"}
            </h2>
          </div>
          <div className="divide-y">
            {stats.lowStockVariants.length === 0 ? (
              <p className="text-sm text-muted-foreground p-4">
                {isArabic
                  ? "لا توجد منتجات بمخزون منخفض."
                  : "No low stock items."}
              </p>
            ) : (
              stats.lowStockVariants.map((variant: any) => (
                <Link
                  key={variant.id}
                  href={`/${locale}/admin/products/${variant.products?.id}`}
                  className="flex items-center justify-between px-4 py-3 hover:bg-muted/50 transition-colors"
                >
                  <div>
                    <p className="text-sm font-medium">
                      {isArabic
                        ? variant.products?.name_ar
                        : variant.products?.name_en}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {variant.title} · {variant.sku}
                    </p>
                  </div>
                  <Badge
                    variant={
                      variant.inventory_qty === 0 ? "destructive" : "warning"
                    }
                    className="text-xs"
                  >
                    {variant.inventory_qty === 0
                      ? isArabic
                        ? "نفذ المخزون"
                        : "Out of stock"
                      : isArabic
                        ? `${variant.inventory_qty} متبقي`
                        : `${variant.inventory_qty} left`}
                  </Badge>
                </Link>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

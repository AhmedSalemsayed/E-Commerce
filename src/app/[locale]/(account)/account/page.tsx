import Link from "next/link";
import { createSupabaseServerClient, requireAuth } from "@/lib/supabase/server";
import { getOrders } from "@/actions/orders";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ShoppingBag, MapPin, Heart, ArrowRight } from "lucide-react";

interface AccountPageProps {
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

export default async function AccountPage({ params }: AccountPageProps) {
  const { locale } = await params;
  const user = await requireAuth(locale);
  const supabase = await createSupabaseServerClient();
  const isArabic = locale === "ar";

  const [{ data: profile }, orders] = await Promise.all([
    supabase.from("profiles").select("full_name").eq("id", user.id).single(),
    getOrders(locale).catch(() => []),
  ]);

  const recentOrders = orders.slice(0, 3);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">
          {isArabic
            ? `مرحباً بعودتك، ${profile?.full_name || "مستخدم"}!`
            : `Welcome back, ${profile?.full_name || "User"}!`}
        </h1>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {[
          {
            icon: ShoppingBag,
            label: isArabic ? "الطلبات" : "Orders",
            value: orders.length,
            href: `/${locale}/orders`,
          },
        ].map(({ icon: Icon, label, value, href }) => (
          <Link
            key={href}
            href={href}
            className="border rounded-lg p-4 bg-card hover:border-primary transition-colors flex items-center gap-4"
          >
            <div className="rounded-full bg-primary/10 p-3">
              <Icon className="h-5 w-5 text-primary" />
            </div>
            <div>
              <p className="text-2xl font-bold">{value}</p>
              <p className="text-sm text-muted-foreground">{label}</p>
            </div>
            <ArrowRight className="h-4 w-4 text-muted-foreground ms-auto" />
          </Link>
        ))}
      </div>

      {/* Recent Orders */}
      {recentOrders.length > 0 && (
        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold">
              {isArabic ? "الطلبات الأخيرة" : "Recent Orders"}
            </h2>
            <Link
              href={`/${locale}/orders`}
              className="text-sm text-primary hover:underline"
            >
              {isArabic ? "عرض الكل" : "View All"}
            </Link>
          </div>
          <div className="space-y-3">
            {recentOrders.map((order: any) => (
              <Link
                key={order.id}
                href={`/${locale}/orders/${order.id}`}
                className="block border rounded-lg p-4 bg-card hover:border-primary transition-colors"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium text-sm">
                      {isArabic
                        ? `الطلب #${order.order_number}`
                        : `Order #${order.order_number}`}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {new Date(order.created_at).toLocaleDateString(
                        isArabic ? "ar-SA" : "en-US",
                      )}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <Badge variant={statusVariant[order.status] ?? "outline"}>
                      {isArabic
                        ? ({
                            pending: "قيد الانتظار",
                            confirmed: "مؤكد",
                            processing: "قيد التجهيز",
                            shipped: "تم الشحن",
                            delivered: "تم التوصيل",
                            cancelled: "ملغي",
                            refunded: "مسترجع",
                          }[order.status as string] ?? order.status)
                        : order.status}
                    </Badge>
                    <span className="font-bold text-sm">
                      {isArabic
                        ? `${order.total_amount.toFixed(2)} ر.س`
                        : `SAR ${order.total_amount.toFixed(2)}`}
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

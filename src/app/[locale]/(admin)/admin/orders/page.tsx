import Link from "next/link";
import { getAdminOrders } from "@/actions/admin/dashboard";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Pagination } from "@/components/ui/pagination";
import { statusVariant, ORDER_STATUSES, type OrderStatus } from "@/lib/constants/order";
import { formatPrice } from "@/lib/utils/currency";

interface AdminOrdersPageProps {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ status?: string; page?: string }>;
}

export default async function AdminOrdersPage({
  params,
  searchParams,
}: AdminOrdersPageProps) {
  const { locale } = await params;
  const { status, page: pageStr } = await searchParams;
  const isArabic = locale === "ar";
  const page = parseInt(pageStr ?? "1", 10);
  const limit = 20;

  const validStatus = ORDER_STATUSES.includes(status as OrderStatus) ? (status as OrderStatus) : undefined;

  const result = await getAdminOrders(locale, {
    status: validStatus,
    page,
    limit,
  });
  const orders = result.success && result.data ? result.data.orders : [];
  const total = result.success && result.data ? result.data.total : 0;
  const totalPages = Math.ceil(total / limit);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">
          {isArabic ? "الطلبات" : "Orders"}
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          {isArabic
            ? `${total} طلب`
            : `${total} order${total !== 1 ? "s" : ""}`}
        </p>
      </div>

      {/* Status filter */}
      <div className="flex flex-wrap gap-2">
        <Link href={`?${new URLSearchParams({ page: "1" })}`}>
          <Badge
            variant={!status ? "default" : "outline"}
            className="cursor-pointer"
          >
            {isArabic ? "الكل" : "All"}
          </Badge>
        </Link>
        {ORDER_STATUSES.map((s) => (
          <Link
            key={s}
            href={`?${new URLSearchParams({ status: s, page: "1" })}`}
          >
            <Badge
              variant={status === s ? "default" : "outline"}
              className="cursor-pointer capitalize"
            >
              {s}
            </Badge>
          </Link>
        ))}
      </div>

      {/* Table */}
      <div className="border rounded-lg overflow-hidden bg-card">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b bg-muted/50">
                <th className="text-start px-4 py-3 font-medium">
                  {isArabic ? "رقم الطلب" : "Order #"}
                </th>
                <th className="text-start px-4 py-3 font-medium">
                  {isArabic ? "العميل" : "Customer"}
                </th>
                <th className="text-start px-4 py-3 font-medium">
                  {isArabic ? "الحالة" : "Status"}
                </th>
                <th className="text-start px-4 py-3 font-medium">
                  {isArabic ? "المبلغ" : "Amount"}
                </th>
                <th className="text-start px-4 py-3 font-medium">
                  {isArabic ? "التاريخ" : "Date"}
                </th>
                <th className="text-start px-4 py-3 font-medium">
                  {isArabic ? "إجراءات" : "Actions"}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {orders.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className="text-center py-8 text-muted-foreground"
                  >
                    {isArabic ? "لا توجد طلبات." : "No orders found."}
                  </td>
                </tr>
              ) : (
                orders.map((order: any) => (
                  <tr
                    key={order.id}
                    className="hover:bg-muted/30 transition-colors"
                  >
                    <td className="px-4 py-3 font-medium">
                      #{order.order_number}
                    </td>
                    <td className="px-4 py-3">
                      <p>{order.profiles?.full_name ?? "—"}</p>
                      <p className="text-xs text-muted-foreground">
                        {order.profiles?.email}
                      </p>
                    </td>
                    <td className="px-4 py-3">
                      <Badge variant={statusVariant[order.status] ?? "outline"}>
                        {order.status}
                      </Badge>
                    </td>
                    <td className="px-4 py-3 font-medium">
                      {formatPrice(order.total_amount, locale)}
                    </td>
                    <td className="px-4 py-3 text-muted-foreground text-xs">
                      {new Date(order.created_at).toLocaleDateString(
                        isArabic ? "ar-SA" : "en-US",
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <Link href={`/${locale}/admin/orders/${order.id}`}>
                        <Button variant="outline" size="sm">
                          {isArabic ? "عرض" : "View"}
                        </Button>
                      </Link>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Pagination */}
      <Pagination
        currentPage={page}
        totalPages={totalPages}
        buildHref={(p) => `?${new URLSearchParams({ ...(validStatus ? { status: validStatus } : {}), page: String(p) })}`}
      />
    </div>
  );
}

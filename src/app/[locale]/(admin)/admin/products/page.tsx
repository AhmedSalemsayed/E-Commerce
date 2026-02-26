import Link from "next/link";
import { requireAdmin } from "@/lib/supabase/server";
import { getAdminProducts, getAdminCategories } from "@/actions/admin/products";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Plus, Pencil } from "lucide-react";

interface AdminProductsPageProps {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{
    q?: string;
    category?: string;
    active?: string;
    page?: string;
  }>;
}

export default async function AdminProductsPage({
  params,
  searchParams,
}: AdminProductsPageProps) {
  const { locale } = await params;
  const { q, category, active, page: pageStr } = await searchParams;
  await requireAdmin(locale);
  const isArabic = locale === "ar";
  const page = parseInt(pageStr ?? "1", 10);
  const limit = 20;

  const [{ products, total }, categories] = await Promise.all([
    getAdminProducts(locale, {
      search: q,
      categoryId: category,
      isActive:
        active === "true" ? true : active === "false" ? false : undefined,
      page,
      limit,
    }),
    getAdminCategories(locale),
  ]);

  const totalPages = Math.ceil(total / limit);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">
            {isArabic ? "المنتجات" : "Products"}
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            {isArabic
              ? `${total} منتج`
              : `${total} product${total !== 1 ? "s" : ""}`}
          </p>
        </div>
        <Link href={`/${locale}/admin/products/new`}>
          <Button size="sm">
            <Plus className="h-4 w-4 me-1" />
            {isArabic ? "منتج جديد" : "New Product"}
          </Button>
        </Link>
      </div>

      {/* Filters */}
      <form method="GET" className="flex flex-wrap gap-3">
        <input
          name="q"
          defaultValue={q}
          placeholder={isArabic ? "بحث..." : "Search..."}
          className="border rounded-md px-3 py-1.5 text-sm bg-background focus:outline-none focus:ring-1 focus:ring-primary"
        />
        <select
          name="category"
          defaultValue={category ?? ""}
          className="border rounded-md px-3 py-1.5 text-sm bg-background focus:outline-none focus:ring-1 focus:ring-primary"
        >
          <option value="">{isArabic ? "كل الفئات" : "All Categories"}</option>
          {categories.map((c: any) => (
            <option key={c.id} value={c.id}>
              {isArabic ? c.name_ar : c.name_en}
            </option>
          ))}
        </select>
        <select
          name="active"
          defaultValue={active ?? ""}
          className="border rounded-md px-3 py-1.5 text-sm bg-background focus:outline-none focus:ring-1 focus:ring-primary"
        >
          <option value="">{isArabic ? "كل الحالات" : "All Status"}</option>
          <option value="true">{isArabic ? "نشط" : "Active"}</option>
          <option value="false">{isArabic ? "غير نشط" : "Inactive"}</option>
        </select>
        <Button type="submit" variant="outline" size="sm">
          {isArabic ? "بحث" : "Search"}
        </Button>
      </form>

      {/* Table */}
      <div className="border rounded-lg overflow-hidden bg-card">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b bg-muted/50">
                <th className="text-start px-4 py-3 font-medium">
                  {isArabic ? "المنتج" : "Product"}
                </th>
                <th className="text-start px-4 py-3 font-medium">
                  {isArabic ? "الفئة" : "Category"}
                </th>
                <th className="text-start px-4 py-3 font-medium">
                  {isArabic ? "السعر" : "Price"}
                </th>
                <th className="text-start px-4 py-3 font-medium">
                  {isArabic ? "الحالة" : "Status"}
                </th>
                <th className="text-start px-4 py-3 font-medium">
                  {isArabic ? "إجراءات" : "Actions"}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {products.length === 0 ? (
                <tr>
                  <td
                    colSpan={5}
                    className="text-center py-8 text-muted-foreground"
                  >
                    {isArabic ? "لا توجد منتجات." : "No products found."}
                  </td>
                </tr>
              ) : (
                products.map((product: any) => {
                  const primaryImage =
                    product.product_images?.find((i: any) => i.is_primary) ??
                    product.product_images?.[0];
                  return (
                    <tr
                      key={product.id}
                      className="hover:bg-muted/30 transition-colors"
                    >
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          {primaryImage ? (
                            <img
                              src={primaryImage.url}
                              alt=""
                              className="w-10 h-10 object-cover rounded border"
                            />
                          ) : (
                            <div className="w-10 h-10 rounded border bg-muted" />
                          )}
                          <div>
                            <p className="font-medium">
                              {isArabic ? product.name_ar : product.name_en}
                            </p>
                            {product.sku && (
                              <p className="text-xs text-muted-foreground font-mono">
                                {product.sku}
                              </p>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-muted-foreground">
                        {product.categories
                          ? isArabic
                            ? product.categories.name_ar
                            : product.categories.name_en
                          : "—"}
                      </td>
                      <td className="px-4 py-3 font-medium">
                        {isArabic
                          ? `${product.base_price.toFixed(2)} ر.س`
                          : `SAR ${product.base_price.toFixed(2)}`}
                      </td>
                      <td className="px-4 py-3">
                        <Badge
                          variant={product.is_active ? "success" : "outline"}
                        >
                          {product.is_active
                            ? isArabic
                              ? "نشط"
                              : "Active"
                            : isArabic
                              ? "غير نشط"
                              : "Inactive"}
                        </Badge>
                        {product.is_featured && (
                          <Badge variant="secondary" className="ms-1 text-xs">
                            {isArabic ? "مميز" : "Featured"}
                          </Badge>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        <Link href={`/${locale}/admin/products/${product.id}`}>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8"
                          >
                            <Pencil className="h-4 w-4" />
                          </Button>
                        </Link>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-2">
          {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
            <Link
              key={p}
              href={`?${new URLSearchParams({ ...(q ? { q } : {}), ...(category ? { category } : {}), ...(active ? { active } : {}), page: String(p) })}`}
            >
              <Button
                variant={p === page ? "default" : "outline"}
                size="sm"
                className="w-9 h-9"
              >
                {p}
              </Button>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/supabase/server";
import {
  getAdminProductById,
  getAdminCategories,
} from "@/actions/admin/products";
import { ProductForm } from "@/components/admin/ProductForm";

interface EditProductPageProps {
  params: Promise<{ locale: string; id: string }>;
}

export default async function EditProductPage({
  params,
}: EditProductPageProps) {
  const { locale, id } = await params;
  await requireAdmin(locale);
  const isArabic = locale === "ar";

  const [product, categories] = await Promise.all([
    getAdminProductById(id, locale),
    getAdminCategories(locale),
  ]);

  if (!product) notFound();

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h1 className="text-2xl font-bold">
          {isArabic ? "تعديل المنتج" : "Edit Product"}
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          {isArabic ? product.name_ar : product.name_en}
        </p>
      </div>
      <div className="border rounded-lg bg-card p-6">
        <ProductForm
          locale={locale}
          categories={categories as any}
          initialData={product as any}
        />
      </div>
    </div>
  );
}

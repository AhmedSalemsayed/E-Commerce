import { requireAdmin } from "@/lib/supabase/server";
import { getAdminCategories } from "@/actions/admin/products";
import { ProductForm } from "@/components/admin/ProductForm";

interface NewProductPageProps {
  params: Promise<{ locale: string }>;
}

export default async function NewProductPage({ params }: NewProductPageProps) {
  const { locale } = await params;
  await requireAdmin(locale);
  const isArabic = locale === "ar";

  const categories = await getAdminCategories(locale);

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h1 className="text-2xl font-bold">
          {isArabic ? "منتج جديد" : "New Product"}
        </h1>
      </div>
      <div className="border rounded-lg bg-card p-6">
        <ProductForm locale={locale} categories={categories as any} />
      </div>
    </div>
  );
}

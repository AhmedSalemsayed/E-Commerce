import { requireAdmin } from "@/lib/supabase/server";
import { getAdminCategories } from "@/actions/admin/products";
import { CategoriesClient } from "@/components/admin/CategoriesClient";

interface AdminCategoriesPageProps {
  params: Promise<{ locale: string }>;
}

export default async function AdminCategoriesPage({
  params,
}: AdminCategoriesPageProps) {
  const { locale } = await params;
  await requireAdmin(locale);

  const categories = await getAdminCategories(locale).catch(() => []);

  return (
    <CategoriesClient locale={locale} initialCategories={categories as any} />
  );
}

import { requireAdmin } from "@/lib/supabase/server";
import { getAdminUsers } from "@/actions/admin/dashboard";
import { UsersClient } from "@/components/admin/UsersClient";

interface AdminUsersPageProps {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ page?: string }>;
}

export default async function AdminUsersPage({
  params,
  searchParams,
}: AdminUsersPageProps) {
  const { locale } = await params;
  const { page: pageStr } = await searchParams;
  await requireAdmin(locale);
  const page = parseInt(pageStr ?? "1", 10);

  const { users, total } = await getAdminUsers(locale, { page }).catch(() => ({
    users: [],
    total: 0,
  }));

  return <UsersClient locale={locale} users={users as any} total={total} />;
}

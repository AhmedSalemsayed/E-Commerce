import { requireAdmin } from "@/lib/supabase/server";
import { getSiteSettings } from "@/actions/admin/dashboard";
import { SettingsClient } from "@/components/admin/SettingsClient";

interface AdminSettingsPageProps {
  params: Promise<{ locale: string }>;
}

export default async function AdminSettingsPage({
  params,
}: AdminSettingsPageProps) {
  const { locale } = await params;
  await requireAdmin(locale);

  const settings = await getSiteSettings(locale).catch(() => ({}));

  return <SettingsClient locale={locale} initialSettings={settings} />;
}

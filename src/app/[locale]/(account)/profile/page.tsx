import { createSupabaseServerClient, requireAuth } from "@/lib/supabase/server";
import { ProfileForm } from "@/components/account/ProfileForm";

interface ProfilePageProps {
  params: Promise<{ locale: string }>;
}

export default async function ProfilePage({ params }: ProfilePageProps) {
  const { locale } = await params;
  const user = await requireAuth(locale);
  const supabase = await createSupabaseServerClient();
  const isArabic = locale === "ar";

  const { data: profile } = await supabase
    .from("profiles")
    .select("full_name, email, phone")
    .eq("id", user.id)
    .single();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">
          {isArabic ? "الملف الشخصي" : "Profile"}
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          {isArabic ? "إدارة معلومات حسابك" : "Manage your account information"}
        </p>
      </div>

      <div className="border rounded-lg bg-card p-6">
        <div className="mb-6">
          <p className="text-sm text-muted-foreground">
            {isArabic ? "البريد الإلكتروني" : "Email"}
          </p>
          <p className="font-medium mt-1">{profile?.email ?? user.email}</p>
        </div>
        <ProfileForm
          locale={locale}
          initialValues={{
            full_name: profile?.full_name ?? "",
            phone: profile?.phone,
          }}
        />
      </div>
    </div>
  );
}

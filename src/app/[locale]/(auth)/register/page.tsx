import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { RegisterForm } from "@/components/auth/RegisterForm";

export async function generateMetadata(): Promise<Metadata> {
  return { title: "Create Account" };
}

interface RegisterPageProps {
  params: Promise<{ locale: string }>;
}

export default async function RegisterPage({ params }: RegisterPageProps) {
  const { locale } = await params;
  const t = await getTranslations("auth");

  return (
    <main className="min-h-screen flex items-center justify-center bg-muted/30 px-4 py-12">
      <RegisterForm
        locale={locale}
        translations={{
          title: t("register"),
          subtitle: "Create your account to start shopping.",
          name: t("full_name"),
          email: t("email"),
          password: t("password"),
          confirmPassword: t("confirm_password"),
          submit: t("sign_up"),
          hasAccount: t("has_account"),
          login: t("sign_in"),
          terms: t("terms_agreement"),
          namePlaceholder: t("name_placeholder"),
          emailPlaceholder: t("email_placeholder"),
          passwordPlaceholder: t("password_placeholder"),
          checkEmail: t("check_email"),
        }}
      />
    </main>
  );
}

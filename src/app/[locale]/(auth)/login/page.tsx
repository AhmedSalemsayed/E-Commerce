import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { LoginForm } from "@/components/auth/LoginForm";

export async function generateMetadata(): Promise<Metadata> {
  return { title: "Sign In" };
}

interface LoginPageProps {
  params: Promise<{ locale: string }>;
}

export default async function LoginPage({ params }: LoginPageProps) {
  const { locale } = await params;
  const t = await getTranslations("auth");

  return (
    <main className="min-h-screen flex items-center justify-center bg-muted/30 px-4 py-12">
      <LoginForm
        locale={locale}
        translations={{
          title: t("login"),
          subtitle: "Welcome back! Sign in to your account.",
          email: t("email"),
          password: t("password"),
          forgot: t("forgot_password"),
          submit: t("sign_in"),
          noAccount: t("no_account"),
          register: t("sign_up"),
          emailPlaceholder: t("email_placeholder"),
          passwordPlaceholder: t("password_placeholder"),
        }}
      />
    </main>
  );
}

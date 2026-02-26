import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { ForgotPasswordForm } from "@/components/auth/ForgotPasswordForm";

export async function generateMetadata(): Promise<Metadata> {
  return { title: "Forgot Password" };
}

interface ForgotPasswordPageProps {
  params: Promise<{ locale: string }>;
}

export default async function ForgotPasswordPage({
  params,
}: ForgotPasswordPageProps) {
  const { locale } = await params;
  const t = await getTranslations("auth");

  return (
    <main className="min-h-screen flex items-center justify-center bg-muted/30 px-4 py-12">
      <ForgotPasswordForm
        locale={locale}
        translations={{
          title: t("forgot_password"),
          subtitle: "Enter your email to receive a reset link.",
          email: t("email"),
          submit: t("send_reset_link"),
          backToLogin: t("back_to_login"),
          checkEmail: t("check_email"),
          emailPlaceholder: t("email_placeholder"),
        }}
      />
    </main>
  );
}

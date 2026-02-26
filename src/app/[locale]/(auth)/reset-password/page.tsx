import Link from "next/link";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { ResetPasswordForm } from "@/components/auth/ResetPasswordForm";

interface ResetPasswordPageProps {
  params: Promise<{ locale: string }>;
}

export default async function ResetPasswordPage({
  params,
}: ResetPasswordPageProps) {
  const { locale } = await params;
  const isArabic = locale === "ar";

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <Card>
          <CardHeader className="text-center">
            <CardTitle className="text-2xl">
              {isArabic ? "إعادة تعيين كلمة المرور" : "Reset Password"}
            </CardTitle>
            <CardDescription>
              {isArabic
                ? "أدخل كلمة مرور جديدة لحسابك"
                : "Enter a new password for your account"}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ResetPasswordForm locale={locale} />
            <p className="text-center text-sm text-muted-foreground mt-4">
              <Link
                href={`/${locale}/login`}
                className="text-primary hover:underline"
              >
                {isArabic ? "العودة إلى تسجيل الدخول" : "Back to Sign In"}
              </Link>
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

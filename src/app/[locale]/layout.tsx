import { NextIntlClientProvider } from "next-intl";
import { getMessages } from "next-intl/server";
import { notFound } from "next/navigation";
import { Toaster } from "sonner";
import { routing } from "@/i18n/routing";
import { localeConfig, type Locale } from "@/i18n/config";

interface LocaleLayoutProps {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}

export default async function LocaleLayout({
  children,
  params,
}: LocaleLayoutProps) {
  const { locale } = await params;

  // Validate locale
  if (!routing.locales.includes(locale as Locale)) {
    notFound();
  }

  const messages = await getMessages();
  const dir = localeConfig[locale as Locale]?.dir ?? "ltr";

  return (
    <NextIntlClientProvider messages={messages}>
      {children}
      <Toaster
        richColors
        position={dir === "rtl" ? "bottom-left" : "bottom-right"}
      />
    </NextIntlClientProvider>
  );
}

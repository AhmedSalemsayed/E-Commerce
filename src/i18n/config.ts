export const locales = ["en", "ar"] as const;
export type Locale = (typeof locales)[number];
export const defaultLocale: Locale = "en";

export const localeConfig = {
  en: { name: "English", dir: "ltr" as const, flag: "🇺🇸" },
  ar: { name: "العربية", dir: "rtl" as const, flag: "🇸🇦" },
} satisfies Record<Locale, { name: string; dir: "ltr" | "rtl"; flag: string }>;

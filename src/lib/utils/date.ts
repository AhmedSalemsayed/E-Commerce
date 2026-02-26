import { format, formatDistanceToNow, parseISO } from "date-fns";
import { ar, enUS } from "date-fns/locale";

const localeMap = {
  en: enUS,
  ar: ar,
};

export function formatDate(
  date: string | Date,
  locale: string = "en",
  formatStr: string = "PPP",
): string {
  const d = typeof date === "string" ? parseISO(date) : date;
  return format(d, formatStr, {
    locale: localeMap[locale as keyof typeof localeMap] ?? enUS,
  });
}

export function formatRelativeTime(
  date: string | Date,
  locale: string = "en",
): string {
  const d = typeof date === "string" ? parseISO(date) : date;
  return formatDistanceToNow(d, {
    addSuffix: true,
    locale: localeMap[locale as keyof typeof localeMap] ?? enUS,
  });
}

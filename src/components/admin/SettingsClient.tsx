"use client";

import { useState, useTransition } from "react";
import { updateSiteSettings } from "@/actions/admin/dashboard";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Save } from "lucide-react";
import { toast } from "sonner";

interface SettingsClientProps {
  locale: string;
  initialSettings: Record<string, any>;
}

export function SettingsClient({
  locale,
  initialSettings,
}: SettingsClientProps) {
  const isArabic = locale === "ar";
  const [settings, setSettings] = useState({
    store_name: initialSettings.store_name ?? "My Store",
    store_name_ar: initialSettings.store_name_ar ?? "متجري",
    store_email: initialSettings.store_email ?? "",
    store_phone: initialSettings.store_phone ?? "",
    store_address: initialSettings.store_address ?? "",
    currency: initialSettings.currency ?? "SAR",
    tax_rate: initialSettings.tax_rate ?? 0,
    free_shipping_threshold: initialSettings.free_shipping_threshold ?? 0,
    standard_shipping_cost: initialSettings.standard_shipping_cost ?? 0,
  });
  const [isPending, startTransition] = useTransition();

  const handleChange = (key: string, value: any) => {
    setSettings((prev) => ({ ...prev, [key]: value }));
  };

  const handleSave = () => {
    startTransition(async () => {
      const result = await updateSiteSettings(settings, locale);
      if (result.success) {
        toast.success(isArabic ? "تم حفظ الإعدادات" : "Settings saved");
      } else {
        toast.error(result.error);
      }
    });
  };

  const sections = [
    {
      title: isArabic ? "معلومات المتجر" : "Store Information",
      fields: [
        {
          key: "store_name",
          label: isArabic ? "اسم المتجر (EN)" : "Store Name (EN)",
          type: "text",
        },
        {
          key: "store_name_ar",
          label: isArabic ? "اسم المتجر (AR)" : "Store Name (AR)",
          type: "text",
          dir: "rtl",
        },
        {
          key: "store_email",
          label: isArabic ? "البريد الإلكتروني" : "Email",
          type: "email",
        },
        {
          key: "store_phone",
          label: isArabic ? "الهاتف" : "Phone",
          type: "tel",
        },
        {
          key: "store_address",
          label: isArabic ? "العنوان" : "Address",
          type: "text",
        },
      ],
    },
    {
      title: isArabic ? "الشحن والضرائب" : "Shipping & Tax",
      fields: [
        {
          key: "currency",
          label: isArabic ? "العملة" : "Currency",
          type: "text",
        },
        {
          key: "tax_rate",
          label: isArabic ? "ضريبة القيمة المضافة (%)" : "VAT Rate (%)",
          type: "number",
        },
        {
          key: "standard_shipping_cost",
          label: isArabic ? "تكلفة الشحن الافتراضية" : "Standard Shipping Cost",
          type: "number",
        },
        {
          key: "free_shipping_threshold",
          label: isArabic ? "حد الشحن المجاني" : "Free Shipping Threshold",
          type: "number",
        },
      ],
    },
  ];

  return (
    <div className="space-y-6 max-w-2xl">
      <div>
        <h1 className="text-2xl font-bold">
          {isArabic ? "إعدادات المتجر" : "Store Settings"}
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          {isArabic
            ? "إدارة إعدادات المتجر الأساسية"
            : "Manage your store configuration"}
        </p>
      </div>

      {sections.map((section, idx) => (
        <div key={idx} className="border rounded-lg bg-card p-6 space-y-4">
          <h2 className="font-semibold">{section.title}</h2>
          <Separator />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {section.fields.map(({ key, label, type, dir }) => (
              <div key={key} className="space-y-1.5">
                <Label>{label}</Label>
                <Input
                  type={type}
                  dir={dir}
                  value={settings[key as keyof typeof settings] ?? ""}
                  onChange={(e) =>
                    handleChange(
                      key,
                      type === "number"
                        ? parseFloat(e.target.value) || 0
                        : e.target.value,
                    )
                  }
                  step={type === "number" ? "0.01" : undefined}
                />
              </div>
            ))}
          </div>
        </div>
      ))}

      <div className="flex justify-end">
        <Button onClick={handleSave} disabled={isPending}>
          <Save className="h-4 w-4 me-1" />
          {isPending
            ? isArabic
              ? "جاري الحفظ..."
              : "Saving..."
            : isArabic
              ? "حفظ الإعدادات"
              : "Save Settings"}
        </Button>
      </div>
    </div>
  );
}

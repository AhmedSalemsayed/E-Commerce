"use client";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export interface AddressFieldValues {
  full_name: string;
  phone: string;
  line1: string;
  line2: string;
  city: string;
  state: string;
  postal_code: string;
  country: string;
}

export interface AddressFormFieldsProps {
  values: Partial<Record<keyof AddressFieldValues, string | null>>;
  onChange: (field: string, value: string) => void;
  locale: string;
  errors?: Partial<Record<keyof AddressFieldValues, string>>;
  /** Prefix for element IDs to avoid collisions when multiple forms exist on the same page. */
  idPrefix?: string;
}

export function AddressFormFields({
  values,
  onChange,
  locale,
  errors,
  idPrefix = "addr",
}: AddressFormFieldsProps) {
  const isArabic = locale === "ar";

  const id = (field: string) => `${idPrefix}-${field}`;
  const errId = (field: string) => `${idPrefix}-${field}-error`;

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
      {/* Full Name */}
      <div className="space-y-2">
        <Label htmlFor={id("full_name")}>
          {isArabic ? "الاسم الكامل" : "Full Name"}{" "}
          <span aria-hidden="true">*</span>
        </Label>
        <Input
          id={id("full_name")}
          value={values.full_name ?? ""}
          onChange={(e) => onChange("full_name", e.target.value)}
          aria-required="true"
          aria-invalid={!!errors?.full_name}
          aria-describedby={
            errors?.full_name ? errId("full_name") : undefined
          }
        />
        {errors?.full_name && (
          <p id={errId("full_name")} className="text-sm text-destructive">
            {errors.full_name}
          </p>
        )}
      </div>

      {/* Phone */}
      <div className="space-y-2">
        <Label htmlFor={id("phone")}>
          {isArabic ? "رقم الهاتف" : "Phone"}
        </Label>
        <Input
          id={id("phone")}
          type="tel"
          value={values.phone ?? ""}
          onChange={(e) => onChange("phone", e.target.value)}
        />
        {errors?.phone && (
          <p id={errId("phone")} className="text-sm text-destructive">
            {errors.phone}
          </p>
        )}
      </div>

      {/* Address Line 1 */}
      <div className="space-y-2 sm:col-span-2">
        <Label htmlFor={id("line1")}>
          {isArabic ? "العنوان" : "Address Line 1"}{" "}
          <span aria-hidden="true">*</span>
        </Label>
        <Input
          id={id("line1")}
          value={values.line1 ?? ""}
          onChange={(e) => onChange("line1", e.target.value)}
          aria-required="true"
          aria-invalid={!!errors?.line1}
          aria-describedby={errors?.line1 ? errId("line1") : undefined}
        />
        {errors?.line1 && (
          <p id={errId("line1")} className="text-sm text-destructive">
            {errors.line1}
          </p>
        )}
      </div>

      {/* Address Line 2 */}
      <div className="space-y-2 sm:col-span-2">
        <Label htmlFor={id("line2")}>
          {isArabic ? "تفاصيل إضافية" : "Address Line 2"}
        </Label>
        <Input
          id={id("line2")}
          value={values.line2 ?? ""}
          onChange={(e) => onChange("line2", e.target.value)}
        />
      </div>

      {/* City */}
      <div className="space-y-2">
        <Label htmlFor={id("city")}>
          {isArabic ? "المدينة" : "City"}{" "}
          <span aria-hidden="true">*</span>
        </Label>
        <Input
          id={id("city")}
          value={values.city ?? ""}
          onChange={(e) => onChange("city", e.target.value)}
          aria-required="true"
          aria-invalid={!!errors?.city}
          aria-describedby={errors?.city ? errId("city") : undefined}
        />
        {errors?.city && (
          <p id={errId("city")} className="text-sm text-destructive">
            {errors.city}
          </p>
        )}
      </div>

      {/* State / Region */}
      <div className="space-y-2">
        <Label htmlFor={id("state")}>
          {isArabic ? "المنطقة / الولاية" : "State / Region"}
        </Label>
        <Input
          id={id("state")}
          value={values.state ?? ""}
          onChange={(e) => onChange("state", e.target.value)}
        />
      </div>

      {/* Postal Code */}
      <div className="space-y-2">
        <Label htmlFor={id("postal_code")}>
          {isArabic ? "الرمز البريدي" : "Postal Code"}
        </Label>
        <Input
          id={id("postal_code")}
          value={values.postal_code ?? ""}
          onChange={(e) => onChange("postal_code", e.target.value)}
        />
      </div>

      {/* Country */}
      <div className="space-y-2">
        <Label htmlFor={id("country")}>
          {isArabic ? "الدولة" : "Country"}{" "}
          <span aria-hidden="true">*</span>
        </Label>
        <Input
          id={id("country")}
          value={values.country ?? ""}
          onChange={(e) => onChange("country", e.target.value)}
          aria-required="true"
          aria-invalid={!!errors?.country}
          aria-describedby={errors?.country ? errId("country") : undefined}
        />
        {errors?.country && (
          <p id={errId("country")} className="text-sm text-destructive">
            {errors.country}
          </p>
        )}
      </div>
    </div>
  );
}

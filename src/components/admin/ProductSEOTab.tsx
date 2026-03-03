"use client";

import type { UseFormRegister } from "react-hook-form";
import type { ProductFormValues } from "@/lib/validations/product";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface ProductSEOTabProps {
  register: UseFormRegister<ProductFormValues>;
  isArabic: boolean;
}

export function ProductSEOTab({ register, isArabic }: ProductSEOTabProps) {
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <Label>Meta Title (EN)</Label>
          <Input {...register("meta_title_en")} />
        </div>
        <div className="space-y-1.5">
          <Label>Meta Title (AR)</Label>
          <Input {...register("meta_title_ar")} dir="rtl" />
        </div>
        <div className="space-y-1.5">
          <Label>Meta Description (EN)</Label>
          <textarea
            {...register("meta_desc_en")}
            rows={3}
            className="w-full border rounded-md px-3 py-2 text-sm bg-background focus:outline-none focus:ring-1 focus:ring-primary resize-none"
          />
        </div>
        <div className="space-y-1.5">
          <Label>Meta Description (AR)</Label>
          <textarea
            {...register("meta_desc_ar")}
            rows={3}
            dir="rtl"
            className="w-full border rounded-md px-3 py-2 text-sm bg-background focus:outline-none focus:ring-1 focus:ring-primary resize-none"
          />
        </div>
      </div>
    </div>
  );
}

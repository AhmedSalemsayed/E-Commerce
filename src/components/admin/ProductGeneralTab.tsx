"use client";

import type { UseFormRegister, FieldErrors } from "react-hook-form";
import type { ProductFormValues } from "@/lib/validations/product";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Plus } from "lucide-react";

interface Category {
  id: string;
  name_en: string;
  name_ar: string;
}

interface ProductGeneralTabProps {
  register: UseFormRegister<ProductFormValues>;
  errors: FieldErrors<ProductFormValues>;
  categories: Category[];
  isArabic: boolean;
  tags: string[];
  tagInput: string;
  setTagInput: (value: string) => void;
  addTag: () => void;
  removeTag: (tag: string) => void;
}

export function ProductGeneralTab({
  register,
  errors,
  categories,
  isArabic,
  tags,
  tagInput,
  setTagInput,
  addTag,
  removeTag,
}: ProductGeneralTabProps) {
  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <Label>{isArabic ? "الاسم (EN)" : "Name (EN)"} *</Label>
          <Input {...register("name_en")} />
          {errors.name_en && (
            <p className="text-xs text-destructive">{errors.name_en.message}</p>
          )}
        </div>
        <div className="space-y-1.5">
          <Label>{isArabic ? "الاسم (AR)" : "Name (AR)"} *</Label>
          <Input {...register("name_ar")} dir="rtl" />
          {errors.name_ar && (
            <p className="text-xs text-destructive">{errors.name_ar.message}</p>
          )}
        </div>
        <div className="space-y-1.5">
          <Label>Slug *</Label>
          <Input {...register("slug")} dir="ltr" />
          {errors.slug && (
            <p className="text-xs text-destructive">{errors.slug.message}</p>
          )}
        </div>
        <div className="space-y-1.5">
          <Label>{isArabic ? "الفئة" : "Category"}</Label>
          <select
            {...register("category_id")}
            className="w-full border rounded-md px-3 py-2 text-sm bg-background focus:outline-none focus:ring-1 focus:ring-primary"
          >
            <option value="">{isArabic ? "بدون فئة" : "No category"}</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {isArabic ? c.name_ar : c.name_en}
              </option>
            ))}
          </select>
        </div>
      </div>

      <Separator />

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <Label>{isArabic ? "وصف قصير (EN)" : "Short Description (EN)"}</Label>
          <textarea
            {...register("short_desc_en")}
            rows={2}
            className="w-full border rounded-md px-3 py-2 text-sm bg-background focus:outline-none focus:ring-1 focus:ring-primary resize-none"
          />
        </div>
        <div className="space-y-1.5">
          <Label>{isArabic ? "وصف قصير (AR)" : "Short Description (AR)"}</Label>
          <textarea
            {...register("short_desc_ar")}
            rows={2}
            dir="rtl"
            className="w-full border rounded-md px-3 py-2 text-sm bg-background focus:outline-none focus:ring-1 focus:ring-primary resize-none"
          />
        </div>
        <div className="space-y-1.5 sm:col-span-2">
          <Label>{isArabic ? "وصف كامل (EN)" : "Full Description (EN)"}</Label>
          <textarea
            {...register("description_en")}
            rows={4}
            className="w-full border rounded-md px-3 py-2 text-sm bg-background focus:outline-none focus:ring-1 focus:ring-primary resize-none"
          />
        </div>
        <div className="space-y-1.5 sm:col-span-2">
          <Label>{isArabic ? "وصف كامل (AR)" : "Full Description (AR)"}</Label>
          <textarea
            {...register("description_ar")}
            rows={4}
            dir="rtl"
            className="w-full border rounded-md px-3 py-2 text-sm bg-background focus:outline-none focus:ring-1 focus:ring-primary resize-none"
          />
        </div>
      </div>

      <Separator />

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="space-y-1.5">
          <Label>{isArabic ? "السعر الأساسي" : "Base Price"} *</Label>
          <Input type="number" step="0.01" {...register("base_price")} />
          {errors.base_price && (
            <p className="text-xs text-destructive">
              {errors.base_price.message}
            </p>
          )}
        </div>
        <div className="space-y-1.5">
          <Label>{isArabic ? "السعر المقارن" : "Compare At Price"}</Label>
          <Input type="number" step="0.01" {...register("compare_at_price")} />
        </div>
        <div className="space-y-1.5">
          <Label>SKU</Label>
          <Input {...register("sku")} />
        </div>
      </div>

      <div className="flex flex-wrap gap-6">
        <label className="flex items-center gap-2 text-sm cursor-pointer">
          <input
            type="checkbox"
            {...register("is_active")}
            className="rounded"
          />
          {isArabic ? "نشط" : "Active"}
        </label>
        <label className="flex items-center gap-2 text-sm cursor-pointer">
          <input
            type="checkbox"
            {...register("is_featured")}
            className="rounded"
          />
          {isArabic ? "منتج مميز" : "Featured"}
        </label>
        <label className="flex items-center gap-2 text-sm cursor-pointer">
          <input
            type="checkbox"
            {...register("track_inventory")}
            className="rounded"
          />
          {isArabic ? "تتبع المخزون" : "Track Inventory"}
        </label>
      </div>

      {/* Tags */}
      <div className="space-y-2">
        <Label>{isArabic ? "الوسوم" : "Tags"}</Label>
        <div className="flex gap-2">
          <Input
            value={tagInput}
            onChange={(e) => setTagInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                addTag();
              }
            }}
            placeholder={isArabic ? "أضف وسماً..." : "Add a tag..."}
          />
          <Button type="button" variant="outline" size="sm" onClick={addTag}>
            <Plus className="h-4 w-4" />
          </Button>
        </div>
        {tags.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {tags.map((tag) => (
              <Badge
                key={tag}
                variant="secondary"
                className="cursor-pointer"
                onClick={() => removeTag(tag)}
              >
                {tag} ×
              </Badge>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

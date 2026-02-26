"use client";

import { useState, useTransition } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useRouter } from "next/navigation";
import {
  createProduct,
  updateProduct,
  upsertProductVariant,
  deleteProductVariant,
} from "@/actions/admin/products";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Plus, Trash2, Save } from "lucide-react";
import { toast } from "sonner";

const productSchema = z.object({
  name_en: z.string().min(2, "Required"),
  name_ar: z.string().min(2, "Required"),
  slug: z.string().min(2, "Required"),
  description_en: z.string().optional(),
  description_ar: z.string().optional(),
  short_desc_en: z.string().optional(),
  short_desc_ar: z.string().optional(),
  category_id: z.string().uuid().optional().nullable(),
  base_price: z.coerce.number().positive("Must be positive"),
  compare_at_price: z.coerce.number().positive().optional().nullable(),
  cost_per_item: z.coerce.number().optional().nullable(),
  sku: z.string().optional().nullable(),
  track_inventory: z.boolean().default(false),
  weight: z.coerce.number().optional().nullable(),
  is_active: z.boolean().default(true),
  is_featured: z.boolean().default(false),
  meta_title_en: z.string().optional().nullable(),
  meta_title_ar: z.string().optional().nullable(),
  meta_desc_en: z.string().optional().nullable(),
  meta_desc_ar: z.string().optional().nullable(),
  tags: z.array(z.string()).optional().default([]),
});

type ProductFormValues = z.infer<typeof productSchema>;

interface Category {
  id: string;
  name_en: string;
  name_ar: string;
}

interface Variant {
  id?: string;
  title: string;
  sku?: string;
  price?: number | null;
  inventory_qty: number;
  option1_name?: string;
  option1_value?: string;
  is_active: boolean;
}

interface ProductFormProps {
  locale: string;
  categories: Category[];
  initialData?: {
    id: string;
    product_variants?: Variant[];
    product_images?: any[];
  } & Partial<ProductFormValues>;
}

type Tab = "general" | "variants" | "seo";

export function ProductForm({
  locale,
  categories,
  initialData,
}: ProductFormProps) {
  const isArabic = locale === "ar";
  const router = useRouter();
  const [tab, setTab] = useState<Tab>("general");
  const [isPending, startTransition] = useTransition();
  const [variants, setVariants] = useState<Variant[]>(
    initialData?.product_variants ?? [],
  );
  const [tagInput, setTagInput] = useState("");

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm<ProductFormValues>({
    resolver: zodResolver(productSchema),
    defaultValues: {
      name_en: initialData?.name_en ?? "",
      name_ar: initialData?.name_ar ?? "",
      slug: initialData?.slug ?? "",
      description_en: initialData?.description_en ?? "",
      description_ar: initialData?.description_ar ?? "",
      short_desc_en: initialData?.short_desc_en ?? "",
      short_desc_ar: initialData?.short_desc_ar ?? "",
      category_id: initialData?.category_id ?? null,
      base_price: initialData?.base_price ?? 0,
      compare_at_price: initialData?.compare_at_price ?? null,
      sku: initialData?.sku ?? "",
      track_inventory: initialData?.track_inventory ?? false,
      is_active: initialData?.is_active ?? true,
      is_featured: initialData?.is_featured ?? false,
      meta_title_en: initialData?.meta_title_en ?? "",
      meta_title_ar: initialData?.meta_title_ar ?? "",
      meta_desc_en: initialData?.meta_desc_en ?? "",
      meta_desc_ar: initialData?.meta_desc_ar ?? "",
      tags: initialData?.tags ?? [],
    },
  });

  const tags = watch("tags") ?? [];

  const addTag = () => {
    const tag = tagInput.trim();
    if (tag && !tags.includes(tag)) {
      setValue("tags", [...tags, tag]);
      setTagInput("");
    }
  };

  const removeTag = (tag: string) => {
    setValue(
      "tags",
      tags.filter((t) => t !== tag),
    );
  };

  const onSubmit = (values: ProductFormValues) => {
    startTransition(async () => {
      let result;
      if (initialData?.id) {
        result = await updateProduct(initialData.id, values, locale);
      } else {
        result = await createProduct(values, locale);
      }

      if (result.success) {
        toast.success(isArabic ? "تم حفظ المنتج" : "Product saved");
        if (!initialData?.id && (result as any).data?.id) {
          router.push(`/${locale}/admin/products/${(result as any).data.id}`);
        }
      } else {
        toast.error(result.error);
      }
    });
  };

  const handleDeleteVariant = (variantId: string) => {
    startTransition(async () => {
      const result = await deleteProductVariant(variantId, locale);
      if (result.success) {
        setVariants((prev) => prev.filter((v) => v.id !== variantId));
        toast.success(isArabic ? "تم حذف المتغير" : "Variant deleted");
      } else {
        toast.error(result.error);
      }
    });
  };

  const tabs: { key: Tab; label: string }[] = [
    { key: "general", label: isArabic ? "عام" : "General" },
    { key: "variants", label: isArabic ? "المتغيرات" : "Variants" },
    { key: "seo", label: "SEO" },
  ];

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      {/* Tab bar */}
      <div className="flex gap-1 border-b">
        {tabs.map(({ key, label }) => (
          <button
            key={key}
            type="button"
            onClick={() => setTab(key)}
            className={`px-4 py-2 text-sm border-b-2 -mb-px transition-colors ${
              tab === key
                ? "border-primary text-primary font-medium"
                : "border-transparent text-muted-foreground hover:text-foreground"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* General tab */}
      {tab === "general" && (
        <div className="space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label>{isArabic ? "الاسم (EN)" : "Name (EN)"} *</Label>
              <Input {...register("name_en")} />
              {errors.name_en && (
                <p className="text-xs text-destructive">
                  {errors.name_en.message}
                </p>
              )}
            </div>
            <div className="space-y-1.5">
              <Label>{isArabic ? "الاسم (AR)" : "Name (AR)"} *</Label>
              <Input {...register("name_ar")} dir="rtl" />
              {errors.name_ar && (
                <p className="text-xs text-destructive">
                  {errors.name_ar.message}
                </p>
              )}
            </div>
            <div className="space-y-1.5">
              <Label>Slug *</Label>
              <Input {...register("slug")} dir="ltr" />
              {errors.slug && (
                <p className="text-xs text-destructive">
                  {errors.slug.message}
                </p>
              )}
            </div>
            <div className="space-y-1.5">
              <Label>{isArabic ? "الفئة" : "Category"}</Label>
              <select
                {...register("category_id")}
                className="w-full border rounded-md px-3 py-2 text-sm bg-background focus:outline-none focus:ring-1 focus:ring-primary"
              >
                <option value="">
                  {isArabic ? "بدون فئة" : "No category"}
                </option>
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
              <Label>
                {isArabic ? "وصف قصير (EN)" : "Short Description (EN)"}
              </Label>
              <textarea
                {...register("short_desc_en")}
                rows={2}
                className="w-full border rounded-md px-3 py-2 text-sm bg-background focus:outline-none focus:ring-1 focus:ring-primary resize-none"
              />
            </div>
            <div className="space-y-1.5">
              <Label>
                {isArabic ? "وصف قصير (AR)" : "Short Description (AR)"}
              </Label>
              <textarea
                {...register("short_desc_ar")}
                rows={2}
                dir="rtl"
                className="w-full border rounded-md px-3 py-2 text-sm bg-background focus:outline-none focus:ring-1 focus:ring-primary resize-none"
              />
            </div>
            <div className="space-y-1.5 sm:col-span-2">
              <Label>
                {isArabic ? "وصف كامل (EN)" : "Full Description (EN)"}
              </Label>
              <textarea
                {...register("description_en")}
                rows={4}
                className="w-full border rounded-md px-3 py-2 text-sm bg-background focus:outline-none focus:ring-1 focus:ring-primary resize-none"
              />
            </div>
            <div className="space-y-1.5 sm:col-span-2">
              <Label>
                {isArabic ? "وصف كامل (AR)" : "Full Description (AR)"}
              </Label>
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
              <Input
                type="number"
                step="0.01"
                {...register("compare_at_price")}
              />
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
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={addTag}
              >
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
      )}

      {/* Variants tab */}
      {tab === "variants" && (
        <div className="space-y-4">
          {!initialData?.id && (
            <p className="text-sm text-muted-foreground border rounded-lg p-4 bg-muted/30">
              {isArabic
                ? "احفظ المنتج أولاً قبل إضافة المتغيرات."
                : "Save the product first before adding variants."}
            </p>
          )}
          {initialData?.id && (
            <>
              <div className="border rounded-lg overflow-hidden">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b bg-muted/50">
                      <th className="text-start px-4 py-2 font-medium">
                        {isArabic ? "العنوان" : "Title"}
                      </th>
                      <th className="text-start px-4 py-2 font-medium">SKU</th>
                      <th className="text-start px-4 py-2 font-medium">
                        {isArabic ? "السعر" : "Price"}
                      </th>
                      <th className="text-start px-4 py-2 font-medium">
                        {isArabic ? "المخزون" : "Stock"}
                      </th>
                      <th className="text-start px-4 py-2 font-medium">
                        {isArabic ? "نشط" : "Active"}
                      </th>
                      <th />
                    </tr>
                  </thead>
                  <tbody className="divide-y">
                    {variants.length === 0 ? (
                      <tr>
                        <td
                          colSpan={6}
                          className="text-center py-6 text-muted-foreground"
                        >
                          {isArabic ? "لا توجد متغيرات." : "No variants yet."}
                        </td>
                      </tr>
                    ) : (
                      variants.map((v) => (
                        <tr key={v.id ?? v.title}>
                          <td className="px-4 py-2">{v.title}</td>
                          <td className="px-4 py-2 font-mono text-xs text-muted-foreground">
                            {v.sku ?? "—"}
                          </td>
                          <td className="px-4 py-2">
                            {v.price != null
                              ? isArabic
                                ? `${v.price.toFixed(2)} ر.س`
                                : `SAR ${v.price.toFixed(2)}`
                              : "—"}
                          </td>
                          <td className="px-4 py-2">{v.inventory_qty}</td>
                          <td className="px-4 py-2">
                            <Badge
                              variant={v.is_active ? "success" : "outline"}
                            >
                              {v.is_active
                                ? isArabic
                                  ? "نشط"
                                  : "Active"
                                : isArabic
                                  ? "غير نشط"
                                  : "Inactive"}
                            </Badge>
                          </td>
                          <td className="px-4 py-2">
                            {v.id && (
                              <Button
                                type="button"
                                variant="ghost"
                                size="icon"
                                className="h-7 w-7 text-destructive hover:text-destructive"
                                onClick={() => handleDeleteVariant(v.id!)}
                                disabled={isPending}
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </Button>
                            )}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
              <p className="text-xs text-muted-foreground">
                {isArabic
                  ? "لإضافة متغيرات، استخدم Supabase مباشرة أو ستتوفر واجهة متقدمة قريباً."
                  : "To add variants, use Supabase directly or an advanced UI will be available soon."}
              </p>
            </>
          )}
        </div>
      )}

      {/* SEO tab */}
      {tab === "seo" && (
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
      )}

      <div className="flex justify-end pt-2">
        <Button type="submit" disabled={isPending}>
          <Save className="h-4 w-4 me-1" />
          {isPending
            ? isArabic
              ? "جاري الحفظ..."
              : "Saving..."
            : isArabic
              ? "حفظ المنتج"
              : "Save Product"}
        </Button>
      </div>
    </form>
  );
}

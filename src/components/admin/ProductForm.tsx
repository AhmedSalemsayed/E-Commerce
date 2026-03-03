"use client";

import { useState, useTransition } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import {
  createProduct,
  updateProduct,
  deleteProductVariant,
} from "@/actions/admin/products";
import { productSchema, type ProductFormValues } from "@/lib/validations/product";
import { Button } from "@/components/ui/button";
import { Save } from "lucide-react";
import { toast } from "sonner";

import { ProductGeneralTab } from "./ProductGeneralTab";
import { ProductVariantsTab } from "./ProductVariantsTab";
import { ProductSEOTab } from "./ProductSEOTab";

interface Category {
  id: string;
  name_en: string;
  name_ar: string;
}

interface Variant {
  id?: string;
  title: string;
  sku?: string | null;
  price?: number | null;
  inventory_qty: number;
  option1_name?: string | null;
  option1_value?: string | null;
  is_active: boolean;
}

interface ProductImage {
  id: string;
  url: string;
  alt_en: string | null;
  alt_ar: string | null;
  sort_order: number;
  is_primary: boolean;
}

interface ProductFormProps {
  locale: string;
  categories: Category[];
  initialData?: {
    id: string;
    product_variants?: Variant[];
    product_images?: ProductImage[];
  } & {
    [K in keyof ProductFormValues]?: ProductFormValues[K] | null;
  };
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
      let result: { success: boolean; data?: { id: string }; error?: string };
      if (initialData?.id) {
        result = await updateProduct(initialData.id, values, locale);
      } else {
        result = await createProduct(values, locale);
      }

      if (result.success) {
        toast.success(isArabic ? "تم حفظ المنتج" : "Product saved");
        if (!initialData?.id && result.data?.id) {
          router.push(`/${locale}/admin/products/${result.data.id}`);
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

      {tab === "general" && (
        <ProductGeneralTab
          register={register}
          errors={errors}
          categories={categories}
          isArabic={isArabic}
          tags={tags}
          tagInput={tagInput}
          setTagInput={setTagInput}
          addTag={addTag}
          removeTag={removeTag}
        />
      )}

      {tab === "variants" && (
        <ProductVariantsTab
          initialData={initialData}
          isArabic={isArabic}
          locale={locale}
          variants={variants}
          isPending={isPending}
          handleDeleteVariant={handleDeleteVariant}
        />
      )}

      {tab === "seo" && (
        <ProductSEOTab register={register} isArabic={isArabic} />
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

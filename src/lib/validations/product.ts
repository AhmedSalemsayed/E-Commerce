import { z } from "zod";

export const productSchema = z.object({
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

export type ProductFormValues = z.infer<typeof productSchema>;

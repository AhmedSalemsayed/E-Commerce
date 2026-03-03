"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Trash2 } from "lucide-react";
import { formatPrice } from "@/lib/utils/currency";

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

interface ProductVariantsTabProps {
  initialData?: {
    id: string;
    product_variants?: Variant[];
  };
  isArabic: boolean;
  locale: string;
  variants: Variant[];
  isPending: boolean;
  handleDeleteVariant: (variantId: string) => void;
}

export function ProductVariantsTab({
  initialData,
  isArabic,
  locale,
  variants,
  isPending,
  handleDeleteVariant,
}: ProductVariantsTabProps) {
  return (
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
                        {v.sku ?? "\u2014"}
                      </td>
                      <td className="px-4 py-2">
                        {v.price != null
                          ? formatPrice(v.price, locale)
                          : "\u2014"}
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
  );
}

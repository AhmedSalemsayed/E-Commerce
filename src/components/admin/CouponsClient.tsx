"use client";

import { useState, useTransition } from "react";
import { upsertCoupon, deleteCoupon } from "@/actions/admin/products";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Plus, Pencil, Trash2, X } from "lucide-react";
import { toast } from "sonner";

interface Coupon {
  id: string;
  code: string;
  discount_type: "percentage" | "fixed_amount" | "free_shipping";
  discount_value: number;
  minimum_amount?: number | null;
  maximum_uses?: number | null;
  used_count: number;
  expires_at?: string | null;
  is_active: boolean;
  description_en?: string | null;
}

interface CouponsClientProps {
  locale: string;
  initialCoupons: Coupon[];
}

const emptyForm: Partial<Coupon> = {
  code: "",
  discount_type: "percentage",
  discount_value: 0,
  is_active: true,
  minimum_amount: null,
  maximum_uses: null,
  expires_at: null,
};

export function CouponsClient({ locale, initialCoupons }: CouponsClientProps) {
  const isArabic = locale === "ar";
  const [coupons, setCoupons] = useState(initialCoupons);
  const [form, setForm] = useState<typeof emptyForm & { id?: string }>(
    emptyForm,
  );
  const [showForm, setShowForm] = useState(false);
  const [isPending, startTransition] = useTransition();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    startTransition(async () => {
      const result = await upsertCoupon(form as any, locale);
      if (result.success) {
        toast.success(isArabic ? "تم حفظ الكوبون" : "Coupon saved");
        setShowForm(false);
        setForm(emptyForm);
        if (form.id) {
          setCoupons((prev) =>
            prev.map((c) =>
              c.id === form.id ? ({ ...c, ...form } as Coupon) : c,
            ),
          );
        } else {
          setCoupons((prev) => [
            ...prev,
            { ...form, id: Date.now().toString(), used_count: 0 } as Coupon,
          ]);
        }
      } else {
        toast.error(result.error);
      }
    });
  };

  const handleDelete = (id: string) => {
    startTransition(async () => {
      const result = await deleteCoupon(id, locale);
      if (result.success) {
        setCoupons((prev) => prev.filter((c) => c.id !== id));
        toast.success(isArabic ? "تم حذف الكوبون" : "Coupon deleted");
      } else {
        toast.error(result.error);
      }
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">
            {isArabic ? "الكوبونات" : "Coupons"}
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            {isArabic
              ? `${coupons.length} كوبون`
              : `${coupons.length} coupon${coupons.length !== 1 ? "s" : ""}`}
          </p>
        </div>
        <Button
          size="sm"
          onClick={() => {
            setForm(emptyForm);
            setShowForm(true);
          }}
        >
          <Plus className="h-4 w-4 me-1" />
          {isArabic ? "كوبون جديد" : "New Coupon"}
        </Button>
      </div>

      {showForm && (
        <form
          onSubmit={handleSubmit}
          className="border rounded-lg p-4 bg-muted/30 space-y-4"
        >
          <div className="flex items-center justify-between">
            <h2 className="font-semibold text-sm">
              {form.id
                ? isArabic
                  ? "تعديل"
                  : "Edit Coupon"
                : isArabic
                  ? "كوبون جديد"
                  : "New Coupon"}
            </h2>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={() => setShowForm(false)}
            >
              <X className="h-4 w-4" />
            </Button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label>{isArabic ? "كود الكوبون" : "Coupon Code"} *</Label>
              <Input
                value={form.code ?? ""}
                onChange={(e) =>
                  setForm((f) => ({ ...f, code: e.target.value.toUpperCase() }))
                }
                placeholder="SAVE20"
                required
              />
            </div>
            <div className="space-y-1.5">
              <Label>{isArabic ? "نوع الخصم" : "Discount Type"}</Label>
              <select
                value={form.discount_type}
                onChange={(e) =>
                  setForm((f) => ({
                    ...f,
                    discount_type: e.target.value as any,
                  }))
                }
                className="w-full border rounded-md px-3 py-2 text-sm bg-background focus:outline-none focus:ring-1 focus:ring-primary"
              >
                <option value="percentage">
                  {isArabic ? "نسبة مئوية" : "Percentage"}
                </option>
                <option value="fixed_amount">
                  {isArabic ? "مبلغ ثابت" : "Fixed Amount"}
                </option>
                <option value="free_shipping">
                  {isArabic ? "شحن مجاني" : "Free Shipping"}
                </option>
              </select>
            </div>
            <div className="space-y-1.5">
              <Label>{isArabic ? "قيمة الخصم" : "Discount Value"}</Label>
              <Input
                type="number"
                step="0.01"
                value={form.discount_value ?? 0}
                onChange={(e) =>
                  setForm((f) => ({
                    ...f,
                    discount_value: parseFloat(e.target.value),
                  }))
                }
              />
            </div>
            <div className="space-y-1.5">
              <Label>
                {isArabic ? "الحد الأدنى للطلب" : "Min. Order Amount"}
              </Label>
              <Input
                type="number"
                step="0.01"
                value={form.minimum_amount ?? ""}
                onChange={(e) =>
                  setForm((f) => ({
                    ...f,
                    minimum_amount: e.target.value
                      ? parseFloat(e.target.value)
                      : null,
                  }))
                }
                placeholder="0"
              />
            </div>
            <div className="space-y-1.5">
              <Label>{isArabic ? "الحد الأقصى للاستخدام" : "Max Uses"}</Label>
              <Input
                type="number"
                value={form.maximum_uses ?? ""}
                onChange={(e) =>
                  setForm((f) => ({
                    ...f,
                    maximum_uses: e.target.value
                      ? parseInt(e.target.value)
                      : null,
                  }))
                }
                placeholder={isArabic ? "غير محدود" : "Unlimited"}
              />
            </div>
            <div className="space-y-1.5">
              <Label>{isArabic ? "تاريخ الانتهاء" : "Expires At"}</Label>
              <Input
                type="datetime-local"
                value={form.expires_at?.slice(0, 16) ?? ""}
                onChange={(e) =>
                  setForm((f) => ({
                    ...f,
                    expires_at: e.target.value
                      ? new Date(e.target.value).toISOString()
                      : null,
                  }))
                }
              />
            </div>
            <div className="flex items-center gap-2 pt-4">
              <input
                type="checkbox"
                id="coupon_active"
                checked={form.is_active}
                onChange={(e) =>
                  setForm((f) => ({ ...f, is_active: e.target.checked }))
                }
              />
              <Label htmlFor="coupon_active">
                {isArabic ? "نشط" : "Active"}
              </Label>
            </div>
          </div>
          <Button type="submit" size="sm" disabled={isPending}>
            {isPending
              ? isArabic
                ? "جاري الحفظ..."
                : "Saving..."
              : isArabic
                ? "حفظ"
                : "Save"}
          </Button>
        </form>
      )}

      <div className="border rounded-lg overflow-hidden bg-card">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b bg-muted/50">
                <th className="text-start px-4 py-3 font-medium">
                  {isArabic ? "الكود" : "Code"}
                </th>
                <th className="text-start px-4 py-3 font-medium">
                  {isArabic ? "الخصم" : "Discount"}
                </th>
                <th className="text-start px-4 py-3 font-medium">
                  {isArabic ? "الاستخدام" : "Used"}
                </th>
                <th className="text-start px-4 py-3 font-medium">
                  {isArabic ? "الانتهاء" : "Expires"}
                </th>
                <th className="text-start px-4 py-3 font-medium">
                  {isArabic ? "الحالة" : "Status"}
                </th>
                <th />
              </tr>
            </thead>
            <tbody className="divide-y">
              {coupons.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className="text-center py-8 text-muted-foreground"
                  >
                    {isArabic ? "لا توجد كوبونات." : "No coupons yet."}
                  </td>
                </tr>
              ) : (
                coupons.map((coupon) => (
                  <tr key={coupon.id} className="hover:bg-muted/30">
                    <td className="px-4 py-3 font-mono font-bold">
                      {coupon.code}
                    </td>
                    <td className="px-4 py-3">
                      {coupon.discount_type === "percentage"
                        ? `${coupon.discount_value}%`
                        : coupon.discount_type === "fixed_amount"
                          ? isArabic
                            ? `${coupon.discount_value.toFixed(2)} ر.س`
                            : `SAR ${coupon.discount_value.toFixed(2)}`
                          : isArabic
                            ? "شحن مجاني"
                            : "Free shipping"}
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">
                      {coupon.used_count}
                      {coupon.maximum_uses ? ` / ${coupon.maximum_uses}` : ""}
                    </td>
                    <td className="px-4 py-3 text-muted-foreground text-xs">
                      {coupon.expires_at
                        ? new Date(coupon.expires_at).toLocaleDateString(
                            isArabic ? "ar-SA" : "en-US",
                          )
                        : isArabic
                          ? "لا يوجد"
                          : "Never"}
                    </td>
                    <td className="px-4 py-3">
                      <Badge variant={coupon.is_active ? "success" : "outline"}>
                        {coupon.is_active
                          ? isArabic
                            ? "نشط"
                            : "Active"
                          : isArabic
                            ? "غير نشط"
                            : "Inactive"}
                      </Badge>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex gap-1">
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-7 w-7"
                          onClick={() => {
                            setForm({ ...coupon });
                            setShowForm(true);
                          }}
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-7 w-7 text-destructive hover:text-destructive"
                          onClick={() => handleDelete(coupon.id)}
                          disabled={isPending}
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

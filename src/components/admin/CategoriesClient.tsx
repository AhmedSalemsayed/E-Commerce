"use client";

import { useState, useTransition } from "react";
import { upsertCategory } from "@/actions/admin/products";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Plus, Pencil, X } from "lucide-react";
import { toast } from "sonner";

interface Category {
  id: string;
  name_en: string;
  name_ar: string;
  slug: string;
  is_active: boolean;
  parent_id?: string | null;
  sort_order?: number;
}

interface CategoriesClientProps {
  locale: string;
  initialCategories: Category[];
}

const emptyForm = {
  name_en: "",
  name_ar: "",
  slug: "",
  is_active: true,
  parent_id: null as string | null,
  sort_order: 0,
};

export function CategoriesClient({
  locale,
  initialCategories,
}: CategoriesClientProps) {
  const isArabic = locale === "ar";
  const [categories, setCategories] = useState(initialCategories);
  const [form, setForm] = useState<typeof emptyForm & { id?: string }>(
    emptyForm,
  );
  const [showForm, setShowForm] = useState(false);
  const [isPending, startTransition] = useTransition();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    startTransition(async () => {
      const result = await upsertCategory(form as Parameters<typeof upsertCategory>[0], locale);
      if (result.success) {
        toast.success(isArabic ? "تم حفظ الفئة" : "Category saved");
        setShowForm(false);
        setForm(emptyForm);
        // Re-fetch via router refresh would trigger server component update
        // For now update local state optimistically
        if (form.id) {
          setCategories((prev) =>
            prev.map((c) => (c.id === form.id ? { ...c, ...form } : c)),
          );
        } else {
          setCategories((prev) => [
            ...prev,
            { ...form, id: Date.now().toString() },
          ]);
        }
      } else {
        toast.error(result.error);
      }
    });
  };

  const handleEdit = (category: Category) => {
    setForm({
      ...category,
      parent_id: category.parent_id ?? null,
      sort_order: category.sort_order ?? 0,
    });
    setShowForm(true);
  };

  const rootCategories = categories.filter((c) => !c.parent_id);
  const getChildren = (parentId: string) =>
    categories.filter((c) => c.parent_id === parentId);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">
            {isArabic ? "الفئات" : "Categories"}
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            {isArabic
              ? `${categories.length} فئة`
              : `${categories.length} categories`}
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
          {isArabic ? "فئة جديدة" : "New Category"}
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
                  ? "تعديل الفئة"
                  : "Edit Category"
                : isArabic
                  ? "فئة جديدة"
                  : "New Category"}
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
              <Label>Name (EN) *</Label>
              <Input
                value={form.name_en}
                onChange={(e) =>
                  setForm((f) => ({ ...f, name_en: e.target.value }))
                }
                required
              />
            </div>
            <div className="space-y-1.5">
              <Label>Name (AR) *</Label>
              <Input
                value={form.name_ar}
                onChange={(e) =>
                  setForm((f) => ({ ...f, name_ar: e.target.value }))
                }
                dir="rtl"
                required
              />
            </div>
            <div className="space-y-1.5">
              <Label>Slug *</Label>
              <Input
                value={form.slug}
                onChange={(e) =>
                  setForm((f) => ({ ...f, slug: e.target.value }))
                }
                dir="ltr"
                required
              />
            </div>
            <div className="space-y-1.5">
              <Label>{isArabic ? "الفئة الأم" : "Parent Category"}</Label>
              <select
                value={form.parent_id ?? ""}
                onChange={(e) =>
                  setForm((f) => ({ ...f, parent_id: e.target.value || null }))
                }
                className="w-full border rounded-md px-3 py-2 text-sm bg-background focus:outline-none focus:ring-1 focus:ring-primary"
              >
                <option value="">
                  {isArabic ? "بدون فئة أم" : "No parent"}
                </option>
                {categories
                  .filter((c) => c.id !== form.id)
                  .map((c) => (
                    <option key={c.id} value={c.id}>
                      {isArabic ? c.name_ar : c.name_en}
                    </option>
                  ))}
              </select>
            </div>
            <div className="space-y-1.5">
              <Label>{isArabic ? "الترتيب" : "Sort Order"}</Label>
              <Input
                type="number"
                value={form.sort_order}
                onChange={(e) =>
                  setForm((f) => ({
                    ...f,
                    sort_order: parseInt(e.target.value),
                  }))
                }
              />
            </div>
            <div className="flex items-center gap-2 pt-5">
              <input
                type="checkbox"
                id="is_active"
                checked={form.is_active}
                onChange={(e) =>
                  setForm((f) => ({ ...f, is_active: e.target.checked }))
                }
              />
              <Label htmlFor="is_active">{isArabic ? "نشط" : "Active"}</Label>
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

      {/* Categories tree */}
      <div className="border rounded-lg overflow-hidden bg-card">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b bg-muted/50">
              <th className="text-start px-4 py-3 font-medium">
                {isArabic ? "الاسم" : "Name"}
              </th>
              <th className="text-start px-4 py-3 font-medium">Slug</th>
              <th className="text-start px-4 py-3 font-medium">
                {isArabic ? "الحالة" : "Status"}
              </th>
              <th className="text-start px-4 py-3 font-medium">
                {isArabic ? "إجراءات" : "Actions"}
              </th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {rootCategories.length === 0 ? (
              <tr>
                <td
                  colSpan={4}
                  className="text-center py-8 text-muted-foreground"
                >
                  {isArabic ? "لا توجد فئات." : "No categories yet."}
                </td>
              </tr>
            ) : (
              rootCategories.map((cat) => (
                <>
                  <tr key={cat.id} className="hover:bg-muted/30">
                    <td className="px-4 py-3 font-medium">
                      {isArabic ? cat.name_ar : cat.name_en}
                    </td>
                    <td className="px-4 py-3 font-mono text-xs text-muted-foreground">
                      {cat.slug}
                    </td>
                    <td className="px-4 py-3">
                      <Badge variant={cat.is_active ? "success" : "outline"}>
                        {cat.is_active
                          ? isArabic
                            ? "نشط"
                            : "Active"
                          : isArabic
                            ? "غير نشط"
                            : "Inactive"}
                      </Badge>
                    </td>
                    <td className="px-4 py-3">
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-7 w-7"
                        onClick={() => handleEdit(cat)}
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </Button>
                    </td>
                  </tr>
                  {getChildren(cat.id).map((child) => (
                    <tr
                      key={child.id}
                      className="hover:bg-muted/30 bg-muted/10"
                    >
                      <td className="px-4 py-2.5 ps-10 text-muted-foreground">
                        ↳ {isArabic ? child.name_ar : child.name_en}
                      </td>
                      <td className="px-4 py-2.5 font-mono text-xs text-muted-foreground">
                        {child.slug}
                      </td>
                      <td className="px-4 py-2.5">
                        <Badge
                          variant={child.is_active ? "success" : "outline"}
                          className="text-xs"
                        >
                          {child.is_active
                            ? isArabic
                              ? "نشط"
                              : "Active"
                            : isArabic
                              ? "غير نشط"
                              : "Inactive"}
                        </Badge>
                      </td>
                      <td className="px-4 py-2.5">
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-7 w-7"
                          onClick={() => handleEdit(child)}
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </Button>
                      </td>
                    </tr>
                  ))}
                </>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

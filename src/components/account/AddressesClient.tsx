"use client";

import { useState, useTransition } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  createAddress,
  updateAddress,
  deleteAddress,
  setDefaultAddress,
} from "@/actions/addresses";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { MapPin, Pencil, Trash2, Star, Plus, X } from "lucide-react";
import { toast } from "sonner";

const addressFormSchema = z.object({
  full_name: z.string().min(2),
  phone: z.string().optional(),
  line1: z.string().min(3),
  line2: z.string().optional(),
  city: z.string().min(2),
  state: z.string().optional(),
  postal_code: z.string().optional(),
  country: z.string().min(2),
  is_default: z.boolean().default(false),
});

type AddressFormValues = z.infer<typeof addressFormSchema>;

interface Address {
  id: string;
  full_name: string;
  phone?: string | null;
  line1: string;
  line2?: string | null;
  city: string;
  state?: string | null;
  postal_code?: string | null;
  country: string;
  is_default: boolean;
}

interface AddressesClientProps {
  locale: string;
  initialAddresses: Address[];
}

function AddressForm({
  locale,
  onSubmit,
  onCancel,
  defaultValues,
  isPending,
}: {
  locale: string;
  onSubmit: (values: AddressFormValues) => void;
  onCancel: () => void;
  defaultValues?: Partial<AddressFormValues>;
  isPending: boolean;
}) {
  const isArabic = locale === "ar";
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<AddressFormValues>({
    resolver: zodResolver(addressFormSchema),
    defaultValues: defaultValues ?? { country: "SA" },
  });

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="space-y-4 border rounded-lg p-4 bg-muted/30"
    >
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <Label>{isArabic ? "الاسم الكامل" : "Full Name"} *</Label>
          <Input {...register("full_name")} />
          {errors.full_name && (
            <p className="text-xs text-destructive">
              {errors.full_name.message}
            </p>
          )}
        </div>
        <div className="space-y-1.5">
          <Label>{isArabic ? "رقم الهاتف" : "Phone"}</Label>
          <Input type="tel" {...register("phone")} />
        </div>
        <div className="space-y-1.5 sm:col-span-2">
          <Label>{isArabic ? "العنوان" : "Address Line 1"} *</Label>
          <Input {...register("line1")} />
          {errors.line1 && (
            <p className="text-xs text-destructive">{errors.line1.message}</p>
          )}
        </div>
        <div className="space-y-1.5 sm:col-span-2">
          <Label>{isArabic ? "تفاصيل إضافية" : "Address Line 2"}</Label>
          <Input {...register("line2")} />
        </div>
        <div className="space-y-1.5">
          <Label>{isArabic ? "المدينة" : "City"} *</Label>
          <Input {...register("city")} />
          {errors.city && (
            <p className="text-xs text-destructive">{errors.city.message}</p>
          )}
        </div>
        <div className="space-y-1.5">
          <Label>{isArabic ? "المنطقة / الولاية" : "State / Region"}</Label>
          <Input {...register("state")} />
        </div>
        <div className="space-y-1.5">
          <Label>{isArabic ? "الرمز البريدي" : "Postal Code"}</Label>
          <Input {...register("postal_code")} />
        </div>
        <div className="space-y-1.5">
          <Label>{isArabic ? "الدولة" : "Country"} *</Label>
          <Input {...register("country")} />
          {errors.country && (
            <p className="text-xs text-destructive">{errors.country.message}</p>
          )}
        </div>
      </div>
      <div className="flex gap-2">
        <Button type="submit" size="sm" disabled={isPending}>
          {isPending
            ? isArabic
              ? "جاري الحفظ..."
              : "Saving..."
            : isArabic
              ? "حفظ"
              : "Save"}
        </Button>
        <Button type="button" variant="outline" size="sm" onClick={onCancel}>
          {isArabic ? "إلغاء" : "Cancel"}
        </Button>
      </div>
    </form>
  );
}

export function AddressesClient({
  locale,
  initialAddresses,
}: AddressesClientProps) {
  const isArabic = locale === "ar";
  const [addresses, setAddresses] = useState(initialAddresses);
  const [showNewForm, setShowNewForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const handleCreate = (values: AddressFormValues) => {
    startTransition(async () => {
      const result = await createAddress(values, locale);
      if (result.success) {
        toast.success(isArabic ? "تم إضافة العنوان" : "Address added");
        setShowNewForm(false);
        // Refresh by updating local state optimistically
        if (result.data) {
          setAddresses((prev) => [
            ...prev,
            {
              ...values,
              id: (result.data as any).id,
              is_default: values.is_default ?? false,
              phone: values.phone ?? null,
              line2: values.line2 ?? null,
              state: values.state ?? null,
              postal_code: values.postal_code ?? null,
            },
          ]);
        }
      } else {
        toast.error(result.error);
      }
    });
  };

  const handleUpdate = (id: string, values: AddressFormValues) => {
    startTransition(async () => {
      const result = await updateAddress(id, values, locale);
      if (result.success) {
        toast.success(isArabic ? "تم تحديث العنوان" : "Address updated");
        setEditingId(null);
        setAddresses((prev) =>
          prev.map((a) =>
            a.id === id
              ? {
                  ...a,
                  ...values,
                  phone: values.phone ?? null,
                  line2: values.line2 ?? null,
                  state: values.state ?? null,
                  postal_code: values.postal_code ?? null,
                }
              : a,
          ),
        );
      } else {
        toast.error(result.error);
      }
    });
  };

  const handleDelete = (id: string) => {
    startTransition(async () => {
      const result = await deleteAddress(id, locale);
      if (result.success) {
        toast.success(isArabic ? "تم حذف العنوان" : "Address deleted");
        setAddresses((prev) => prev.filter((a) => a.id !== id));
      } else {
        toast.error(result.error);
      }
    });
  };

  const handleSetDefault = (id: string) => {
    startTransition(async () => {
      const result = await setDefaultAddress(id, locale);
      if (result.success) {
        setAddresses((prev) =>
          prev.map((a) => ({ ...a, is_default: a.id === id })),
        );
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
            {isArabic ? "عناويني" : "My Addresses"}
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            {isArabic ? "إدارة عناوين الشحن" : "Manage your shipping addresses"}
          </p>
        </div>
        {!showNewForm && (
          <Button size="sm" onClick={() => setShowNewForm(true)}>
            <Plus className="h-4 w-4 me-1" />
            {isArabic ? "إضافة عنوان" : "Add Address"}
          </Button>
        )}
      </div>

      {showNewForm && (
        <AddressForm
          locale={locale}
          onSubmit={handleCreate}
          onCancel={() => setShowNewForm(false)}
          isPending={isPending}
        />
      )}

      {addresses.length === 0 && !showNewForm ? (
        <div className="text-center py-16 border rounded-lg bg-card">
          <MapPin className="h-10 w-10 text-muted-foreground mx-auto mb-3" />
          <p className="text-muted-foreground">
            {isArabic ? "لا توجد عناوين محفوظة." : "No saved addresses yet."}
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {addresses.map((address) => (
            <div
              key={address.id}
              className="border rounded-lg bg-card overflow-hidden"
            >
              {editingId === address.id ? (
                <div className="p-4">
                  <AddressForm
                    locale={locale}
                    defaultValues={{
                      full_name: address.full_name,
                      phone: address.phone ?? "",
                      line1: address.line1,
                      line2: address.line2 ?? "",
                      city: address.city,
                      state: address.state ?? "",
                      postal_code: address.postal_code ?? "",
                      country: address.country,
                    }}
                    onSubmit={(values) => handleUpdate(address.id, values)}
                    onCancel={() => setEditingId(null)}
                    isPending={isPending}
                  />
                </div>
              ) : (
                <div className="p-4 flex gap-4">
                  <MapPin className="h-4 w-4 text-muted-foreground mt-1 shrink-0" />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <p className="font-medium text-sm">{address.full_name}</p>
                      {address.is_default && (
                        <Badge variant="secondary" className="text-xs">
                          {isArabic ? "الافتراضي" : "Default"}
                        </Badge>
                      )}
                    </div>
                    {address.phone && (
                      <p className="text-sm text-muted-foreground">
                        {address.phone}
                      </p>
                    )}
                    <p className="text-sm mt-1">{address.line1}</p>
                    {address.line2 && (
                      <p className="text-sm">{address.line2}</p>
                    )}
                    <p className="text-sm">
                      {[address.city, address.state, address.postal_code]
                        .filter(Boolean)
                        .join(", ")}
                    </p>
                    <p className="text-sm">{address.country}</p>
                  </div>
                  <div className="flex items-start gap-1 shrink-0">
                    {!address.is_default && (
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8"
                        onClick={() => handleSetDefault(address.id)}
                        disabled={isPending}
                        title={isArabic ? "تعيين كافتراضي" : "Set as default"}
                      >
                        <Star className="h-4 w-4" />
                      </Button>
                    )}
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8"
                      onClick={() => setEditingId(address.id)}
                      disabled={isPending}
                    >
                      <Pencil className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 text-destructive hover:text-destructive"
                      onClick={() => handleDelete(address.id)}
                      disabled={isPending}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

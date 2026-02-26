"use client";

import { useState, useTransition } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { updateProfile } from "@/actions/auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";

const profileSchema = z.object({
  full_name: z.string().min(2),
  phone: z.string().optional(),
});

type ProfileFormValues = z.infer<typeof profileSchema>;

interface ProfileFormProps {
  locale: string;
  initialValues: { full_name: string; phone?: string | null };
}

export function ProfileForm({ locale, initialValues }: ProfileFormProps) {
  const isArabic = locale === "ar";
  const [isPending, startTransition] = useTransition();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ProfileFormValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      full_name: initialValues.full_name ?? "",
      phone: initialValues.phone ?? "",
    },
  });

  const onSubmit = (values: ProfileFormValues) => {
    startTransition(async () => {
      const result = await updateProfile(values);
      if (result.success) {
        toast.success(isArabic ? "تم تحديث الملف الشخصي" : "Profile updated");
      } else {
        toast.error(
          result.error ?? (isArabic ? "حدث خطأ" : "Something went wrong"),
        );
      }
    });
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 max-w-md">
      <div className="space-y-1.5">
        <Label htmlFor="full_name">
          {isArabic ? "الاسم الكامل" : "Full Name"}
        </Label>
        <Input id="full_name" {...register("full_name")} />
        {errors.full_name && (
          <p className="text-sm text-destructive">{errors.full_name.message}</p>
        )}
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="phone">
          {isArabic ? "رقم الهاتف" : "Phone Number"}
        </Label>
        <Input id="phone" type="tel" {...register("phone")} />
      </div>
      <Button type="submit" disabled={isPending}>
        {isPending
          ? isArabic
            ? "جاري الحفظ..."
            : "Saving..."
          : isArabic
            ? "حفظ التغييرات"
            : "Save Changes"}
      </Button>
    </form>
  );
}

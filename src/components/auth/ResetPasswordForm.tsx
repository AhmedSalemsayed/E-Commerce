"use client";

import { useState, useTransition } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { resetPassword } from "@/actions/auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Eye, EyeOff, CheckCircle } from "lucide-react";
import { toast } from "sonner";

const schema = z
  .object({
    password: z.string().min(8, "Password must be at least 8 characters"),
    confirmPassword: z.string(),
  })
  .refine((d) => d.password === d.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

interface ResetPasswordFormProps {
  locale: string;
}

export function ResetPasswordForm({ locale }: ResetPasswordFormProps) {
  const isArabic = locale === "ar";
  const [showPassword, setShowPassword] = useState(false);
  const [done, setDone] = useState(false);
  const [isPending, startTransition] = useTransition();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<z.infer<typeof schema>>({
    resolver: zodResolver(schema),
  });

  const onSubmit = (values: z.infer<typeof schema>) => {
    startTransition(async () => {
      const result = await resetPassword(
        values.password,
        values.confirmPassword,
      );
      if (result.success) {
        setDone(true);
      } else {
        toast.error(
          result.error ?? (isArabic ? "حدث خطأ" : "Something went wrong"),
        );
      }
    });
  };

  if (done) {
    return (
      <div className="text-center space-y-3">
        <div className="flex justify-center">
          <div className="rounded-full bg-green-100 p-3">
            <CheckCircle className="h-8 w-8 text-green-500" />
          </div>
        </div>
        <p className="font-semibold">
          {isArabic
            ? "تم تغيير كلمة المرور بنجاح!"
            : "Password changed successfully!"}
        </p>
        <a
          href={`/${locale}/login`}
          className="text-sm text-primary hover:underline block"
        >
          {isArabic ? "تسجيل الدخول" : "Sign in"}
        </a>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div className="space-y-1.5">
        <Label htmlFor="password">
          {isArabic ? "كلمة المرور الجديدة" : "New Password"}
        </Label>
        <div className="relative">
          <Input
            id="password"
            type={showPassword ? "text" : "password"}
            {...register("password")}
            className="pe-10"
          />
          <button
            type="button"
            onClick={() => setShowPassword((v) => !v)}
            className="absolute end-3 top-1/2 -translate-y-1/2 text-muted-foreground"
          >
            {showPassword ? (
              <EyeOff className="h-4 w-4" />
            ) : (
              <Eye className="h-4 w-4" />
            )}
          </button>
        </div>
        {errors.password && (
          <p className="text-sm text-destructive">{errors.password.message}</p>
        )}
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="confirmPassword">
          {isArabic ? "تأكيد كلمة المرور" : "Confirm Password"}
        </Label>
        <Input
          id="confirmPassword"
          type={showPassword ? "text" : "password"}
          {...register("confirmPassword")}
        />
        {errors.confirmPassword && (
          <p className="text-sm text-destructive">
            {errors.confirmPassword.message}
          </p>
        )}
      </div>
      <Button type="submit" className="w-full" disabled={isPending}>
        {isPending
          ? isArabic
            ? "جاري التغيير..."
            : "Updating..."
          : isArabic
            ? "تغيير كلمة المرور"
            : "Reset Password"}
      </Button>
    </form>
  );
}

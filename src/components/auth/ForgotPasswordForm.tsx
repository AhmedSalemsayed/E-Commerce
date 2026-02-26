"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { Loader2, CheckCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { forgotPassword } from "@/actions/auth";

interface ForgotPasswordFormProps {
  locale: string;
  translations: {
    title: string;
    subtitle: string;
    email: string;
    submit: string;
    backToLogin: string;
    checkEmail: string;
    emailPlaceholder: string;
  };
}

export function ForgotPasswordForm({
  locale,
  translations: t,
}: ForgotPasswordFormProps) {
  const [email, setEmail] = useState("");
  const [serverError, setServerError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [isPending, startTransition] = useTransition();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setServerError(null);
    startTransition(async () => {
      const result = await forgotPassword(email, locale);
      if (result.success) {
        setSuccess(true);
      } else {
        setServerError(result.error ?? "An error occurred");
      }
    });
  };

  if (success) {
    return (
      <Card className="w-full max-w-md mx-auto">
        <CardContent className="pt-6">
          <div className="flex flex-col items-center gap-4 text-center py-8">
            <CheckCircle className="h-16 w-16 text-green-500" />
            <p className="text-muted-foreground">{t.checkEmail}</p>
            <Link href={`/${locale}/login`}>
              <Button variant="outline">{t.backToLogin}</Button>
            </Link>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="w-full max-w-md mx-auto">
      <CardHeader className="space-y-1">
        <CardTitle className="text-2xl text-center">{t.title}</CardTitle>
        <CardDescription className="text-center">{t.subtitle}</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          {serverError && (
            <div className="rounded-md bg-destructive/15 p-3 text-sm text-destructive">
              {serverError}
            </div>
          )}
          <div className="space-y-2">
            <Label htmlFor="email">{t.email}</Label>
            <Input
              id="email"
              type="email"
              placeholder={t.emailPlaceholder}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>
          <Button type="submit" className="w-full" disabled={isPending}>
            {isPending && <Loader2 className="h-4 w-4 animate-spin" />}
            {t.submit}
          </Button>
        </form>
        <div className="mt-4 text-center">
          <Link
            href={`/${locale}/login`}
            className="text-sm text-muted-foreground hover:text-primary underline-offset-4 hover:underline"
          >
            {t.backToLogin}
          </Link>
        </div>
      </CardContent>
    </Card>
  );
}

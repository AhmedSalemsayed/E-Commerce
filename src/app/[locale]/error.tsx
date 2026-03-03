"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { Button } from "@/components/ui/button";

interface ErrorPageProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function Error({ error, reset }: ErrorPageProps) {
  const pathname = usePathname();
  const isArabic = pathname?.startsWith("/ar");

  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="min-h-[50vh] flex items-center justify-center px-4">
      <div className="text-center max-w-md">
        <h2 className="text-2xl font-bold mb-2">
          {isArabic ? "حدث خطأ ما" : "Something went wrong"}
        </h2>
        <p className="text-muted-foreground mb-6">
          {isArabic
            ? "حدث خطأ غير متوقع"
            : "An unexpected error occurred. Please try again."}
        </p>
        <div className="flex gap-3 justify-center">
          <Button onClick={reset}>
            {isArabic ? "حاول مرة أخرى" : "Try Again"}
          </Button>
          <Button
            variant="outline"
            onClick={() => (window.location.href = isArabic ? "/ar" : "/")}
          >
            {isArabic ? "الصفحة الرئيسية" : "Go Home"}
          </Button>
        </div>
      </div>
    </div>
  );
}

import Link from "next/link";
import { XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";

interface CheckoutCancelPageProps {
  params: Promise<{ locale: string }>;
}

export default async function CheckoutCancelPage({
  params,
}: CheckoutCancelPageProps) {
  const { locale } = await params;
  const isArabic = locale === "ar";

  return (
    <div className="container mx-auto px-4 py-20 text-center">
      <div className="max-w-md mx-auto">
        <div className="flex justify-center mb-6">
          <div className="rounded-full bg-red-100 p-4">
            <XCircle className="h-16 w-16 text-red-500" />
          </div>
        </div>
        <h1 className="text-3xl font-bold mb-2">
          {isArabic ? "تم إلغاء الدفع" : "Payment Cancelled"}
        </h1>
        <p className="text-muted-foreground mb-6">
          {isArabic
            ? "لم تكتمل عملية الدفع. لم يتم خصم أي مبلغ."
            : "Your payment was not completed. You have not been charged."}
        </p>
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <Link href={`/${locale}/cart`}>
            <Button variant="outline">
              {isArabic ? "العودة إلى السلة" : "Back to Cart"}
            </Button>
          </Link>
          <Link href={`/${locale}/products`}>
            <Button>{isArabic ? "مواصلة التسوق" : "Continue Shopping"}</Button>
          </Link>
        </div>
      </div>
    </div>
  );
}

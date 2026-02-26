"use client";

import { useState, useTransition } from "react";
import { updateOrderStatus } from "@/actions/admin/dashboard";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";

const allStatuses = [
  "pending",
  "confirmed",
  "processing",
  "shipped",
  "delivered",
  "cancelled",
  "refunded",
];
const statusVariant: Record<string, any> = {
  pending: "warning",
  confirmed: "success",
  processing: "secondary",
  shipped: "secondary",
  delivered: "success",
  cancelled: "destructive",
  refunded: "outline",
};

interface OrderStatusUpdaterProps {
  orderId: string;
  currentStatus: string;
  locale: string;
}

export function OrderStatusUpdater({
  orderId,
  currentStatus,
  locale,
}: OrderStatusUpdaterProps) {
  const isArabic = locale === "ar";
  const [status, setStatus] = useState(currentStatus);
  const [trackingNumber, setTrackingNumber] = useState("");
  const [isPending, startTransition] = useTransition();

  const handleUpdate = () => {
    startTransition(async () => {
      const result = await updateOrderStatus(
        orderId,
        status,
        trackingNumber || undefined,
        locale,
      );
      if (result.success) {
        toast.success(
          isArabic ? "تم تحديث حالة الطلب" : "Order status updated",
        );
      } else {
        toast.error(result.error);
      }
    });
  };

  return (
    <div className="space-y-4">
      <div className="space-y-1.5">
        <Label>{isArabic ? "الحالة" : "Status"}</Label>
        <select
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          className="w-full border rounded-md px-3 py-2 text-sm bg-background focus:outline-none focus:ring-1 focus:ring-primary"
        >
          {allStatuses.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
      </div>
      {(status === "shipped" || status === "processing") && (
        <div className="space-y-1.5">
          <Label>{isArabic ? "رقم التتبع" : "Tracking Number"}</Label>
          <Input
            value={trackingNumber}
            onChange={(e) => setTrackingNumber(e.target.value)}
            placeholder={
              isArabic ? "أدخل رقم التتبع..." : "Enter tracking number..."
            }
          />
        </div>
      )}
      <Button onClick={handleUpdate} disabled={isPending} className="w-full">
        {isPending
          ? isArabic
            ? "جاري التحديث..."
            : "Updating..."
          : isArabic
            ? "تحديث الحالة"
            : "Update Status"}
      </Button>
      <div className="pt-2">
        <p className="text-xs text-muted-foreground mb-2">
          {isArabic ? "الحالة الحالية:" : "Current status:"}
        </p>
        <Badge variant={statusVariant[currentStatus] ?? "outline"}>
          {currentStatus}
        </Badge>
      </div>
    </div>
  );
}

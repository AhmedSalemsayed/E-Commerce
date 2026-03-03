/**
 * Format a price number as a localized currency string.
 * Matches the store's display format: "SAR 10.00" (en) / "10.00 ر.س" (ar).
 */
export function formatPrice(amount: number, locale?: string): string {
  const formatted = amount.toFixed(2);
  if (locale === "ar") {
    return `${formatted} ر.س`;
  }
  return `SAR ${formatted}`;
}

/**
 * Convert price to smallest currency unit for Stripe (e.g. SAR → halalas).
 */
export function toStripeAmount(amount: number): number {
  return Math.round(amount * 100);
}

/**
 * Convert Stripe amount (smallest unit) back to major unit.
 */
export function fromStripeAmount(amount: number): number {
  return amount / 100;
}

/**
 * Calculate discount amount from a coupon.
 */
export function calculateDiscount(
  subtotal: number,
  discountType: "percentage" | "fixed_amount" | "free_shipping",
  discountValue: number,
  shippingAmount: number = 0,
): number {
  switch (discountType) {
    case "percentage":
      return Math.round(subtotal * (discountValue / 100) * 100) / 100;
    case "fixed_amount":
      return Math.min(discountValue, subtotal);
    case "free_shipping":
      return shippingAmount;
    default:
      return 0;
  }
}

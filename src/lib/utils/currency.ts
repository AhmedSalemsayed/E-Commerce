/**
 * Format a price number as a localized currency string.
 */
export function formatPrice(
  amount: number,
  currency: string = "SAR",
  locale?: string,
): string {
  return new Intl.NumberFormat(locale ?? "en-SA", {
    style: "currency",
    currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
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

import type { Database } from "./database";

type Tables = Database["public"]["Tables"];

export type Profile = Tables["profiles"]["Row"];
export type Category = Tables["categories"]["Row"];
export type Product = Tables["products"]["Row"];
export type ProductImage = Tables["product_images"]["Row"];
export type ProductVariant = Tables["product_variants"]["Row"];
export type Address = Tables["addresses"]["Row"];
export type Coupon = Tables["coupons"]["Row"];
export type Order = Tables["orders"]["Row"];
export type OrderItem = Tables["order_items"]["Row"];
export type Review = Tables["reviews"]["Row"];
export type WishlistItem = Tables["wishlist_items"]["Row"];
export type SiteSetting = Tables["site_settings"]["Row"];
export type OrderStatusHistory = Tables["order_status_history"]["Row"];

export type ActionResult<T = void> = {
  success: boolean;
  data?: T;
  error?: string;
};

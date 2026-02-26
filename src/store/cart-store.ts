"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

export interface CartItem {
  productId: string;
  variantId: string;
  quantity: number;
  // Snapshot data stored locally for display — always re-validated server-side at checkout
  name_en: string;
  name_ar: string;
  variantTitle: string | null;
  price: number;
  imageUrl: string | null;
  sku: string | null;
  maxQty: number;
}

export interface AppliedCoupon {
  id: string;
  code: string;
  discountType: "percentage" | "fixed_amount" | "free_shipping";
  discountValue: number;
  minimumAmount: number | null;
}

interface CartStore {
  items: CartItem[];
  coupon: AppliedCoupon | null;

  addItem: (item: CartItem) => void;
  removeItem: (variantId: string) => void;
  updateQuantity: (variantId: string, quantity: number) => void;
  clearCart: () => void;
  applyCoupon: (coupon: AppliedCoupon) => void;
  removeCoupon: () => void;

  // Derived
  totalItems: number;
  subtotal: number;
  discountAmount: number;
  total: number;
}

export const useCartStore = create<CartStore>()(
  persist(
    (set, get) => ({
      items: [],
      coupon: null,

      addItem: (newItem) =>
        set((state) => {
          const existing = state.items.find(
            (i) => i.variantId === newItem.variantId,
          );
          if (existing) {
            return {
              items: state.items.map((i) =>
                i.variantId === newItem.variantId
                  ? {
                      ...i,
                      quantity: Math.min(
                        i.quantity + newItem.quantity,
                        i.maxQty,
                      ),
                    }
                  : i,
              ),
            };
          }
          return { items: [...state.items, newItem] };
        }),

      removeItem: (variantId) =>
        set((state) => ({
          items: state.items.filter((i) => i.variantId !== variantId),
        })),

      updateQuantity: (variantId, quantity) =>
        set((state) => {
          if (quantity <= 0) {
            return {
              items: state.items.filter((i) => i.variantId !== variantId),
            };
          }
          return {
            items: state.items.map((i) =>
              i.variantId === variantId
                ? { ...i, quantity: Math.min(quantity, i.maxQty) }
                : i,
            ),
          };
        }),

      clearCart: () => set({ items: [], coupon: null }),

      applyCoupon: (coupon) => set({ coupon }),
      removeCoupon: () => set({ coupon: null }),

      get totalItems() {
        return get().items.reduce((sum, i) => sum + i.quantity, 0);
      },

      get subtotal() {
        return get().items.reduce((sum, i) => sum + i.price * i.quantity, 0);
      },

      get discountAmount() {
        const { coupon, subtotal } = get();
        if (!coupon) return 0;
        if (coupon.minimumAmount && subtotal < coupon.minimumAmount) return 0;
        switch (coupon.discountType) {
          case "percentage":
            return (
              Math.round(subtotal * (coupon.discountValue / 100) * 100) / 100
            );
          case "fixed_amount":
            return Math.min(coupon.discountValue, subtotal);
          case "free_shipping":
            return 0; // handled separately in checkout
          default:
            return 0;
        }
      },

      get total() {
        const { subtotal, discountAmount } = get();
        return Math.max(0, subtotal - discountAmount);
      },
    }),
    {
      name: "cart-storage",
      partialize: (state) => ({ items: state.items, coupon: state.coupon }),
    },
  ),
);

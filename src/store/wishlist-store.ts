"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

interface WishlistStore {
  productIds: string[];
  toggleItem: (productId: string) => void;
  isWishlisted: (productId: string) => boolean;
  setItems: (ids: string[]) => void;
}

export const useWishlistStore = create<WishlistStore>()(
  persist(
    (set, get) => ({
      productIds: [],

      toggleItem: (productId) =>
        set((state) => ({
          productIds: state.productIds.includes(productId)
            ? state.productIds.filter((id) => id !== productId)
            : [...state.productIds, productId],
        })),

      isWishlisted: (productId) => get().productIds.includes(productId),

      setItems: (ids) => set({ productIds: ids }),
    }),
    {
      name: "wishlist-storage",
    },
  ),
);

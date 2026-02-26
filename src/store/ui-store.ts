"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

interface UIStore {
  isCartOpen: boolean;
  isSearchOpen: boolean;
  isMobileMenuOpen: boolean;
  setCartOpen: (open: boolean) => void;
  setSearchOpen: (open: boolean) => void;
  setMobileMenuOpen: (open: boolean) => void;
  toggleCart: () => void;
}

export const useUIStore = create<UIStore>()((set, get) => ({
  isCartOpen: false,
  isSearchOpen: false,
  isMobileMenuOpen: false,

  setCartOpen: (open) => set({ isCartOpen: open }),
  setSearchOpen: (open) => set({ isSearchOpen: open }),
  setMobileMenuOpen: (open) => set({ isMobileMenuOpen: open }),
  toggleCart: () => set({ isCartOpen: !get().isCartOpen }),
}));

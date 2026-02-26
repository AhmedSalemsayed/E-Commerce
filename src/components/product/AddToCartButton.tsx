"use client";

import { useState, useTransition } from "react";
import { ShoppingCart, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useCartStore, type CartItem } from "@/store/cart-store";
import { useUIStore } from "@/store/ui-store";
import { toast } from "sonner";

interface AddToCartButtonProps {
  product: {
    id: string;
    name_en: string;
    name_ar: string;
  };
  selectedVariant: {
    id: string;
    title: string | null;
    price: number | null;
    inventory_qty: number;
    image_url: string | null;
    sku: string | null;
  } | null;
  basePrice: number;
  primaryImageUrl: string | null;
  locale: string;
  translations: {
    addToCart: string;
    outOfStock: string;
    selectVariant: string;
    addedToCart: string;
    viewCart: string;
  };
}

export function AddToCartButton({
  product,
  selectedVariant,
  basePrice,
  primaryImageUrl,
  locale,
  translations: t,
}: AddToCartButtonProps) {
  const addItem = useCartStore((s) => s.addItem);
  const setCartOpen = useUIStore((s) => s.setCartOpen);
  const [isPending, startTransition] = useTransition();

  const isOutOfStock = selectedVariant
    ? selectedVariant.inventory_qty <= 0
    : false;
  const price = selectedVariant?.price ?? basePrice;

  const handleAddToCart = () => {
    if (!selectedVariant) {
      toast.error(t.selectVariant);
      return;
    }
    if (isOutOfStock) return;

    startTransition(() => {
      const cartItem: CartItem = {
        productId: product.id,
        variantId: selectedVariant.id,
        quantity: 1,
        name_en: product.name_en,
        name_ar: product.name_ar,
        variantTitle: selectedVariant.title,
        price,
        imageUrl: selectedVariant.image_url ?? primaryImageUrl,
        sku: selectedVariant.sku,
        maxQty: selectedVariant.inventory_qty,
      };
      addItem(cartItem);
      toast.success(t.addedToCart, {
        action: {
          label: t.viewCart,
          onClick: () => setCartOpen(true),
        },
      });
    });
  };

  return (
    <Button
      size="lg"
      className="w-full gap-2"
      onClick={handleAddToCart}
      disabled={isPending || isOutOfStock}
    >
      {isPending ? (
        <Loader2 className="h-5 w-5 animate-spin" />
      ) : (
        <ShoppingCart className="h-5 w-5" />
      )}
      {isOutOfStock ? t.outOfStock : t.addToCart}
    </Button>
  );
}

"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { Heart, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useWishlistStore } from "@/store/wishlist-store";
import { addToWishlist, removeFromWishlist } from "@/actions/wishlist";
import { toast } from "sonner";

interface WishlistButtonProps {
  productId: string;
  locale: string;
  isAuthenticated: boolean;
  translations: {
    add: string;
    remove: string;
    loginRequired: string;
  };
}

export function WishlistButton({
  productId,
  locale,
  isAuthenticated,
  translations: t,
}: WishlistButtonProps) {
  const router = useRouter();
  const productIds = useWishlistStore((s) => s.productIds);
  const toggleItem = useWishlistStore((s) => s.toggleItem);
  const [isPending, startTransition] = useTransition();

  const isWishlisted = productIds.includes(productId);

  const handleToggle = () => {
    if (!isAuthenticated) {
      toast.error(t.loginRequired);
      router.push(`/${locale}/login`);
      return;
    }

    // Optimistic update
    toggleItem(productId);

    startTransition(async () => {
      const result = isWishlisted
        ? await removeFromWishlist(productId, locale)
        : await addToWishlist(productId, locale);

      if (!result.success) {
        // Revert optimistic update on failure
        toggleItem(productId);
        toast.error(result.error);
      } else {
        toast.success(isWishlisted ? t.remove : t.add);
      }
    });
  };

  return (
    <Button
      variant="outline"
      size="lg"
      className="w-full gap-2"
      onClick={handleToggle}
      disabled={isPending}
    >
      {isPending ? (
        <Loader2 className="h-5 w-5 animate-spin" />
      ) : (
        <Heart
          className={`h-5 w-5 ${isWishlisted ? "fill-red-500 text-red-500" : ""}`}
        />
      )}
      {isWishlisted ? t.remove : t.add}
    </Button>
  );
}

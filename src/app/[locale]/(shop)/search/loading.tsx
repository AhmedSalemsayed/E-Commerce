import { Skeleton } from "@/components/ui/skeleton";
import { ProductCardSkeleton } from "@/components/skeletons";

export default function SearchLoading() {
  return (
    <div className="container mx-auto px-4 py-8">
      {/* Search bar */}
      <div className="max-w-lg mx-auto mb-8">
        <Skeleton className="h-10 w-full rounded-lg" />
      </div>
      {/* Results heading */}
      <div className="mb-6">
        <Skeleton className="h-6 w-64" />
        <Skeleton className="h-4 w-20 mt-1" />
      </div>
      {/* Results grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
        {Array.from({ length: 8 }).map((_, i) => (
          <ProductCardSkeleton key={i} />
        ))}
      </div>
    </div>
  );
}

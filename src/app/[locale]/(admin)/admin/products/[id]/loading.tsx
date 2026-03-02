import { Skeleton } from "@/components/ui/skeleton";
import { FormFieldSkeleton } from "@/components/skeletons";

export default function AdminProductEditLoading() {
  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <Skeleton className="h-8 w-40" />
        <Skeleton className="h-4 w-56 mt-1" />
      </div>
      <div className="border rounded-lg bg-card p-6 space-y-6">
        {Array.from({ length: 8 }).map((_, i) => (
          <FormFieldSkeleton key={i} />
        ))}
        <Skeleton className="h-10 w-28 rounded-md" />
      </div>
    </div>
  );
}

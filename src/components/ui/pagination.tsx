import Link from "next/link";
import { Button } from "@/components/ui/button";

interface PaginationProps {
  currentPage: number;
  totalPages: number;
  buildHref: (page: number) => string;
  maxVisible?: number;
}

export function Pagination({
  currentPage,
  totalPages,
  buildHref,
  maxVisible = 10,
}: PaginationProps) {
  if (totalPages <= 1) return null;

  const pages = Array.from(
    { length: Math.min(totalPages, maxVisible) },
    (_, i) => i + 1,
  );

  return (
    <nav aria-label="Pagination" className="flex justify-center gap-2">
      {pages.map((p) => (
        <Button
          key={p}
          asChild
          variant={p === currentPage ? "default" : "outline"}
          size="sm"
          className="w-9 h-9"
        >
          <Link
            href={buildHref(p)}
            aria-current={p === currentPage ? "page" : undefined}
          >
            {p}
          </Link>
        </Button>
      ))}
    </nav>
  );
}

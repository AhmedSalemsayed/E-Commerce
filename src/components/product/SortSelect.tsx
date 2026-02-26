"use client";

import { useRouter, useSearchParams } from "next/navigation";

interface SortSelectProps {
  defaultValue: string;
  options: { value: string; label: string }[];
}

export function SortSelect({ defaultValue, options }: SortSelectProps) {
  const router = useRouter();
  const searchParams = useSearchParams();

  return (
    <select
      className="text-sm border rounded-md px-2 py-1.5 bg-background focus:outline-none focus:ring-2 focus:ring-ring"
      defaultValue={defaultValue}
      onChange={(e) => {
        const params = new URLSearchParams(searchParams.toString());
        params.set("sort", e.target.value);
        router.push(`?${params.toString()}`);
      }}
    >
      {options.map((opt) => (
        <option key={opt.value} value={opt.value}>
          {opt.label}
        </option>
      ))}
    </select>
  );
}

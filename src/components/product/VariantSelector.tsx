"use client";

interface VariantSelectorProps {
  variants: { id: string; option1_value: string | null }[];
  optionName: string;
  label: string;
}

export function VariantSelector({
  variants,
  optionName,
  label,
}: VariantSelectorProps) {
  return (
    <div>
      <div className="space-y-3">
        <p className="font-medium text-sm">{label}</p>
        <div
          className="flex flex-wrap gap-2"
          role="radiogroup"
          aria-label={optionName}
        >
          {variants.map((variant) => (
            <button
              key={variant.id}
              type="button"
              role="radio"
              aria-checked={false}
              className="px-4 py-2 border rounded-md text-sm font-medium cursor-pointer hover:border-primary hover:bg-primary/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring transition-colors motion-reduce:transition-none"
            >
              {variant.option1_value}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

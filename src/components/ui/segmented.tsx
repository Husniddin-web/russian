"use client";

import { cn } from "@/lib/utils";

export function Segmented<T extends string>({
  value,
  options,
  onChange,
  size = "md",
  className,
  ariaLabel,
}: {
  value: T;
  options: { value: T; label: React.ReactNode }[];
  onChange: (v: T) => void;
  size?: "sm" | "md";
  className?: string;
  ariaLabel?: string;
}) {
  return (
    <div role="radiogroup" aria-label={ariaLabel} className={cn("inline-flex rounded-lg border border-border bg-subtle p-0.5", className)}>
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          role="radio"
          aria-checked={o.value === value}
          onClick={() => onChange(o.value)}
          className={cn(
            "flex items-center gap-1.5 rounded-md px-3 font-medium transition-colors [&_svg]:size-4",
            size === "sm" ? "h-7 text-xs" : "h-8 text-sm",
            o.value === value ? "bg-surface text-heading shadow-[0_0_0_1px_var(--color-border)]" : "text-muted hover:text-heading",
          )}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

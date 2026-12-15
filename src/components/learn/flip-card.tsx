"use client";

import { RotateCw } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * 3D aylanadigan kartochka. Ikkala tomoni bir xil katakda turadi, shuning uchun
 * balandlik kattaroq tomonga moslashadi. Bosish yoki Enter/Space bilan aylanadi.
 */
export function FlipCard({
  flipped,
  onFlip,
  front,
  back,
  label,
  hint,
  className,
  faceClassName,
}: {
  flipped: boolean;
  onFlip: () => void;
  front: React.ReactNode;
  back: React.ReactNode;
  label: string;
  hint?: string;
  className?: string;
  faceClassName?: string;
}) {
  const face = cn(
    "flip-face relative flex flex-col items-center justify-center rounded-2xl border bg-surface p-6 text-center shadow-[0_1px_2px_rgb(15_23_42/0.04)]",
    faceClassName,
  );
  return (
    <div
      role="button"
      tabIndex={0}
      aria-pressed={flipped}
      aria-label={label}
      data-flipped={flipped}
      onClick={onFlip}
      onKeyDown={(e) => {
        if (e.target !== e.currentTarget) return;
        if (e.key === " " || e.key === "Enter") {
          e.preventDefault();
          onFlip();
        }
      }}
      className={cn("flip-scene group cursor-pointer select-none rounded-2xl outline-none focus-visible:ring-2 focus-visible:ring-primary", className)}
    >
      <div className="flip-inner h-full">
        <div className={cn(face, "border-border group-hover:border-border-strong")} aria-hidden={flipped}>
          {front}
          {hint && (
            <span className="mt-auto flex items-center gap-1.5 pt-5 text-xs text-muted">
              <RotateCw className="size-3.5" /> {hint}
            </span>
          )}
        </div>
        <div className={cn(face, "flip-back border-primary/30")} aria-hidden={!flipped}>
          {back}
        </div>
      </div>
    </div>
  );
}

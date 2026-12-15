"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";
import type { ChartPoint } from "@/types/api";

/** Bitta qatorli oddiy ustunli diagramma: hover'da qiymat, nol chizig'i, ingichka ustunlar. */
export function BarChart({ data, unit = "", height = 160, labelEvery = 1 }: { data: ChartPoint[]; unit?: string; height?: number; labelEvery?: number }) {
  const t = useTranslations("statistics");
  const [hover, setHover] = useState<number | null>(null);
  const max = Math.max(1, ...data.map((d) => d.value));
  const total = data.reduce((s, d) => s + d.value, 0);

  return (
    <figure className="flex flex-col gap-2">
      <div className="relative" style={{ height }}>
        <div className="pointer-events-none absolute inset-x-0 top-0 border-t border-dashed border-border" />
        <span className="pointer-events-none absolute right-0 top-0 -translate-y-full pb-0.5 text-[11px] text-muted">{max}</span>
        <div className="absolute inset-0 flex items-end gap-[2px] border-b border-border-strong" role="img" aria-label={t("chartTotal", { total })}>
          {data.map((d, i) => (
            <div
              key={d.label}
              className="relative flex h-full flex-1 items-end"
              onMouseEnter={() => setHover(i)}
              onMouseLeave={() => setHover(null)}
            >
              <div
                className="w-full rounded-t-[4px] bg-primary transition-opacity"
                style={{ height: `${(d.value / max) * 100}%`, minHeight: d.value ? 2 : 0, opacity: hover === null || hover === i ? 1 : 0.45 }}
              />
              {hover === i && (
                <div className="absolute bottom-full left-1/2 z-10 mb-1 -translate-x-1/2 whitespace-nowrap rounded-md border border-border bg-surface px-2 py-1 text-xs text-heading">
                  <span className="text-muted">{d.label}: </span>
                  <span className="font-semibold">
                    {d.value} {unit}
                  </span>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
      <div className="flex gap-[2px] text-[10px] text-muted">
        {data.map((d, i) => (
          <span key={d.label} className="flex-1 truncate text-center">
            {i % labelEvery === 0 ? d.label : ""}
          </span>
        ))}
      </div>
    </figure>
  );
}

"use client";

import { BookOpen, CheckCircle2, Search } from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";
import { DifficultyBadge } from "@/components/learn/badges";
import { PageHeader } from "@/components/layout/page-header";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Segmented } from "@/components/ui/segmented";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState, ErrorState } from "@/components/ui/state";
import { LEARNING_STATUS_LABELS } from "@/lib/labels";
import type { Category, GrammarTopic } from "@/types/content";
import { useContentList } from "../learn/hooks";

export function GrammarList() {
  const [q, setQ] = useState("");
  const [status, setStatus] = useState<"" | "new" | "learning" | "learned">("");
  const topics = useContentList<GrammarTopic>("grammar", { pageSize: 100, sort: "order", status });
  const categories = useContentList<Category>("categories", { type: "grammar", pageSize: 100 });

  const groups = useMemo(() => {
    const items = (topics.data?.items ?? []).filter((t) => {
      if (!q) return true;
      const s = q.toLowerCase();
      return [t.titleUz, t.titleRu, t.shortExplanation].some((x) => x?.toLowerCase().includes(s));
    });
    const cats = categories.data?.items ?? [];
    const byCat = cats
      .map((c) => ({ id: c.id, name: c.name, nameRu: c.nameRu, items: items.filter((t) => t.category?.id === c.id) }))
      .filter((g) => g.items.length);
    const other = items.filter((t) => !t.category || !cats.some((c) => c.id === t.category?.id));
    if (other.length) byCat.push({ id: "other", name: "Boshqa mavzular", nameRu: "", items: other });
    return byCat;
  }, [topics.data, categories.data, q]);

  const total = topics.data?.total ?? 0;
  const learned = topics.data?.items.filter((t) => t.status === "learned").length ?? 0;

  return (
    <>
      <PageHeader title="Grammatika" description="Rus tili grammatikasi mavzular bo'yicha. Har bir mavzuda qoida, misol va jadvallar bor." />
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted" />
          <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Mavzuni qidiring..." className="pl-9" />
        </div>
        <Segmented
          ariaLabel="Holat"
          value={status || "all"}
          onChange={(v) => setStatus(v === "all" ? "" : (v as typeof status))}
          options={[
            { value: "all", label: "Hammasi" },
            { value: "new", label: "Yangi" },
            { value: "learning", label: "O'rganilmoqda" },
            { value: "learned", label: "O'rganilgan" },
          ]}
        />
      </div>

      {topics.isPending || categories.isPending ? (
        <div className="grid gap-3 sm:grid-cols-2">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-28 rounded-(--radius-card)" />
          ))}
        </div>
      ) : topics.isError ? (
        <ErrorState message={topics.error.message} onRetry={() => topics.refetch()} />
      ) : groups.length === 0 ? (
        <Card>
          <EmptyState
            icon={BookOpen}
            title={q || status ? "Hech narsa topilmadi" : "Grammatika mavzulari hali qo'shilmagan"}
            description={q || status ? "Qidiruvni o'zgartiring." : "Mavzularni admin panel orqali qo'shing yoki JSON import qiling."}
          />
        </Card>
      ) : (
        <div className="flex flex-col gap-8">
          {!status && !q && (
            <p className="text-sm text-muted">
              {total} ta mavzudan {learned} tasi o&apos;rganilgan
            </p>
          )}
          {groups.map((g) => (
            <section key={g.id}>
              <h2 className="mb-3 text-base font-semibold">
                {g.name} {g.nameRu && <span lang="ru" className="font-normal text-muted">({g.nameRu})</span>}
              </h2>
              <div className="grid gap-3 sm:grid-cols-2">
                {g.items.map((t) => (
                  <Link key={t.id} href={`/grammar/${t.slug}`}>
                    <Card className="flex h-full flex-col gap-2 p-4 transition-colors hover:border-border-strong">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <h3 className="font-semibold">{t.titleUz}</h3>
                          {t.titleRu && (
                            <p lang="ru" className="text-sm text-muted">
                              {t.titleRu}
                            </p>
                          )}
                        </div>
                        {t.status === "learned" && <CheckCircle2 className="size-5 shrink-0 text-primary" aria-label="O'rganilgan" />}
                      </div>
                      {t.shortExplanation && <p className="line-clamp-2 text-sm">{t.shortExplanation}</p>}
                      <div className="mt-auto flex items-center gap-2 pt-1 text-xs text-muted">
                        <DifficultyBadge value={t.difficulty} />
                        {t.status !== "new" && <span>{LEARNING_STATUS_LABELS[t.status]}</span>}
                      </div>
                    </Card>
                  </Link>
                ))}
              </div>
            </section>
          ))}
        </div>
      )}
    </>
  );
}

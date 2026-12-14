"use client";

import { CheckCircle2, ChevronRight, GraduationCap } from "lucide-react";
import Link from "next/link";
import { PageHeader } from "@/components/layout/page-header";
import { Card } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState, ErrorState } from "@/components/ui/state";
import { LEVEL_LABELS, LEVELS } from "@/lib/constants";
import { cn } from "@/lib/utils";
import type { Lesson } from "@/types/content";
import { useContentList } from "../learn/hooks";

export function LessonsList() {
  const { data, isPending, isError, error, refetch } = useContentList<Lesson>("lessons", { pageSize: 100, sort: "order" });
  const lessons = data?.items ?? [];
  const next = lessons.find((l) => !l.completedAt);

  return (
    <>
      <PageHeader title="Darslar" description="A0 dan B2 gacha bosqichma-bosqich o'quv yo'li. Darslarni tartib bilan o'ting." />
      {isPending ? (
        <div className="flex flex-col gap-3">
          {Array.from({ length: 5 }).map((_, i) => (
            <Skeleton key={i} className="h-16 rounded-(--radius-card)" />
          ))}
        </div>
      ) : isError ? (
        <ErrorState message={error.message} onRetry={() => refetch()} />
      ) : lessons.length === 0 ? (
        <Card>
          <EmptyState icon={GraduationCap} title="Darslar hali qo'shilmagan" description="Darslarni admin panel orqali qo'shing yoki JSON import qiling." />
        </Card>
      ) : (
        <div className="flex flex-col gap-8">
          {LEVELS.map((level) => {
            const items = lessons.filter((l) => l.level === level);
            if (!items.length) return null;
            const done = items.filter((l) => l.completedAt).length;
            return (
              <section key={level}>
                <div className="mb-3 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                  <h2 className="text-base font-semibold">{LEVEL_LABELS[level]}</h2>
                  <div className="flex items-center gap-3 text-sm text-muted sm:w-64">
                    <Progress value={(done / items.length) * 100} label={`${level} progress`} />
                    <span className="shrink-0">
                      {done}/{items.length}
                    </span>
                  </div>
                </div>
                <Card>
                  <ol className="divide-y divide-border">
                    {items.map((l, i) => (
                      <li key={l.id}>
                        <Link href={`/lessons/${l.slug}`} className="flex items-center gap-4 px-4 py-3.5 hover:bg-subtle/60">
                          <span
                            className={cn(
                              "flex size-8 shrink-0 items-center justify-center rounded-lg text-sm font-semibold",
                              l.completedAt ? "bg-primary text-white" : next?.id === l.id ? "bg-primary-soft text-primary" : "bg-subtle text-muted",
                            )}
                          >
                            {l.completedAt ? <CheckCircle2 className="size-4" /> : i + 1}
                          </span>
                          <span className="min-w-0 flex-1">
                            <span className="block font-medium text-heading">{l.title}</span>
                            {l.description && <span className="block truncate text-sm text-muted">{l.description}</span>}
                          </span>
                          {next?.id === l.id && <span className="hidden text-xs font-medium text-primary sm:inline">Keyingi dars</span>}
                          <ChevronRight className="size-4 shrink-0 text-muted" />
                        </Link>
                      </li>
                    ))}
                  </ol>
                </Card>
              </section>
            );
          })}
        </div>
      )}
    </>
  );
}

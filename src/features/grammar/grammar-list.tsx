"use client";

import { ArrowRight, BookOpen, CheckCircle2, CircleDashed, Search } from "lucide-react";
import { useTranslations } from "next-intl";
import { useMemo, useState } from "react";
import { PageHeader } from "@/components/layout/page-header";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Segmented } from "@/components/ui/segmented";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState, ErrorState } from "@/components/ui/state";
import { Link } from "@/i18n/navigation";
import type { LearningStatus } from "@/lib/constants";
import { cn } from "@/lib/utils";
import type { GrammarTopic, Lesson } from "@/types/content";
import { useContentList } from "../learn/hooks";

type Group = { key: string; number: number | null; title: string; slug: string | null; items: GrammarTopic[] };

export function StatusMark({ status }: { status: LearningStatus }) {
  const t = useTranslations("labels.status");
  if (status === "new") return null;
  const Icon = status === "learned" ? CheckCircle2 : CircleDashed;
  return (
    <span className={cn("inline-flex items-center gap-1 text-xs font-medium", status === "learned" ? "text-primary" : "text-muted")}>
      <Icon className="size-3.5" /> {t(status)}
    </span>
  );
}

/** Bir xil ko'rinishdagi grammatika kartochkasi: raqam, sarlavha, qisqa izoh, holat. */
export function GrammarCard({ topic, index }: { topic: GrammarTopic; index: string }) {
  const td = useTranslations("labels.difficulty");
  return (
    <Link href={`/grammar/${topic.slug}`} className="group block h-full">
      <Card className="flex h-full flex-col gap-3 rounded-2xl p-5 transition-all duration-200 group-hover:-translate-y-0.5 group-hover:border-primary/40 group-hover:shadow-[0_8px_24px_-12px_rgb(37_99_235/0.35)]">
        <div className="flex items-start gap-3">
          <span className="flex h-7 min-w-7 shrink-0 items-center justify-center rounded-lg bg-primary-soft px-1.5 text-xs font-semibold tabular-nums text-primary">
            {index}
          </span>
          <div className="min-w-0">
            <h3 className="font-semibold leading-snug">{topic.titleUz}</h3>
            {topic.titleRu && (
              <p lang="ru" className="mt-0.5 text-sm text-muted">
                {topic.titleRu}
              </p>
            )}
          </div>
        </div>
        {topic.shortExplanation && <p className="line-clamp-2 text-sm leading-relaxed">{topic.shortExplanation}</p>}
        <div className="mt-auto flex items-center gap-3 border-t border-border pt-3 text-xs text-muted">
          <span>{td(topic.difficulty)}</span>
          <StatusMark status={topic.status} />
          <ArrowRight className="ml-auto size-4 transition-transform group-hover:translate-x-0.5 group-hover:text-primary" />
        </div>
      </Card>
    </Link>
  );
}

export function GrammarList() {
  const t = useTranslations("grammar");
  const tc = useTranslations("common");
  const ts = useTranslations("labels.status");
  const [q, setQ] = useState("");
  const [status, setStatus] = useState<"" | LearningStatus>("");
  const topics = useContentList<GrammarTopic>("grammar", { pageSize: 100, sort: "order", status });
  const lessons = useContentList<Lesson>("lessons", { pageSize: 100, sort: "order" });

  // Mavzularni darslar tartibida guruhlash: 1-dars, 2-dars, ... keyin qo'shimchalar.
  const groups = useMemo<Group[]>(() => {
    const s = q.toLowerCase();
    const items = (topics.data?.items ?? []).filter(
      (x) => !s || [x.titleUz, x.titleRu, x.shortExplanation].some((v) => v?.toLowerCase().includes(s)),
    );
    const ordered = lessons.data?.items ?? [];
    const result: Group[] = ordered
      .map((l, i) => ({ key: l.id, number: i + 1, title: l.title, slug: l.slug, items: items.filter((x) => x.lesson?.id === l.id) }))
      .filter((g) => g.items.length);
    const extra = items.filter((x) => !x.lesson || !ordered.some((l) => l.id === x.lesson?.id));
    if (extra.length) result.push({ key: "extra", number: null, title: t("extra"), slug: null, items: extra });
    return result;
  }, [topics.data, lessons.data, q, t]);

  const total = topics.data?.total ?? 0;
  const learned = topics.data?.items.filter((x) => x.status === "learned").length ?? 0;
  const filtered = !!q || !!status;

  return (
    <>
      <PageHeader title={t("title")} description={t("subtitle")} />
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted" />
          <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder={t("search")} className="pl-9" />
        </div>
        <Segmented
          ariaLabel={t("statusFilter")}
          value={status || "all"}
          onChange={(v) => setStatus(v === "all" ? "" : (v as LearningStatus))}
          options={[
            { value: "all", label: tc("all") },
            { value: "new", label: ts("new") },
            { value: "learning", label: ts("learning") },
            { value: "learned", label: ts("learned") },
          ]}
        />
      </div>

      {topics.isPending || lessons.isPending ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-40 rounded-2xl" />
          ))}
        </div>
      ) : topics.isError ? (
        <ErrorState message={topics.error.message} onRetry={() => topics.refetch()} />
      ) : groups.length === 0 ? (
        <Card>
          <EmptyState
            icon={BookOpen}
            title={filtered ? tc("nothingFound") : t("empty")}
            description={filtered ? tc("changeFilters") : tc("addedByAdmin")}
          />
        </Card>
      ) : (
        <div className="flex flex-col gap-10">
          {!filtered && <p className="-mt-2 text-sm text-muted">{t("progress", { total, learned })}</p>}
          {groups.map((g) => (
            <section key={g.key} className="animate-rise">
              <div className="mb-4 flex items-center gap-3">
                <span
                  className={cn(
                    "flex size-9 shrink-0 items-center justify-center rounded-xl text-sm font-semibold",
                    g.number ? "bg-primary text-white" : "bg-subtle text-muted",
                  )}
                >
                  {g.number ?? "+"}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-medium uppercase tracking-wide text-muted">
                    {g.number ? tc("lessonN", { n: g.number }) : t("extraHint")}
                  </p>
                  <h2 className="truncate text-base font-semibold">{g.title}</h2>
                </div>
                {g.slug && (
                  <Link href={`/lessons/${g.slug}`} className="hidden shrink-0 text-sm font-medium text-primary hover:underline sm:inline">
                    {t("goLesson")} →
                  </Link>
                )}
              </div>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {g.items.map((topic, i) => (
                  <GrammarCard key={topic.id} topic={topic} index={g.number ? `${g.number}.${i + 1}` : String(i + 1)} />
                ))}
              </div>
            </section>
          ))}
        </div>
      )}
    </>
  );
}

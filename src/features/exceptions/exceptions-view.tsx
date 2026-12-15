"use client";

import { Brain, ChevronDown, FileWarning, GraduationCap, Lightbulb, Search } from "lucide-react";
import { useTranslations } from "next-intl";
import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { ExampleList } from "@/components/learn/examples";
import { PageHeader } from "@/components/layout/page-header";
import { buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Pagination } from "@/components/ui/pagination";
import { Select } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState, ErrorState } from "@/components/ui/state";
import { Link } from "@/i18n/navigation";
import { EXCEPTION_STATUSES } from "@/lib/constants";
import { cn } from "@/lib/utils";
import type { GrammarExceptionItem, Lesson } from "@/types/content";
import { useContentList } from "../learn/hooks";
import { ExceptionStatusControl } from "./status-control";

function useDebounced<T>(value: T, delay = 300) {
  const [v, setV] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setV(value), delay);
    return () => clearTimeout(t);
  }, [value, delay]);
  return v;
}

const STATUS_DOT: Record<GrammarExceptionItem["status"], string> = {
  not_memorized: "bg-border-strong",
  learning: "bg-primary/50",
  memorized: "bg-primary",
};

function ExceptionCard({ item, lessonNumber, defaultOpen }: { item: GrammarExceptionItem; lessonNumber?: number; defaultOpen?: boolean }) {
  const t = useTranslations("exceptions");
  const tc = useTranslations("common");
  const te = useTranslations("labels.exceptionStatus");
  const [open, setOpen] = useState(!!defaultOpen);
  return (
    <Card id={item.id} className={cn("scroll-mt-24 rounded-2xl transition-colors", open ? "border-primary/30" : "hover:border-border-strong")}>
      <button type="button" onClick={() => setOpen((o) => !o)} aria-expanded={open} className="flex w-full items-start gap-3 p-4 text-left sm:p-5">
        <span className={cn("mt-2 size-2.5 shrink-0 rounded-full", STATUS_DOT[item.status])} title={te(item.status)} />
        <div className="min-w-0 flex-1">
          <h3 className="font-semibold leading-snug">{item.title}</h3>
          <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted">
            {item.lesson && (
              <span className="inline-flex items-center gap-1 font-medium text-primary">
                <GraduationCap className="size-3.5" />
                {lessonNumber ? tc("lessonN", { n: lessonNumber }) : item.lesson.title}
              </span>
            )}
            <span>{te(item.status)}</span>
          </div>
          {!open && item.examples.length > 0 && (
            <div className="mt-3 flex flex-wrap gap-1.5">
              {item.examples.slice(0, 4).map((e, i) => (
                <span key={i} lang="ru" className="rounded-md bg-subtle px-2 py-0.5 text-sm text-heading">
                  {e.ru}
                </span>
              ))}
            </div>
          )}
        </div>
        <ChevronDown className={cn("mt-1 size-5 shrink-0 text-muted transition-transform duration-300", open && "rotate-180")} />
      </button>
      {open && (
        <div className="flex animate-rise flex-col gap-4 border-t border-border p-4 sm:p-5">
          <ExampleList examples={item.examples} />
          {item.explanation && (
            <div>
              <p className="mb-1 text-xs font-medium uppercase tracking-wide text-muted">{t("why")}</p>
              <p className="whitespace-pre-line text-[15px]">{item.explanation}</p>
            </div>
          )}
          {item.memoryTip && (
            <div className="flex gap-3 rounded-xl bg-primary-soft p-3 text-sm text-heading">
              <Lightbulb className="size-5 shrink-0 text-primary" />
              <div>
                <p className="text-xs font-medium text-primary">{t("tip")}</p>
                <p>{item.memoryTip}</p>
              </div>
            </div>
          )}
          <div className="flex flex-wrap items-center justify-between gap-3">
            {item.grammarTopic ? (
              <Link href={`/grammar/${item.grammarTopic.slug}`} className="text-sm font-medium text-primary hover:underline">
                {tc("rule")}: {item.grammarTopic.titleUz} →
              </Link>
            ) : (
              <span />
            )}
            <ExceptionStatusControl id={item.id} value={item.status} />
          </div>
        </div>
      )}
    </Card>
  );
}

export function ExceptionsView() {
  const t = useTranslations("exceptions");
  const tc = useTranslations("common");
  const te = useTranslations("labels.exceptionStatus");
  const params = useSearchParams();
  const openId = params.get("open");
  const [q, setQ] = useState("");
  const [page, setPage] = useState(1);
  const [lesson, setLesson] = useState(params.get("lesson") ?? "");
  const [status, setStatus] = useState("");
  const search = useDebounced(q);
  const list = useContentList<GrammarExceptionItem>("exceptions", { q: search, page, pageSize: 20, lesson, status, ids: openId ?? undefined });
  const lessons = useContentList<Lesson>("lessons", { pageSize: 100, sort: "order" });
  const lessonNumber = (id?: string) => {
    const i = lessons.data?.items.findIndex((l) => l.id === id) ?? -1;
    return i >= 0 ? i + 1 : undefined;
  };
  const filtered = !!(search || lesson || status);

  return (
    <>
      <PageHeader
        title={t("title")}
        description={t("subtitle")}
        actions={
          <Link href="/exceptions/memorize" className={buttonVariants()}>
            <Brain /> {t("memorize")}
          </Link>
        }
      />
      {openId ? (
        <Link href="/exceptions" className="mb-4 inline-block text-sm text-primary hover:underline">
          ← {t("backAll")}
        </Link>
      ) : (
        <div className="mb-5 flex flex-col gap-2 sm:flex-row">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted" />
            <Input
              value={q}
              onChange={(e) => {
                setQ(e.target.value);
                setPage(1);
              }}
              placeholder={t("search")}
              className="pl-9"
            />
          </div>
          <Select value={lesson} onChange={(e) => (setLesson(e.target.value), setPage(1))} aria-label={t("lessonFilter")} className="sm:w-60">
            <option value="">{t("allLessons")}</option>
            {lessons.data?.items.map((l, i) => (
              <option key={l.id} value={l.id}>
                {tc("lessonN", { n: i + 1 })} · {l.title}
              </option>
            ))}
            <option value="none">{t("noLesson")}</option>
          </Select>
          <Select value={status} onChange={(e) => (setStatus(e.target.value), setPage(1))} aria-label={t("statusAria")} className="sm:w-44">
            <option value="">{t("anyStatus")}</option>
            {EXCEPTION_STATUSES.map((s) => (
              <option key={s} value={s}>
                {te(s)}
              </option>
            ))}
          </Select>
        </div>
      )}

      {list.isPending ? (
        <div className="grid gap-3 lg:grid-cols-2">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-28 rounded-2xl" />
          ))}
        </div>
      ) : list.isError ? (
        <ErrorState message={list.error.message} onRetry={() => list.refetch()} />
      ) : list.data.items.length === 0 ? (
        <Card>
          <EmptyState
            icon={FileWarning}
            title={filtered ? tc("nothingFound") : t("empty")}
            description={filtered ? tc("changeFilters") : tc("addedByAdmin")}
          />
        </Card>
      ) : (
        <>
          <div className="grid items-start gap-3 lg:grid-cols-2">
            {list.data.items.map((item) => (
              <ExceptionCard key={item.id} item={item} lessonNumber={lessonNumber(item.lesson?.id)} defaultOpen={item.id === openId} />
            ))}
          </div>
          <div className="mt-4">
            <Pagination page={list.data.page} totalPages={list.data.totalPages} total={list.data.total} onChange={setPage} />
          </div>
        </>
      )}
    </>
  );
}

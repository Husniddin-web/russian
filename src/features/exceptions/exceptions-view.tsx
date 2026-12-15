"use client";

import {
  Brain,
  ChevronRight,
  FileWarning,
  GraduationCap,
  Search,
} from "lucide-react";
import { useTranslations } from "next-intl";
import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { PageHeader } from "@/components/layout/page-header";
import { buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Pagination } from "@/components/ui/pagination";
import { Select } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState, ErrorState } from "@/components/ui/state";
import { Link, useRouter } from "@/i18n/navigation";
import { EXCEPTION_STATUSES } from "@/lib/constants";
import { cn } from "@/lib/utils";
import type { GrammarExceptionItem, Lesson } from "@/types/content";
import { useContentList } from "../learn/hooks";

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

function ExceptionCard({
  item,
  lessonNumber,
}: {
  item: GrammarExceptionItem;
  lessonNumber?: number;
}) {
  const tc = useTranslations("common");
  const te = useTranslations("labels.exceptionStatus");
  return (
    <Link href={`/exceptions/${item.id}`} className="group block h-full">
      <Card className="flex h-full flex-col gap-3 rounded-2xl p-4 transition-colors group-hover:border-primary/40 sm:p-5">
        <div className="flex items-start gap-3">
          <span
            className={cn(
              "mt-2 size-2.5 shrink-0 rounded-full",
              STATUS_DOT[item.status],
            )}
            title={te(item.status)}
          />
          <div className="min-w-0 flex-1">
            <h3 className="font-semibold leading-snug text-heading">
              {item.title}
            </h3>
            <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted">
              {item.lesson && (
                <span className="inline-flex items-center gap-1 font-medium text-primary">
                  <GraduationCap className="size-3.5" />
                  {lessonNumber
                    ? tc("lessonN", { n: lessonNumber })
                    : item.lesson.title}
                </span>
              )}
              <span>{te(item.status)}</span>
            </div>
          </div>
          <ChevronRight className="mt-1 size-5 shrink-0 text-muted transition-transform group-hover:translate-x-0.5 group-hover:text-primary" />
        </div>
        {item.examples.length > 0 && (
          <div className="flex flex-wrap gap-1.5 pl-5">
            {item.examples.slice(0, 3).map((e, i) => (
              <span
                key={i}
                lang="ru"
                className="rounded-md bg-subtle px-2 py-0.5 text-sm text-heading"
              >
                {e.ru}
              </span>
            ))}
          </div>
        )}
      </Card>
    </Link>
  );
}

export function ExceptionsView() {
  const t = useTranslations("exceptions");
  const tc = useTranslations("common");
  const te = useTranslations("labels.exceptionStatus");
  const params = useSearchParams();
  const router = useRouter();
  const openId = params.get("open");
  useEffect(() => {
    if (openId) router.replace(`/exceptions/${openId}`);
  }, [openId, router]);
  const [q, setQ] = useState("");
  const [page, setPage] = useState(1);
  const [lesson, setLesson] = useState(params.get("lesson") ?? "");
  const [status, setStatus] = useState("");
  const search = useDebounced(q);
  const list = useContentList<GrammarExceptionItem>("exceptions", {
    q: search,
    page,
    pageSize: 20,
    lesson,
    status,
  });
  const lessons = useContentList<Lesson>("lessons", {
    pageSize: 100,
    sort: "order",
  });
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
        <Select
          value={lesson}
          onChange={(e) => (setLesson(e.target.value), setPage(1))}
          aria-label={t("lessonFilter")}
          className="sm:w-60"
        >
          <option value="">{t("allLessons")}</option>
          {lessons.data?.items.map((l, i) => (
            <option key={l.id} value={l.id}>
              {tc("lessonN", { n: i + 1 })} · {l.title}
            </option>
          ))}
          <option value="none">{t("noLesson")}</option>
        </Select>
        <Select
          value={status}
          onChange={(e) => (setStatus(e.target.value), setPage(1))}
          aria-label={t("statusAria")}
          className="sm:w-44"
        >
          <option value="">{t("anyStatus")}</option>
          {EXCEPTION_STATUSES.map((s) => (
            <option key={s} value={s}>
              {te(s)}
            </option>
          ))}
        </Select>
      </div>

      {list.isPending ? (
        <div className="grid gap-3 lg:grid-cols-2">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-28 rounded-2xl" />
          ))}
        </div>
      ) : list.isError ? (
        <ErrorState
          message={list.error.message}
          onRetry={() => list.refetch()}
        />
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
          <div className="grid gap-3 lg:grid-cols-2">
            {list.data.items.map((item) => (
              <ExceptionCard
                key={item.id}
                item={item}
                lessonNumber={lessonNumber(item.lesson?.id)}
              />
            ))}
          </div>
          <div className="mt-4">
            <Pagination
              page={list.data.page}
              totalPages={list.data.totalPages}
              total={list.data.total}
              onChange={setPage}
            />
          </div>
        </>
      )}
    </>
  );
}

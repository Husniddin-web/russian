"use client";

import { useQuery } from "@tanstack/react-query";
import { ArrowLeft, Brain, Lightbulb } from "lucide-react";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { FlipCard } from "@/components/learn/flip-card";
import { PageHeader } from "@/components/layout/page-header";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Segmented } from "@/components/ui/segmented";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState, ErrorState } from "@/components/ui/state";
import { Link } from "@/i18n/navigation";
import { apiFetch, buildQuery } from "@/lib/api-client";
import { EXCEPTION_STATUSES, type ExceptionStatus } from "@/lib/constants";
import type { Paginated } from "@/types/api";
import type { GrammarExceptionItem } from "@/types/content";
import { learningApi, useLearningAction } from "../learn/hooks";

type Scope = "not_memorized" | "learning" | "all";

export function MemorizeSession() {
  const t = useTranslations("memorize");
  const tc = useTranslations("common");
  const tn = useTranslations("nav");
  const te = useTranslations("labels.exceptionStatus");
  const [scope, setScope] = useState<Scope>("not_memorized");
  const [index, setIndex] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const { data, isPending, isError, error, refetch } = useQuery({
    queryKey: ["memorize", scope],
    queryFn: () =>
      apiFetch<Paginated<GrammarExceptionItem>>(
        `/api/content/exceptions${buildQuery({ pageSize: 50, status: scope === "all" ? "" : scope, sort: "az" })}`,
      ),
    staleTime: Infinity,
  });
  const mark = useLearningAction(
    ({ id, status }: { id: string; status: ExceptionStatus }) =>
      learningApi.exceptionStatus(id, status),
  );

  const items = data?.items ?? [];
  const current = items[index];
  const next = (status: ExceptionStatus) => {
    mark.mutate({ id: current.id, status });
    setRevealed(false);
    setIndex((i) => i + 1);
  };

  const back = (
    <Link
      href="/exceptions"
      className={buttonVariants({ variant: "secondary" })}
    >
      <ArrowLeft /> {tn("exceptions")}
    </Link>
  );

  return (
    <>
      <PageHeader
        title={t("title")}
        description={t("subtitle")}
        actions={back}
      />
      <div className="mx-auto flex max-w-2xl flex-col gap-5">
        <Segmented
          ariaLabel={t("scope")}
          value={scope}
          onChange={(v) => {
            setScope(v);
            setIndex(0);
            setRevealed(false);
          }}
          options={[
            { value: "not_memorized", label: te("not_memorized") },
            { value: "learning", label: te("learning") },
            { value: "all", label: tc("all") },
          ]}
          className="self-start"
        />
        {isPending ? (
          <Skeleton className="h-80 rounded-2xl" />
        ) : isError ? (
          <ErrorState message={error.message} onRetry={() => refetch()} />
        ) : !current ? (
          <Card>
            <EmptyState
              icon={Brain}
              title={items.length ? t("allDone") : t("emptyList")}
              description={items.length ? t("allDoneHint") : t("emptyListHint")}
              action={
                items.length > 0 && (
                  <Button
                    onClick={() => {
                      setIndex(0);
                      refetch();
                    }}
                  >
                    {t("restart")}
                  </Button>
                )
              }
            />
          </Card>
        ) : (
          <>
            <div className="flex items-center gap-3 text-sm text-muted">
              <Progress
                value={(index / items.length) * 100}
                label={tc("progress")}
              />
              <span className="shrink-0 tabular-nums">
                {index + 1} / {items.length}
              </span>
            </div>
            <FlipCard
              key={current.id}
              flipped={revealed}
              onFlip={() => setRevealed((r) => !r)}
              label={current.title}
              hint={t("flip")}
              className="min-h-80"
              front={
                <div className="flex w-full flex-col items-center gap-4">
                  {current.grammarTopic && (
                    <p className="text-xs font-medium uppercase tracking-wide text-muted">
                      {current.grammarTopic.titleUz}
                    </p>
                  )}
                  <h2 className="text-2xl font-semibold">{current.title}</h2>
                  <ul className="flex w-full max-w-md flex-col gap-2">
                    {current.examples.map((e, i) => (
                      <li
                        key={i}
                        className="rounded-xl bg-subtle px-4 py-2 text-[15px]"
                      >
                        {e.uz || "—"}
                      </li>
                    ))}
                  </ul>
                  {!current.examples.length && (
                    <p className="text-sm text-muted">{t("recall")}</p>
                  )}
                </div>
              }
              back={
                <div className="flex w-full flex-col gap-4 text-left">
                  <h2 className="text-center text-lg font-semibold">
                    {current.title}
                  </h2>
                  <ul className="flex flex-col gap-2">
                    {current.examples.map((e, i) => (
                      <li
                        key={i}
                        className="rounded-xl border border-border px-4 py-2"
                      >
                        <p lang="ru" className="font-medium text-heading">
                          {e.ru}
                        </p>
                        {e.uz && <p className="text-sm text-muted">{e.uz}</p>}
                      </li>
                    ))}
                  </ul>
                  {current.explanation && (
                    <p className="whitespace-pre-line text-sm leading-relaxed">
                      {current.explanation}
                    </p>
                  )}
                  {current.memoryTip && (
                    <div className="flex gap-3 rounded-xl bg-primary-soft p-3 text-sm text-heading">
                      <Lightbulb className="size-5 shrink-0 text-primary" />
                      <p>{current.memoryTip}</p>
                    </div>
                  )}
                </div>
              }
            />
            <div
              className={
                revealed
                  ? "grid animate-rise grid-cols-3 gap-2"
                  : "invisible grid grid-cols-3 gap-2"
              }
              aria-hidden={!revealed}
            >
              {EXCEPTION_STATUSES.map((s) => (
                <Button
                  key={s}
                  tabIndex={revealed ? 0 : -1}
                  variant={s === "memorized" ? "primary" : "secondary"}
                  onClick={() => next(s)}
                >
                  {te(s)}
                </Button>
              ))}
            </div>
          </>
        )}
      </div>
    </>
  );
}

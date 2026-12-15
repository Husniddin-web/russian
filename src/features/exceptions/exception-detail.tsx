"use client";

import { ArrowLeft, FileWarning, GraduationCap, Lightbulb } from "lucide-react";
import { useTranslations } from "next-intl";
import { DifficultyBadge } from "@/components/learn/badges";
import { DetailSection } from "@/components/learn/detail-section";
import { ExampleList } from "@/components/learn/examples";
import { buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState, ErrorState } from "@/components/ui/state";
import { Link } from "@/i18n/navigation";
import { ClientApiError } from "@/lib/api-client";
import type { GrammarExceptionItem } from "@/types/content";
import { useContentItem } from "../learn/hooks";
import { ExceptionStatusControl } from "./status-control";

export function ExceptionDetail({ id }: { id: string }) {
  const t = useTranslations("exceptions");
  const tc = useTranslations("common");
  const {
    data: item,
    isPending,
    isError,
    error,
    refetch,
  } = useContentItem<GrammarExceptionItem>("exceptions", id);

  const back = (
    <Link
      href="/exceptions"
      className="mb-6 inline-flex items-center gap-1.5 text-sm text-muted hover:text-heading"
    >
      <ArrowLeft className="size-4" /> {t("backAll")}
    </Link>
  );

  if (isPending)
    return (
      <div className="mx-auto flex max-w-3xl flex-col gap-4">
        <Skeleton className="h-10 w-2/3" />
        <Skeleton className="h-40 w-full" />
      </div>
    );
  if (isError) {
    if (
      error instanceof ClientApiError &&
      (error.status === 404 || error.status === 400)
    )
      return (
        <div className="mx-auto max-w-3xl">
          {back}
          <Card>
            <EmptyState icon={FileWarning} title={t("notFound")} />
          </Card>
        </div>
      );
    return <ErrorState message={error.message} onRetry={() => refetch()} />;
  }

  const related = (item.relatedExceptions ?? []).filter(
    (r): r is { id: string; title: string } =>
      typeof r === "object" && r !== null,
  );

  return (
    <article className="mx-auto flex max-w-3xl flex-col gap-8">
      <div>
        {back}
        <div className="flex flex-wrap items-center gap-2 text-sm text-muted">
          {item.lesson && (
            <Link
              href={`/lessons/${item.lesson.slug}`}
              className="inline-flex items-center gap-1.5 rounded-full bg-primary-soft px-2.5 py-1 text-xs font-medium text-primary hover:underline"
            >
              <GraduationCap className="size-3.5" /> {item.lesson.title}
            </Link>
          )}
          {item.category && <span>{item.category.name}</span>}
          <DifficultyBadge value={item.difficulty} />
        </div>
        <h1 className="mt-2 text-2xl font-semibold sm:text-3xl">
          {item.title}
        </h1>
        <div className="mt-5 flex flex-wrap items-center gap-3">
          <span className="text-sm text-muted">{t("statusLabel")}</span>
          <ExceptionStatusControl id={item.id} value={item.status} />
        </div>
      </div>

      {item.examples.length > 0 && (
        <DetailSection title={t("examples")}>
          <ExampleList examples={item.examples} />
        </DetailSection>
      )}

      {item.explanation && (
        <DetailSection title={t("why")}>
          <p className="whitespace-pre-line text-[15px] leading-relaxed">
            {item.explanation}
          </p>
        </DetailSection>
      )}

      {item.memoryTip && (
        <div className="flex gap-3 rounded-2xl bg-primary-soft p-4 text-heading">
          <Lightbulb className="size-5 shrink-0 text-primary" />
          <div>
            <p className="text-xs font-medium text-primary">{t("tip")}</p>
            <p className="mt-0.5">{item.memoryTip}</p>
          </div>
        </div>
      )}

      {item.grammarTopic && (
        <Link href={`/grammar/${item.grammarTopic.slug}`} className="group">
          <Card className="flex items-center justify-between gap-3 rounded-xl px-4 py-3 transition-colors group-hover:border-primary/40">
            <span>
              <span className="text-xs text-muted">{tc("rule")}</span>
              <span className="block font-medium text-heading">
                {item.grammarTopic.titleUz}
              </span>
            </span>
            <span className="text-primary">→</span>
          </Card>
        </Link>
      )}

      {related.length > 0 && (
        <DetailSection title={t("related")}>
          <div className="flex flex-wrap gap-2">
            {related.map((r) => (
              <Link
                key={r.id}
                href={`/exceptions/${r.id}`}
                className={buttonVariants({ variant: "secondary", size: "sm" })}
              >
                {r.title}
              </Link>
            ))}
          </div>
        </DetailSection>
      )}
    </article>
  );
}

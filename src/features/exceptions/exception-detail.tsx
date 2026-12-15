"use client";

import { ArrowLeft, ArrowRight, BookOpen, FileWarning, GraduationCap, Lightbulb } from "lucide-react";
import { useTranslations } from "next-intl";
import { DetailSection } from "@/components/learn/detail-section";
import { SpeakButton } from "@/components/learn/speak-button";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState, ErrorState } from "@/components/ui/state";
import { Link } from "@/i18n/navigation";
import { ClientApiError } from "@/lib/api-client";
import type { GrammarExceptionItem } from "@/types/content";
import { useContentItem, useContentList } from "../learn/hooks";
import { ExceptionStatusControl } from "./status-control";

/** Bitta istisno sahifasi: misollar, nega istisno, eslab qolish, qoida va shu darsdagi boshqa istisnolar. */
export function ExceptionDetail({ id }: { id: string }) {
  const t = useTranslations("exceptions");
  const tc = useTranslations("common");
  const { data: item, isPending, isError, error, refetch } = useContentItem<GrammarExceptionItem>("exceptions", id);
  const siblings = useContentList<GrammarExceptionItem>("exceptions", { lesson: item?.lesson?.id, pageSize: 50, sort: "az" }, !!item?.lesson);

  const back = (
    <Link href="/exceptions" className="mb-6 inline-flex items-center gap-1.5 text-sm text-muted hover:text-heading">
      <ArrowLeft className="size-4" /> {t("title")}
    </Link>
  );

  if (isPending)
    return (
      <div className="mx-auto flex max-w-3xl flex-col gap-4">
        <Skeleton className="h-10 w-2/3" />
        <Skeleton className="h-60 w-full rounded-2xl" />
      </div>
    );
  if (isError) {
    if (error instanceof ClientApiError && error.status === 404)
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

  const others = (siblings.data?.items ?? []).filter((x) => x.id !== item.id);

  return (
    <article className="mx-auto flex max-w-3xl animate-rise flex-col gap-8">
      <div>
        {back}
        <div className="flex flex-wrap items-center gap-2">
          {item.lesson && (
            <Link
              href={`/lessons/${item.lesson.slug}`}
              className="inline-flex items-center gap-1.5 rounded-full bg-primary-soft px-2.5 py-1 text-xs font-medium text-primary hover:underline"
            >
              <GraduationCap className="size-3.5" /> {t("fromLesson", { lesson: item.lesson.title })}
            </Link>
          )}
          {item.grammarTopic && (
            <Link
              href={`/grammar/${item.grammarTopic.slug}`}
              className="inline-flex items-center gap-1.5 rounded-full border border-border px-2.5 py-1 text-xs font-medium text-foreground hover:border-primary/40"
            >
              <BookOpen className="size-3.5" /> {tc("rule")}: {item.grammarTopic.titleUz}
            </Link>
          )}
        </div>
        <h1 className="mt-3 text-2xl font-semibold sm:text-3xl">{item.title}</h1>
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <span className="text-sm text-muted">{t("status")}:</span>
          <ExceptionStatusControl id={item.id} value={item.status} />
        </div>
      </div>

      {item.examples.length > 0 && (
        <DetailSection title={t("examples")}>
          <ul className="grid gap-3 sm:grid-cols-2">
            {item.examples.map((e, i) => (
              <li key={i} className="flex items-start justify-between gap-2 rounded-2xl border border-border bg-surface p-4">
                <div>
                  <p lang="ru" className="text-[17px] font-medium text-heading">
                    {e.ru}
                  </p>
                  {e.uz && <p className="mt-0.5 text-sm text-muted">{e.uz}</p>}
                </div>
                <SpeakButton text={e.ru} className="-mr-1 -mt-1 shrink-0" />
              </li>
            ))}
          </ul>
        </DetailSection>
      )}

      {item.explanation && (
        <DetailSection title={t("why")}>
          <p className="whitespace-pre-line text-[15px] leading-7">{item.explanation}</p>
        </DetailSection>
      )}

      {item.memoryTip && (
        <div className="flex gap-3 rounded-2xl bg-primary-soft p-4 text-[15px] text-heading">
          <Lightbulb className="mt-0.5 size-5 shrink-0 text-primary" />
          <div>
            <p className="text-xs font-medium uppercase tracking-wide text-primary">{t("tip")}</p>
            <p className="mt-0.5">{item.memoryTip}</p>
          </div>
        </div>
      )}

      {others.length > 0 && (
        <DetailSection title={t("sameLesson")}>
          <div className="grid gap-2 sm:grid-cols-2">
            {others.map((o) => (
              <Link key={o.id} href={`/exceptions/${o.id}`} className="group">
                <Card className="flex items-center justify-between gap-3 rounded-xl px-4 py-3 transition-colors group-hover:border-primary/40">
                  <span className="font-medium text-heading">{o.title}</span>
                  <ArrowRight className="size-4 shrink-0 text-muted transition-transform group-hover:translate-x-0.5 group-hover:text-primary" />
                </Card>
              </Link>
            ))}
          </div>
        </DetailSection>
      )}
    </article>
  );
}

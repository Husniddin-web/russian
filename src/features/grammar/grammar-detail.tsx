"use client";

import { ArrowLeft, BookOpen } from "lucide-react";
import Link from "next/link";
import { DifficultyBadge, GenderBadge } from "@/components/learn/badges";
import { DataTable, DetailSection, ExternalLinks, RichText } from "@/components/learn/detail-section";
import { ExampleList } from "@/components/learn/examples";
import { SpeakButton } from "@/components/learn/speak-button";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Segmented } from "@/components/ui/segmented";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState, ErrorState } from "@/components/ui/state";
import { EXCEPTION_STATUS_LABELS, type LearningStatus } from "@/lib/constants";
import { ClientApiError } from "@/lib/api-client";
import type { GrammarTopic } from "@/types/content";
import { learningApi, useContentItem, useLearningAction } from "../learn/hooks";

export function GrammarDetail({ slug }: { slug: string }) {
  const { data: topic, isPending, isError, error, refetch } = useContentItem<GrammarTopic>("grammar", slug);
  const setStatus = useLearningAction((status: LearningStatus) => learningApi.grammarStatus(topic!.id, status), "Holat saqlandi");

  const back = (
    <Link href="/grammar" className="mb-6 inline-flex items-center gap-1.5 text-sm text-muted hover:text-heading">
      <ArrowLeft className="size-4" /> Grammatika
    </Link>
  );

  if (isPending)
    return (
      <div className="flex flex-col gap-4">
        <Skeleton className="h-10 w-2/3" />
        <Skeleton className="h-40 w-full" />
      </div>
    );
  if (isError) {
    if (error instanceof ClientApiError && error.status === 404)
      return (
        <>
          {back}
          <Card>
            <EmptyState icon={BookOpen} title="Mavzu topilmadi" />
          </Card>
        </>
      );
    return <ErrorState message={error.message} onRetry={() => refetch()} />;
  }

  return (
    <article className="mx-auto flex max-w-3xl flex-col gap-8">
      <div>
        {back}
        <div className="flex flex-wrap items-center gap-2 text-sm text-muted">
          {topic.category && <span>{topic.category.name}</span>}
          <DifficultyBadge value={topic.difficulty} />
        </div>
        <h1 className="mt-2 text-2xl font-semibold sm:text-3xl">{topic.titleUz}</h1>
        {topic.titleRu && (
          <p lang="ru" className="mt-1 text-lg text-muted">
            {topic.titleRu}
          </p>
        )}
        {topic.shortExplanation && <p className="mt-4 text-[17px] leading-relaxed">{topic.shortExplanation}</p>}
        <div className="mt-5 flex flex-wrap items-center gap-3">
          <span className="text-sm text-muted">Holat:</span>
          <Segmented
            ariaLabel="O'rganish holati"
            value={topic.status}
            onChange={(v) => setStatus.mutate(v)}
            options={[
              { value: "new", label: "Yangi" },
              { value: "learning", label: "O'rganilmoqda" },
              { value: "learned", label: "O'rganildi" },
            ]}
          />
        </div>
      </div>

      {topic.explanation && (
        <DetailSection title="Tushuntirish">
          <RichText text={topic.explanation} />
        </DetailSection>
      )}

      {topic.rules.length > 0 && (
        <DetailSection title="Qoidalar">
          <ol className="flex flex-col gap-2">
            {topic.rules.map((r, i) => (
              <li key={i} className="flex gap-3 rounded-xl border border-border bg-surface px-4 py-3">
                <span className="flex size-6 shrink-0 items-center justify-center rounded-md bg-primary-soft text-xs font-semibold text-primary">{i + 1}</span>
                <span className="text-[15px]">{r}</span>
              </li>
            ))}
          </ol>
        </DetailSection>
      )}

      {topic.examples.length > 0 && (
        <DetailSection title="Misollar">
          <ExampleList examples={topic.examples} />
        </DetailSection>
      )}

      {topic.tables.length > 0 && (
        <DetailSection title="Jadvallar">
          <div className="flex flex-col gap-4">
            {topic.tables.map((t, i) => (
              <DataTable key={i} title={t.title} headers={t.headers} rows={t.rows} />
            ))}
          </div>
        </DetailSection>
      )}

      {topic.relatedWords.length > 0 && (
        <DetailSection title="Bog'liq so'zlar">
          <Card>
            <ul className="divide-y divide-border">
              {topic.relatedWords.map((w) => (
                <li key={w.id} className="flex items-center justify-between gap-3 px-4 py-2.5">
                  <div className="flex min-w-0 items-center gap-2">
                    <span lang="ru" className="font-medium text-heading">
                      {w.russian}
                    </span>
                    <GenderBadge value={w.gender} />
                    <span className="truncate text-sm text-muted">— {w.uzbek}</span>
                  </div>
                  <SpeakButton text={w.russian} />
                </li>
              ))}
            </ul>
          </Card>
        </DetailSection>
      )}

      {topic.relatedExceptions.length > 0 && (
        <DetailSection title="Bog'liq istisnolar">
          <div className="flex flex-col gap-2">
            {topic.relatedExceptions.map((e) => (
              <Link key={e.id} href={`/exceptions?open=${e.id}`}>
                <Card className="flex items-center justify-between px-4 py-3 hover:border-border-strong">
                  <span className="font-medium text-heading">{e.title}</span>
                  <Badge>{EXCEPTION_STATUS_LABELS[e.status]}</Badge>
                </Card>
              </Link>
            ))}
          </div>
        </DetailSection>
      )}

      {topic.relatedLessons.length > 0 && (
        <DetailSection title="Bog'liq darslar">
          <div className="flex flex-wrap gap-2">
            {topic.relatedLessons.map((l) => (
              <Link key={l.id} href={`/lessons/${l.slug}`} className={buttonVariants({ variant: "secondary", size: "sm" })}>
                {l.level} · {l.title}
              </Link>
            ))}
          </div>
        </DetailSection>
      )}

      {topic.links.length > 0 && (
        <DetailSection title="Foydali havolalar">
          <CardContent className="p-0">
            <ExternalLinks links={topic.links} />
          </CardContent>
        </DetailSection>
      )}
    </article>
  );
}

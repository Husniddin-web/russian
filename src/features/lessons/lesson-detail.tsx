"use client";

import { ArrowLeft, ArrowRight, CheckCircle2, GraduationCap, Target } from "lucide-react";
import Link from "next/link";
import { GenderBadge } from "@/components/learn/badges";
import { DetailSection, ExternalLinks, RichText } from "@/components/learn/detail-section";
import { ExampleList } from "@/components/learn/examples";
import { SpeakButton } from "@/components/learn/speak-button";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState, ErrorState } from "@/components/ui/state";
import { ClientApiError } from "@/lib/api-client";
import { EXCEPTION_STATUS_LABELS, LEVEL_LABELS } from "@/lib/constants";
import type { Lesson } from "@/types/content";
import { learningApi, useContentItem, useContentList, useLearningAction } from "../learn/hooks";
import { ExerciseCheck } from "./exercise-check";

export function LessonDetail({ slug }: { slug: string }) {
  const { data: lesson, isPending, isError, error, refetch } = useContentItem<Lesson>("lessons", slug);
  const all = useContentList<Lesson>("lessons", { pageSize: 100, sort: "order" });
  const complete = useLearningAction((completed: boolean) => learningApi.lessonComplete(lesson!.id, completed));

  const back = (
    <Link href="/lessons" className="mb-6 inline-flex items-center gap-1.5 text-sm text-muted hover:text-heading">
      <ArrowLeft className="size-4" /> Darslar
    </Link>
  );

  if (isPending)
    return (
      <div className="flex flex-col gap-4">
        <Skeleton className="h-10 w-2/3" />
        <Skeleton className="h-60 w-full" />
      </div>
    );
  if (isError) {
    if (error instanceof ClientApiError && error.status === 404)
      return (
        <>
          {back}
          <Card>
            <EmptyState icon={GraduationCap} title="Dars topilmadi" />
          </Card>
        </>
      );
    return <ErrorState message={error.message} onRetry={() => refetch()} />;
  }

  const list = all.data?.items ?? [];
  const pos = list.findIndex((l) => l.id === lesson.id);
  const nextLesson = pos >= 0 ? list[pos + 1] : undefined;
  const done = !!lesson.completedAt;

  return (
    <article className="mx-auto flex max-w-3xl flex-col gap-8">
      <div>
        {back}
        <Badge variant="primary">{LEVEL_LABELS[lesson.level]}</Badge>
        <h1 className="mt-3 text-2xl font-semibold sm:text-3xl">{lesson.title}</h1>
        {lesson.description && <p className="mt-3 text-[17px] leading-relaxed">{lesson.description}</p>}
      </div>

      {lesson.objectives.length > 0 && (
        <Card className="p-5">
          <h2 className="mb-3 flex items-center gap-2 text-sm font-semibold">
            <Target className="size-4 text-primary" /> Bu darsda o&apos;rganasiz
          </h2>
          <ul className="flex flex-col gap-1.5 text-[15px]">
            {lesson.objectives.map((o, i) => (
              <li key={i} className="flex gap-2">
                <span className="text-primary">•</span>
                {o}
              </li>
            ))}
          </ul>
        </Card>
      )}

      {lesson.content && (
        <DetailSection title="Dars">
          <RichText text={lesson.content} />
        </DetailSection>
      )}

      {lesson.grammarTopics.length > 0 && (
        <DetailSection title="Grammatika qoidalari">
          <div className="grid gap-2 sm:grid-cols-2">
            {lesson.grammarTopics.map((g) => (
              <Link key={g.id} href={`/grammar/${g.slug}`}>
                <Card className="h-full p-4 hover:border-border-strong">
                  <p className="font-medium text-heading">{g.titleUz}</p>
                  {g.titleRu && (
                    <p lang="ru" className="text-sm text-muted">
                      {g.titleRu}
                    </p>
                  )}
                  {g.shortExplanation && <p className="mt-1 line-clamp-2 text-sm">{g.shortExplanation}</p>}
                </Card>
              </Link>
            ))}
          </div>
        </DetailSection>
      )}

      {lesson.words.length > 0 && (
        <DetailSection title="Lug'at">
          <Card>
            <ul className="divide-y divide-border">
              {lesson.words.map((w) => (
                <li key={w.id} className="flex items-center justify-between gap-3 px-4 py-2.5">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span lang="ru" className="font-medium text-heading">
                        {w.russian}
                      </span>
                      <GenderBadge value={w.gender} />
                      <span className="text-sm text-muted">— {w.uzbek}</span>
                    </div>
                    {w.exampleRu && (
                      <p lang="ru" className="truncate text-sm text-muted">
                        {w.exampleRu}
                      </p>
                    )}
                  </div>
                  <SpeakButton text={w.russian} />
                </li>
              ))}
            </ul>
          </Card>
        </DetailSection>
      )}

      {lesson.examples.length > 0 && (
        <DetailSection title="Misollar">
          <ExampleList examples={lesson.examples} />
        </DetailSection>
      )}

      {lesson.exercises.length > 0 && (
        <DetailSection title="Mashqlar">
          <div className="flex flex-col gap-3">
            {lesson.exercises.map((ex, i) => (
              <ExerciseCheck key={ex.id} exercise={ex} index={i} />
            ))}
          </div>
        </DetailSection>
      )}

      {lesson.exceptions.length > 0 && (
        <DetailSection title="Istisnolar">
          <div className="flex flex-col gap-2">
            {lesson.exceptions.map((e) => (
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

      {lesson.links.length > 0 && (
        <DetailSection title="Qo'shimcha havolalar">
          <ExternalLinks links={lesson.links} />
        </DetailSection>
      )}

      <Card className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <CheckCircle2 className={done ? "size-6 text-primary" : "size-6 text-muted"} />
          <p className="font-medium text-heading">{done ? "Dars tugatilgan" : "Darsni tugatdingizmi?"}</p>
        </div>
        <div className="flex gap-2">
          <Button variant={done ? "secondary" : "primary"} onClick={() => complete.mutate(!done)} disabled={complete.isPending}>
            {done ? "Tugatilmagan deb belgilash" : "Darsni tugatdim"}
          </Button>
          {nextLesson && (
            <Link href={`/lessons/${nextLesson.slug}`} className={buttonVariants({ variant: done ? "primary" : "secondary" })}>
              Keyingi dars <ArrowRight />
            </Link>
          )}
        </div>
      </Card>
    </article>
  );
}

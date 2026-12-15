"use client";

import { ArrowLeft, ArrowRight, CheckCircle2, ChevronRight, GraduationCap, Target } from "lucide-react";
import { useTranslations } from "next-intl";
import { ExternalLinks, RichText } from "@/components/learn/detail-section";
import { ExampleList } from "@/components/learn/examples";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState, ErrorState } from "@/components/ui/state";
import { Link } from "@/i18n/navigation";
import { ClientApiError } from "@/lib/api-client";
import { cn } from "@/lib/utils";
import type { Lesson } from "@/types/content";
import { learningApi, useContentItem, useContentList, useLearningAction } from "../learn/hooks";
import { WordFlipCard } from "../vocabulary/word-flip-card";
import { ExerciseCheck } from "./exercise-check";

function Step({ n, title, hint, children }: { n: number; title: string; hint?: string; children: React.ReactNode }) {
  const t = useTranslations("lessons");
  return (
    <section className="relative flex animate-rise flex-col gap-4 sm:pl-14">
      <span className="hidden size-10 items-center justify-center rounded-full bg-primary text-sm font-semibold text-white sm:absolute sm:left-0 sm:top-0 sm:flex">
        {n}
      </span>
      <div>
        <p className="text-xs font-medium uppercase tracking-wide text-primary">{t("step", { n })}</p>
        <h2 className="text-lg font-semibold">{title}</h2>
        {hint && <p className="mt-0.5 text-sm text-muted">{hint}</p>}
      </div>
      {children}
    </section>
  );
}

/** Dars sahifasi: kirish, so'ng qadamlar — so'zlar → qoida → istisnolar → misollar → mashq. */
export function LessonDetail({ slug }: { slug: string }) {
  const t = useTranslations("lessons");
  const tc = useTranslations("common");
  const tl = useTranslations("labels.level");
  const te = useTranslations("labels.exceptionStatus");
  const { data: lesson, isPending, isError, error, refetch } = useContentItem<Lesson>("lessons", slug);
  const all = useContentList<Lesson>("lessons", { pageSize: 100, sort: "order" });
  const complete = useLearningAction((completed: boolean) => learningApi.lessonComplete(lesson!.id, completed));

  const back = (
    <Link href="/lessons" className="mb-6 inline-flex items-center gap-1.5 text-sm text-muted hover:text-heading">
      <ArrowLeft className="size-4" /> {t("title")}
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
            <EmptyState icon={GraduationCap} title={t("notFound")} />
          </Card>
        </>
      );
    return <ErrorState message={error.message} onRetry={() => refetch()} />;
  }

  const list = all.data?.items ?? [];
  const pos = list.findIndex((l) => l.id === lesson.id);
  const nextLesson = pos >= 0 ? list[pos + 1] : undefined;
  const done = !!lesson.completedAt;

  // Faqat mazmuni bor qadamlar ko'rsatiladi va ketma-ket raqamlanadi.
  let n = 0;
  const step = () => ++n;

  return (
    <article className="mx-auto flex max-w-4xl flex-col gap-10">
      <div>
        {back}
        <div className="flex flex-wrap items-center gap-2">
          {pos >= 0 && <Badge variant="primary">{tc("lessonN", { n: pos + 1 })}</Badge>}
          <span className="text-sm text-muted">{tl(lesson.level)}</span>
        </div>
        <h1 className="mt-3 text-2xl font-semibold sm:text-3xl">{lesson.title}</h1>
        {lesson.description && <p className="mt-3 text-[17px] leading-relaxed">{lesson.description}</p>}
      </div>

      {(lesson.objectives.length > 0 || lesson.content) && (
        <Card className="flex flex-col gap-5 rounded-2xl p-5 sm:p-6">
          {lesson.objectives.length > 0 && (
            <div>
              <h2 className="mb-3 flex items-center gap-2 text-sm font-semibold">
                <Target className="size-4 text-primary" /> {t("objectives")}
              </h2>
              <ul className="grid gap-2 text-[15px] sm:grid-cols-2">
                {lesson.objectives.map((o, i) => (
                  <li key={i} className="flex gap-2">
                    <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-primary" />
                    {o}
                  </li>
                ))}
              </ul>
            </div>
          )}
          {lesson.content && (
            <div className={cn(lesson.objectives.length > 0 && "border-t border-border pt-5")}>
              <RichText text={lesson.content} />
            </div>
          )}
        </Card>
      )}

      {lesson.words.length > 0 && (
        <Step n={step()} title={t("stepWords")} hint={t("stepWordsHint")}>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {lesson.words.map((w) => (
              <WordFlipCard key={w.id} word={w} size="sm" />
            ))}
          </div>
        </Step>
      )}

      {lesson.grammarTopics.length > 0 && (
        <Step n={step()} title={t("stepGrammar")} hint={t("stepGrammarHint")}>
          <div className="grid gap-3 sm:grid-cols-2">
            {lesson.grammarTopics.map((g) => (
              <Link key={g.id} href={`/grammar/${g.slug}`} className="group">
                <Card className="flex h-full flex-col gap-2 rounded-2xl p-5 transition-all group-hover:-translate-y-0.5 group-hover:border-primary/40">
                  <p className="font-semibold text-heading">{g.titleUz}</p>
                  {g.titleRu && (
                    <p lang="ru" className="-mt-1 text-sm text-muted">
                      {g.titleRu}
                    </p>
                  )}
                  {g.shortExplanation && <p className="line-clamp-3 text-sm">{g.shortExplanation}</p>}
                  <span className="mt-auto inline-flex items-center gap-1 pt-1 text-sm font-medium text-primary">
                    {t("openRule")} <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
                  </span>
                </Card>
              </Link>
            ))}
          </div>
        </Step>
      )}

      {lesson.exceptions.length > 0 && (
        <Step n={step()} title={t("stepExceptions")} hint={t("stepExceptionsHint")}>
          <div className="grid gap-2 sm:grid-cols-2">
            {lesson.exceptions.map((e) => (
              <Link key={e.id} href={`/exceptions?open=${e.id}`} className="group">
                <Card className="flex items-center justify-between gap-3 rounded-xl px-4 py-3 transition-colors group-hover:border-primary/40">
                  <span className="font-medium text-heading">{e.title}</span>
                  <span className="flex shrink-0 items-center gap-1 text-xs text-muted">
                    {te(e.status)} <ChevronRight className="size-4" />
                  </span>
                </Card>
              </Link>
            ))}
          </div>
        </Step>
      )}

      {lesson.examples.length > 0 && (
        <Step n={step()} title={t("stepExamples")}>
          <ExampleList examples={lesson.examples} />
        </Step>
      )}

      {lesson.exercises.length > 0 && (
        <Step n={step()} title={t("stepPractice")} hint={t("stepPracticeHint")}>
          <div className="flex flex-col gap-3">
            {lesson.exercises.map((ex, i) => (
              <ExerciseCheck key={ex.id} exercise={ex} index={i} />
            ))}
          </div>
        </Step>
      )}

      {lesson.links.length > 0 && (
        <section className="flex flex-col gap-3">
          <h2 className="text-base font-semibold">{t("links")}</h2>
          <ExternalLinks links={lesson.links} />
        </section>
      )}

      <Card className={cn("flex flex-col gap-4 rounded-2xl p-5 sm:flex-row sm:items-center sm:justify-between", done && "border-primary/40 bg-primary-soft/40")}>
        <div className="flex items-center gap-3">
          <CheckCircle2 className={done ? "size-6 text-primary" : "size-6 text-muted"} />
          <p className="font-medium text-heading">{done ? t("finished") : t("finishQ")}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant={done ? "secondary" : "primary"} onClick={() => complete.mutate(!done)} disabled={complete.isPending}>
            {done ? t("markUndone") : t("markDone")}
          </Button>
          {nextLesson && (
            <Link href={`/lessons/${nextLesson.slug}`} className={buttonVariants({ variant: done ? "primary" : "secondary" })}>
              {t("nextLesson")} <ArrowRight />
            </Link>
          )}
        </div>
      </Card>
    </article>
  );
}

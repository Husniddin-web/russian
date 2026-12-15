"use client";

import { ArrowRight, BookOpen, Check, FileWarning, GraduationCap, Languages } from "lucide-react";
import { useTranslations } from "next-intl";
import { PageHeader } from "@/components/layout/page-header";
import { buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState, ErrorState } from "@/components/ui/state";
import { Link } from "@/i18n/navigation";
import { LEVELS } from "@/lib/constants";
import { cn } from "@/lib/utils";
import type { Lesson } from "@/types/content";
import { useContentList } from "../learn/hooks";

function Meta({ icon: Icon, text }: { icon: React.ComponentType<{ className?: string }>; text: string }) {
  return (
    <span className="inline-flex items-center gap-1">
      <Icon className="size-3.5" /> {text}
    </span>
  );
}

/** Darslar — o'quv yo'li: raqamli tugunlar, joriy dars ajratilgan, har darsda nima borligi ko'rinadi. */
export function LessonsList() {
  const t = useTranslations("lessons");
  const tc = useTranslations("common");
  const tl = useTranslations("labels.level");
  const { data, isPending, isError, error, refetch } = useContentList<Lesson>("lessons", { pageSize: 100, sort: "order" });
  const lessons = data?.items ?? [];
  const current = lessons.find((l) => !l.completedAt);
  const doneCount = lessons.filter((l) => l.completedAt).length;

  return (
    <>
      <PageHeader title={t("title")} description={t("subtitle")} />
      {isPending ? (
        <div className="flex flex-col gap-3">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-24 rounded-2xl" />
          ))}
        </div>
      ) : isError ? (
        <ErrorState message={error.message} onRetry={() => refetch()} />
      ) : lessons.length === 0 ? (
        <Card>
          <EmptyState icon={GraduationCap} title={t("empty")} description={tc("addedByAdmin")} />
        </Card>
      ) : (
        <div className="flex flex-col gap-8">
          <div className="flex items-center gap-3 text-sm text-muted">
            <Progress value={(doneCount / lessons.length) * 100} label={tc("progress")} className="max-w-sm" />
            <span className="shrink-0 tabular-nums">
              {doneCount} / {lessons.length}
            </span>
          </div>
          {LEVELS.map((level) => {
            const items = lessons.filter((l) => l.level === level);
            if (!items.length) return null;
            return (
              <section key={level}>
                <h2 className="mb-4 text-sm font-semibold uppercase tracking-wide text-muted">{tl(level)}</h2>
                <ol className="relative flex flex-col gap-3">
                  {items.map((l, idx) => {
                    const n = lessons.indexOf(l) + 1;
                    const done = !!l.completedAt;
                    const isCurrent = current?.id === l.id;
                    return (
                      <li key={l.id} className="relative pl-14">
                        {/* yo'l chizig'i */}
                        {idx < items.length - 1 && <span aria-hidden className="absolute bottom-[-28px] left-[19px] top-14 w-0.5 bg-border" />}
                        <span
                          className={cn(
                            "absolute left-0 top-4 z-10 flex size-10 items-center justify-center rounded-full border-2 text-sm font-semibold",
                            done
                              ? "border-primary bg-primary text-white"
                              : isCurrent
                                ? "border-primary bg-surface text-primary ring-4 ring-primary-soft"
                                : "border-border bg-surface text-muted",
                          )}
                        >
                          {done ? <Check className="size-5" /> : n}
                        </span>
                        <Link href={`/lessons/${l.slug}`} className="group block">
                          <Card
                            className={cn(
                              "flex flex-col gap-3 rounded-2xl p-4 transition-all duration-200 group-hover:-translate-y-0.5 group-hover:border-primary/40 sm:flex-row sm:items-center sm:p-5",
                              isCurrent && "border-primary/40",
                            )}
                          >
                            <div className="min-w-0 flex-1">
                              <p className="text-xs font-medium text-muted">
                                {tc("lessonN", { n })}
                                {done && <span className="ml-2 text-primary">· {t("done")}</span>}
                                {isCurrent && <span className="ml-2 text-primary">· {t("current")}</span>}
                              </p>
                              <h3 className="mt-0.5 font-semibold text-heading">{l.title}</h3>
                              {l.description && <p className="mt-1 line-clamp-2 text-sm text-muted">{l.description}</p>}
                              <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted">
                                {l.words.length > 0 && <Meta icon={Languages} text={t("wordsCount", { count: l.words.length })} />}
                                {l.grammarTopics.length > 0 && <Meta icon={BookOpen} text={t("rulesCount", { count: l.grammarTopics.length })} />}
                                {l.exceptions.length > 0 && <Meta icon={FileWarning} text={t("exceptionsCount", { count: l.exceptions.length })} />}
                              </div>
                            </div>
                            <span
                              className={cn(
                                buttonVariants({ variant: isCurrent ? "primary" : "secondary", size: "sm" }),
                                "shrink-0 self-start sm:self-center",
                              )}
                            >
                              {done ? t("review") : isCurrent ? t("continue") : t("start")}
                              <ArrowRight className="transition-transform group-hover:translate-x-0.5" />
                            </span>
                          </Card>
                        </Link>
                      </li>
                    );
                  })}
                </ol>
              </section>
            );
          })}
        </div>
      )}
    </>
  );
}

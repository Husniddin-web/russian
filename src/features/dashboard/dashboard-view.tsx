"use client";

import { useQuery } from "@tanstack/react-query";
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Clock,
  Dumbbell,
  Flame,
  GraduationCap,
  History,
  Languages,
  RotateCcw,
} from "lucide-react";
import { useTranslations } from "next-intl";
import { PageHeader } from "@/components/layout/page-header";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState, ErrorState } from "@/components/ui/state";
import { Link } from "@/i18n/navigation";
import { apiFetch } from "@/lib/api-client";
import { cn } from "@/lib/utils";
import type { DashboardData } from "@/types/api";

type T = ReturnType<typeof useTranslations<"dashboard">>;

function greeting(t: T, hour: number) {
  if (hour < 12) return t("morning");
  if (hour < 18) return t("day");
  return t("evening");
}

function timeAgo(t: T, iso: string) {
  const minutes = Math.round((Date.now() - new Date(iso).getTime()) / 60_000);
  if (minutes < 1) return t("justNow");
  if (minutes < 60) return t("minutesAgo", { n: minutes });
  const hours = Math.round(minutes / 60);
  if (hours < 24) return t("hoursAgo", { n: hours });
  return t("daysAgo", { n: Math.round(hours / 24) });
}

function StatCard({
  icon: Icon,
  label,
  value,
  hint,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  value: React.ReactNode;
  hint?: string;
}) {
  return (
    <Card>
      <CardContent className="flex flex-col gap-3">
        <div className="flex items-center gap-2 text-sm text-muted">
          <Icon className="size-4" />
          {label}
        </div>
        <div className="text-2xl font-semibold text-heading">{value}</div>
        {hint && <p className="-mt-2 text-xs text-muted">{hint}</p>}
      </CardContent>
    </Card>
  );
}

function DashboardSkeleton() {
  return (
    <div className="flex flex-col gap-6" aria-busy="true" >
      <Skeleton className="h-40 w-full rounded-(--radius-card)" />
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <Skeleton key={i} className="h-28 rounded-(--radius-card)" />
        ))}
      </div>
      <div className="grid gap-4 lg:grid-cols-3">
        <Skeleton className="h-64 rounded-(--radius-card) lg:col-span-2" />
        <Skeleton className="h-64 rounded-(--radius-card)" />
      </div>
    </div>
  );
}

const RECOMMENDED = [
  { href: "/vocabulary/review", title: "recCards", text: "recCardsText", icon: Languages },
  { href: "/practice/gender", title: "recGender", text: "recGenderText", icon: Dumbbell },
  { href: "/exceptions/memorize", title: "recExceptions", text: "recExceptionsText", icon: BookOpen },
] as const;

export function DashboardView() {
  const t = useTranslations("dashboard");
  const ta = useTranslations("labels.activity");
  const { data, isPending, isError, error, refetch } = useQuery({
    queryKey: ["dashboard"],
    queryFn: () => apiFetch<DashboardData>("/api/dashboard"),
  });

  const header = (
    <PageHeader
      title={`${greeting(t, new Date().getHours())}!`}
      description={t("subtitle")}
    />
  );

  if (isPending) {
    return (
      <>
        {header}
        <DashboardSkeleton />
      </>
    );
  }

  if (isError) {
    return (
      <>
        {header}
        <ErrorState message={error.message} onRetry={() => refetch()} />
      </>
    );
  }

  const { stats, goal, recentActivity, nextLesson } = data;
  const goalPercent = Math.round((goal.done / goal.target) * 100);
  const isEmpty = stats.totalWords === 0 && stats.totalLessons === 0 && stats.totalGrammar === 0;

  return (
    <>
      {header}

      <div className="flex flex-col gap-6">
        <Card>
          <CardContent className="flex flex-col gap-6 p-6 md:flex-row md:items-center md:justify-between">
            <div className="flex-1">
              <p className="text-sm font-medium text-primary">{t("goal")}</p>
              <h2 className="mt-1 text-xl font-semibold">
                {t("goalTitle", { done: goal.done, target: goal.target })}
              </h2>
              <Progress value={goalPercent} label={t("goal")} className="mt-4 max-w-md" />
              <p className="mt-2 text-sm text-muted">
                {goal.done >= goal.target ? t("goalDone") : t("goalLeft", { count: goal.target - goal.done })}
              </p>
            </div>
            <Link
              href={stats.wordsToReview > 0 ? "/vocabulary/review" : nextLesson ? `/lessons/${nextLesson.slug}` : "/lessons"}
              className={cn(buttonVariants({ size: "lg" }), "self-start md:self-center")}
            >
              {t("continue")}
              <ArrowRight />
            </Link>
          </CardContent>
        </Card>

        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          <StatCard
            icon={CheckCircle2}
            label={t("learnedWords")}
            value={stats.learnedWords}
            hint={t("ofWords", { total: stats.totalWords })}
          />
          <StatCard icon={RotateCcw} label={t("toReview")} value={stats.wordsToReview} />
          <StatCard
            icon={GraduationCap}
            label={t("completedLessons")}
            value={stats.completedLessons}
            hint={t("ofLessons", { total: stats.totalLessons })}
          />
          <StatCard
            icon={BookOpen}
            label={t("grammarTopics")}
            value={stats.grammarStudied}
            hint={t("ofTopics", { total: stats.totalGrammar })}
          />
        </div>

        <div className="grid gap-4 lg:grid-cols-3">
          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle>{t("recent")}</CardTitle>
              <CardDescription>{t("recentHint")}</CardDescription>
            </CardHeader>
            <CardContent>
              {recentActivity.length === 0 ? (
                <EmptyState
                  icon={History}
                  title={t("noActivity")}
                  description={isEmpty ? t("noActivityEmpty") : t("noActivityHint")}
                  className="py-8"
                />
              ) : (
                <ul className="divide-y divide-border">
                  {recentActivity.map((a) => (
                    <li key={a.id} className="flex items-center justify-between gap-4 py-3 text-sm">
                      <div className="min-w-0">
                        <p className="font-medium text-heading">{ta.has(a.type as "word_review") ? ta(a.type as "word_review") : a.type}</p>
                        {a.title && <p className="truncate text-muted">{a.title}</p>}
                      </div>
                      <span className="flex shrink-0 items-center gap-1 text-xs text-muted">
                        <Clock className="size-3.5" />
                        {timeAgo(t, a.createdAt)}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </CardContent>
          </Card>

          <div className="flex flex-col gap-4">
            <Card>
              <CardContent className="flex flex-col gap-4">
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-2 text-sm text-muted">
                    <Flame className="size-4" />
                    {t("streak")}
                  </span>
                  <span className="text-2xl font-semibold text-heading">{stats.streak}</span>
                </div>
                <div>
                  <div className="mb-2 flex items-center justify-between text-sm">
                    <span className="text-muted">{t("overall")}</span>
                    <span className="font-medium text-heading">{stats.overallProgress}%</span>
                  </div>
                  <Progress value={stats.overallProgress} label={t("overall")} />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>{t("recommended")}</CardTitle>
              </CardHeader>
              <CardContent className="flex flex-col gap-1 pt-3">
                {RECOMMENDED.map(({ href, title, text, icon: Icon }) => (
                  <Link
                    key={title}
                    href={href}
                    className="-mx-2 flex items-center gap-3 rounded-lg px-2 py-2.5 transition-colors hover:bg-subtle"
                  >
                    <span className="flex size-9 items-center justify-center rounded-lg bg-primary-soft text-primary">
                      <Icon className="size-4" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-sm font-medium text-heading">{t(title)}</span>
                      <span className="block truncate text-xs text-muted">{t(text)}</span>
                    </span>
                    <ArrowRight className="size-4 text-muted" />
                  </Link>
                ))}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </>
  );
}

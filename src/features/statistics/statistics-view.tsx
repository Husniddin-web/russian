"use client";

import { useQuery } from "@tanstack/react-query";
import { BookOpen, Brain, CheckCircle2, Flame, GraduationCap, Languages, RotateCcw, Target } from "lucide-react";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { BarChart } from "@/components/learn/bar-chart";
import { PageHeader } from "@/components/layout/page-header";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Segmented } from "@/components/ui/segmented";
import { Skeleton } from "@/components/ui/skeleton";
import { ErrorState } from "@/components/ui/state";
import { apiFetch } from "@/lib/api-client";
import type { StatisticsData } from "@/types/api";
import { PRACTICE_MODES } from "@/types/practice";

function Tile({ icon: Icon, label, value, total }: { icon: React.ComponentType<{ className?: string }>; label: string; value: number | string; total?: number }) {
  return (
    <Card>
      <CardContent className="flex flex-col gap-2">
        <span className="flex items-center gap-2 text-sm text-muted">
          <Icon className="size-4" />
          {label}
        </span>
        <span className="text-2xl font-semibold text-heading">
          {value}
          {total !== undefined && <span className="text-base font-normal text-muted"> / {total}</span>}
        </span>
        {total !== undefined && total > 0 && <Progress value={(Number(value) / total) * 100} label={label} className="h-1.5" />}
      </CardContent>
    </Card>
  );
}

export function StatisticsView() {
  const tt = useTranslations("statistics");
  const tm = useTranslations("practice.modes");
  const [range, setRange] = useState<"daily" | "weekly" | "monthly">("daily");
  const { data, isPending, isError, error, refetch } = useQuery({
    queryKey: ["statistics"],
    queryFn: () => apiFetch<StatisticsData>("/api/statistics"),
  });

  const header = <PageHeader title={tt("title")} description={tt("subtitle")} />;
  if (isPending)
    return (
      <>
        {header}
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <Skeleton key={i} className="h-28 rounded-(--radius-card)" />
          ))}
        </div>
      </>
    );
  if (isError)
    return (
      <>
        {header}
        <ErrorState message={error.message} onRetry={() => refetch()} />
      </>
    );

  const t = data.totals;
  const series = data[range];
  const rangeTitle = { daily: tt("last30"), weekly: tt("last12w"), monthly: tt("last12m") }[range];
  const modes = new Map(data.accuracyByMode.map((m) => [m.mode, m]));

  return (
    <>
      {header}
      <div className="flex flex-col gap-6">
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          <Tile icon={Languages} label={tt("totalWords")} value={t.totalWords} />
          <Tile icon={CheckCircle2} label={tt("learnedWords")} value={t.learnedWords} total={t.totalWords} />
          <Tile icon={RotateCcw} label={tt("toReview")} value={t.wordsToReview} />
          <Tile icon={Languages} label={tt("unlearned")} value={t.unlearnedWords} />
          <Tile icon={GraduationCap} label={tt("lessons")} value={t.completedLessons} total={t.totalLessons} />
          <Tile icon={BookOpen} label={tt("grammar")} value={t.grammarCompleted} total={t.totalGrammar} />
          <Tile icon={Brain} label={tt("exceptions")} value={t.exceptionsMemorized} total={t.totalExceptions} />
          <Tile icon={Flame} label={tt("streak")} value={data.streak} />
        </div>

        <Card>
          <CardHeader className="flex-row flex-wrap items-start justify-between gap-3">
            <div>
              <CardTitle>{tt("activity")}</CardTitle>
              <CardDescription>{tt("activityHint", { range: rangeTitle })}</CardDescription>
            </div>
            <Segmented
              size="sm"
              ariaLabel={tt("period")}
              value={range}
              onChange={setRange}
              options={[
                { value: "daily", label: tt("daily") },
                { value: "weekly", label: tt("weekly") },
                { value: "monthly", label: tt("monthly") },
              ]}
            />
          </CardHeader>
          <CardContent className="pt-8">
            <BarChart data={series} unit={tt("unit")} labelEvery={range === "daily" ? 5 : 2} />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Target className="size-4 text-primary" /> {tt("accuracy")}
            </CardTitle>
            <CardDescription>
              {data.accuracy === null ? tt("noGames") : tt("overallAccuracy", { value: data.accuracy })}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ul className="flex flex-col gap-3">
              {PRACTICE_MODES.map((mode) => {
                const m = modes.get(mode);
                return (
                  <li key={mode} className="grid grid-cols-[minmax(0,10rem)_1fr_4rem] items-center gap-3 text-sm sm:grid-cols-[14rem_1fr_6rem]">
                    <span className="truncate text-heading">{tm(mode)}</span>
                    <Progress value={m?.accuracy ?? 0} label={tm(mode)} />
                    <span className="text-right text-muted">{m ? `${m.accuracy}% · ${m.sessions}×` : "—"}</span>
                  </li>
                );
              })}
            </ul>
          </CardContent>
        </Card>
      </div>
    </>
  );
}

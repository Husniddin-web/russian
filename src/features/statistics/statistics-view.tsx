"use client";

import { useQuery } from "@tanstack/react-query";
import { BookOpen, Brain, CheckCircle2, Flame, GraduationCap, Languages, RotateCcw, Target } from "lucide-react";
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
import { PRACTICE_MODES, type PracticeMode } from "@/types/practice";
import { MODE_INFO } from "../practice/modes";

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
  const [range, setRange] = useState<"daily" | "weekly" | "monthly">("daily");
  const { data, isPending, isError, error, refetch } = useQuery({
    queryKey: ["statistics"],
    queryFn: () => apiFetch<StatisticsData>("/api/statistics"),
  });

  const header = <PageHeader title="Statistika" description="Barcha raqamlar haqiqiy faolligingizdan hisoblanadi." />;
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
  const rangeTitle = { daily: "So'nggi 30 kun", weekly: "So'nggi 12 hafta", monthly: "So'nggi 12 oy" }[range];
  const modes = new Map(data.accuracyByMode.map((m) => [m.mode, m]));

  return (
    <>
      {header}
      <div className="flex flex-col gap-6">
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          <Tile icon={Languages} label="Jami so'zlar" value={t.totalWords} />
          <Tile icon={CheckCircle2} label="O'rganilgan so'zlar" value={t.learnedWords} total={t.totalWords} />
          <Tile icon={RotateCcw} label="Takrorlash kerak" value={t.wordsToReview} />
          <Tile icon={Languages} label="O'rganilmagan so'zlar" value={t.unlearnedWords} />
          <Tile icon={GraduationCap} label="Tugatilgan darslar" value={t.completedLessons} total={t.totalLessons} />
          <Tile icon={BookOpen} label="Grammatika mavzulari" value={t.grammarCompleted} total={t.totalGrammar} />
          <Tile icon={Brain} label="Yodlangan istisnolar" value={t.exceptionsMemorized} total={t.totalExceptions} />
          <Tile icon={Flame} label="Ketma-ket kunlar" value={data.streak} />
        </div>

        <Card>
          <CardHeader className="flex-row flex-wrap items-start justify-between gap-3">
            <div>
              <CardTitle>O&apos;qish faolligi</CardTitle>
              <CardDescription>{rangeTitle} — bajarilgan harakatlar soni</CardDescription>
            </div>
            <Segmented
              size="sm"
              ariaLabel="Davr"
              value={range}
              onChange={setRange}
              options={[
                { value: "daily", label: "Kunlik" },
                { value: "weekly", label: "Haftalik" },
                { value: "monthly", label: "Oylik" },
              ]}
            />
          </CardHeader>
          <CardContent className="pt-8">
            <BarChart data={series} unit="ta" labelEvery={range === "daily" ? 5 : 2} />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Target className="size-4 text-primary" /> O&apos;yinlardagi aniqlik
            </CardTitle>
            <CardDescription>
              {data.accuracy === null ? "Hali birorta o'yin o'ynalmagan." : `Umumiy aniqlik: ${data.accuracy}%`}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ul className="flex flex-col gap-3">
              {PRACTICE_MODES.map((mode) => {
                const m = modes.get(mode);
                return (
                  <li key={mode} className="grid grid-cols-[minmax(0,10rem)_1fr_4rem] items-center gap-3 text-sm sm:grid-cols-[14rem_1fr_6rem]">
                    <span className="truncate text-heading">{MODE_INFO[mode as PracticeMode].title}</span>
                    <Progress value={m?.accuracy ?? 0} label={MODE_INFO[mode as PracticeMode].title} />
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

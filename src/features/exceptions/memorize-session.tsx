"use client";

import { useQuery } from "@tanstack/react-query";
import { ArrowLeft, Brain, Eye, Lightbulb } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { ExampleList } from "@/components/learn/examples";
import { PageHeader } from "@/components/layout/page-header";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Segmented } from "@/components/ui/segmented";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState, ErrorState } from "@/components/ui/state";
import { apiFetch, buildQuery } from "@/lib/api-client";
import { EXCEPTION_STATUS_LABELS, type ExceptionStatus } from "@/lib/constants";
import type { Paginated } from "@/types/api";
import type { GrammarExceptionItem } from "@/types/content";
import { learningApi, useLearningAction } from "../learn/hooks";

type Scope = "not_memorized" | "learning" | "all";

export function MemorizeSession() {
  const [scope, setScope] = useState<Scope>("not_memorized");
  const [index, setIndex] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const { data, isPending, isError, error, refetch } = useQuery({
    queryKey: ["memorize", scope],
    queryFn: () =>
      apiFetch<Paginated<GrammarExceptionItem>>(`/api/content/exceptions${buildQuery({ pageSize: 50, status: scope === "all" ? "" : scope, sort: "az" })}`),
    staleTime: Infinity,
  });
  const mark = useLearningAction(({ id, status }: { id: string; status: ExceptionStatus }) => learningApi.exceptionStatus(id, status));

  const items = data?.items ?? [];
  const current = items[index];
  const next = (status: ExceptionStatus) => {
    mark.mutate({ id: current.id, status });
    setRevealed(false);
    setIndex((i) => i + 1);
  };

  const back = (
    <Link href="/exceptions" className={buttonVariants({ variant: "secondary" })}>
      <ArrowLeft /> Istisnolar
    </Link>
  );

  return (
    <>
      <PageHeader title="Istisnolarni yodlash" description="Sarlavhani o'qing, misollarni eslashga urinib ko'ring, keyin javobni oching." actions={back} />
      <div className="mx-auto flex max-w-2xl flex-col gap-5">
        <Segmented
          ariaLabel="Qaysi istisnolar"
          value={scope}
          onChange={(v) => {
            setScope(v);
            setIndex(0);
            setRevealed(false);
          }}
          options={[
            { value: "not_memorized", label: "Yodlanmagan" },
            { value: "learning", label: "O'rganilmoqda" },
            { value: "all", label: "Hammasi" },
          ]}
          className="self-start"
        />
        {isPending ? (
          <Skeleton className="h-72 rounded-2xl" />
        ) : isError ? (
          <ErrorState message={error.message} onRetry={() => refetch()} />
        ) : !current ? (
          <Card>
            <EmptyState
              icon={Brain}
              title={items.length ? "Barchasini ko'rib chiqdingiz!" : "Bu ro'yxatda istisno yo'q"}
              description={items.length ? "Natijalar saqlandi. Boshqa ro'yxatni tanlashingiz mumkin." : "Boshqa ro'yxatni tanlang yoki istisnolar qo'shing."}
              action={
                items.length > 0 && (
                  <Button
                    onClick={() => {
                      setIndex(0);
                      refetch();
                    }}
                  >
                    Qaytadan boshlash
                  </Button>
                )
              }
            />
          </Card>
        ) : (
          <>
            <div className="flex items-center gap-3 text-sm text-muted">
              <Progress value={(index / items.length) * 100} label="Jarayon" />
              <span className="shrink-0">
                {index + 1} / {items.length}
              </span>
            </div>
            <Card className="flex flex-col gap-5 p-6">
              <div>
                {current.category && <p className="text-xs text-muted">{current.category.name}</p>}
                <h2 className="mt-1 text-xl font-semibold">{current.title}</h2>
                {current.grammarTopic && <p className="mt-1 text-sm text-muted">Qoida: {current.grammarTopic.titleUz}</p>}
              </div>
              {revealed ? (
                <>
                  <ExampleList examples={current.examples} />
                  {current.explanation && <p className="whitespace-pre-line text-[15px]">{current.explanation}</p>}
                  {current.memoryTip && (
                    <div className="flex gap-3 rounded-xl bg-primary-soft p-3 text-sm text-heading">
                      <Lightbulb className="size-5 shrink-0 text-primary" />
                      <p>{current.memoryTip}</p>
                    </div>
                  )}
                </>
              ) : (
                <p className="rounded-xl bg-subtle px-4 py-6 text-center text-sm text-muted">
                  Bu istisnoga oid so&apos;zlar va sababini eslang...
                </p>
              )}
            </Card>
            {revealed ? (
              <div className="grid grid-cols-3 gap-2">
                {(["not_memorized", "learning", "memorized"] as const).map((s) => (
                  <Button key={s} variant={s === "memorized" ? "primary" : "secondary"} onClick={() => next(s)}>
                    {EXCEPTION_STATUS_LABELS[s]}
                  </Button>
                ))}
              </div>
            ) : (
              <Button size="lg" onClick={() => setRevealed(true)}>
                <Eye /> Javobni ko&apos;rsatish
              </Button>
            )}
          </>
        )}
      </div>
    </>
  );
}

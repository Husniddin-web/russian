"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, CheckCircle2, Languages } from "lucide-react";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { PageHeader } from "@/components/layout/page-header";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState, ErrorState } from "@/components/ui/state";
import { toast } from "@/components/ui/toast";
import { apiFetch } from "@/lib/api-client";
import { Link } from "@/i18n/navigation";
import type { ReviewGrade } from "@/lib/srs";
import { cn } from "@/lib/utils";
import type { Word } from "@/types/content";
import { learningApi } from "../learn/hooks";
import { Flashcard } from "./flashcard";

const GRADES: { grade: ReviewGrade; className: string }[] = [
  { grade: "again", className: "border-danger/30 text-danger hover:bg-danger-soft" },
  { grade: "hard", className: "" },
  { grade: "good", className: "" },
  { grade: "easy", className: "border-primary/30 text-primary hover:bg-primary-soft" },
];

export function ReviewSession() {
  const t = useTranslations("review");
  const tc = useTranslations("common");
  const tg = useTranslations("labels.grade");
  const queryClient = useQueryClient();
  const { data, isPending, isError, error, refetch } = useQuery({
    queryKey: ["review-queue"],
    queryFn: () => apiFetch<Word[]>("/api/review?limit=20"),
    staleTime: Infinity,
    refetchOnMount: "always",
  });
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [stats, setStats] = useState({ known: 0, again: 0 });

  const review = useMutation({
    mutationFn: ({ id, grade }: { id: string; grade: ReviewGrade }) => learningApi.review(id, grade),
    onError: (e) => toast.error(e.message),
  });

  const back = (
    <Link href="/vocabulary" className={buttonVariants({ variant: "secondary" })}>
      <ArrowLeft /> {t("backToVocab")}
    </Link>
  );

  if (isPending) return <Skeleton className="mx-auto h-80 max-w-xl rounded-2xl" />;
  if (isError) return <ErrorState message={error.message} onRetry={() => refetch()} />;

  const words = data;
  const done = index >= words.length;

  const answer = (grade: ReviewGrade) => {
    const word = words[index];
    review.mutate({ id: word.id, grade });
    setStats((s) => (grade === "again" ? { ...s, again: s.again + 1 } : { ...s, known: s.known + 1 }));
    setFlipped(false);
    setIndex((i) => i + 1);
    if (index + 1 >= words.length) {
      queryClient.invalidateQueries({ queryKey: ["dashboard"] });
      queryClient.invalidateQueries({ queryKey: ["content", "words"] });
    }
  };

  return (
    <>
      <PageHeader title={t("title")} description={t("subtitle")} actions={back} />
      {words.length === 0 ? (
        <Card>
          <EmptyState
            icon={Languages}
            title={t("nothing")}
            description={t("nothingHint")}
            action={back}
          />
        </Card>
      ) : done ? (
        <Card className="mx-auto max-w-xl">
          <EmptyState
            icon={CheckCircle2}
            title={t("done")}
            description={t("doneHint", { known: stats.known, again: stats.again })}
            action={
              <div className="flex gap-2">
                {back}
                <Button
                  onClick={() => {
                    setIndex(0);
                    setStats({ known: 0, again: 0 });
                    refetch();
                  }}
                >
                  {t("again")}
                </Button>
              </div>
            }
          />
        </Card>
      ) : (
        <div className="mx-auto flex max-w-xl flex-col gap-5">
          <div className="flex items-center gap-3 text-sm text-muted">
            <Progress value={(index / words.length) * 100} label={tc("progress")} />
            <span className="shrink-0">
              {index + 1} / {words.length}
            </span>
          </div>
          <Flashcard word={words[index]} flipped={flipped} onFlip={() => setFlipped((f) => !f)} />
          {flipped ? (
            <div className="grid animate-rise grid-cols-2 gap-2 sm:grid-cols-4">
              {GRADES.map(({ grade, className }) => (
                <Button key={grade} variant="secondary" className={cn("h-auto min-h-11 whitespace-normal py-2", className)} onClick={() => answer(grade)}>
                  {tg(grade)}
                </Button>
              ))}
            </div>
          ) : (
            <Button size="lg" onClick={() => setFlipped(true)}>
              {t("show")}
            </Button>
          )}
        </div>
      )}
    </>
  );
}

"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, CheckCircle2, Dumbbell, RotateCcw } from "lucide-react";
import { useTranslations } from "next-intl";
import { useMemo, useRef, useState } from "react";
import { PageHeader } from "@/components/layout/page-header";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState, ErrorState } from "@/components/ui/state";
import { Link } from "@/i18n/navigation";
import { apiFetch } from "@/lib/api-client";
import type { Exercise, GrammarExceptionItem, Word } from "@/types/content";
import type { PracticeData, PracticeMode } from "@/types/practice";
import { learningApi } from "../learn/hooks";
import {
  ChoiceGame,
  ExceptionRecallGame,
  FlashcardsGame,
  GenderGame,
  MatchGame,
  TranslationGame,
  WrittenExerciseGame,
  buildChoiceQuestions,
  type Answer,
} from "./games";
import { EMPTY_KEY, MODE_ICON } from "./modes";

const ROUND = 10;

/** Raund natijasi: foiz halqasi. */
function ScoreRing({ correct, total }: { correct: number; total: number }) {
  const pct = total ? correct / total : 0;
  const r = 52;
  const c = 2 * Math.PI * r;
  return (
    <div className="relative size-36">
      <svg viewBox="0 0 120 120" className="size-full -rotate-90">
        <circle cx="60" cy="60" r={r} fill="none" strokeWidth="10" className="stroke-subtle" />
        <circle
          cx="60"
          cy="60"
          r={r}
          fill="none"
          strokeWidth="10"
          strokeLinecap="round"
          className="stroke-primary transition-[stroke-dashoffset] duration-1000 ease-out"
          strokeDasharray={c}
          strokeDashoffset={c * (1 - pct)}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-3xl font-semibold tabular-nums text-heading">{Math.round(pct * 100)}%</span>
        <span className="text-sm tabular-nums text-muted">
          {correct} / {total}
        </span>
      </div>
    </div>
  );
}

export function PracticeSession({ mode }: { mode: PracticeMode }) {
  const t = useTranslations("practice");
  const tm = useTranslations("practice.modes");
  const tc = useTranslations("common");
  const Icon = MODE_ICON[mode];
  const queryClient = useQueryClient();
  const [round, setRound] = useState(0);
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<Answer[]>([]);
  const savedRound = useRef(-1);

  const { data, isPending, isError, error, refetch } = useQuery({
    queryKey: ["practice", mode, round],
    queryFn: () => apiFetch<PracticeData>(`/api/practice/data?mode=${mode}&limit=${ROUND}`),
    staleTime: Infinity,
  });

  const save = useMutation({
    mutationFn: learningApi.gameResult,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["dashboard"] });
      queryClient.invalidateQueries({ queryKey: ["statistics"] });
    },
  });

  const items = useMemo(() => {
    if (!data) return [];
    const words = data.words as unknown as Word[];
    switch (mode) {
      case "multiple_choice":
        return buildChoiceQuestions(words, [], ROUND);
      case "fill_blank":
        return data.exercises as unknown as Exercise[];
      case "exception_recall":
        return data.exceptions as unknown as GrammarExceptionItem[];
      default:
        return words;
    }
  }, [data, mode]);

  const minItems = mode === "match_pairs" ? 3 : 1;
  const total = mode === "match_pairs" ? Math.min(items.length, 6) : items.length;
  const finished = total > 0 && answers.length >= total;

  const finish = (all: Answer[]) => {
    if (savedRound.current === round) return;
    savedRound.current = round;
    save.mutate({
      mode,
      correct: all.filter((a) => a.correct).length,
      total: all.length,
      words: all.filter((a) => a.wordId && !a.wordId.startsWith("word-")).map((a) => ({ id: a.wordId!, correct: a.correct })),
    });
  };

  const onAnswer = (a: Answer) => {
    const next = [...answers, a];
    setAnswers(next);
    setIndex((i) => i + 1);
    if (next.length >= total) finish(next);
  };

  const restart = () => {
    setAnswers([]);
    setIndex(0);
    setRound((r) => r + 1);
  };

  const back = (
    <Link href="/practice" className={buttonVariants({ variant: "secondary" })}>
      <ArrowLeft /> {t("back")}
    </Link>
  );

  const correct = answers.filter((a) => a.correct).length;

  return (
    <>
      <PageHeader title={tm(mode)} description={tm(`${mode}Text`)} actions={back} />
      <div className="mx-auto flex max-w-2xl flex-col gap-5">
        {isPending ? (
          <Skeleton className="h-72 rounded-2xl" />
        ) : isError ? (
          <ErrorState message={error.message} onRetry={() => refetch()} />
        ) : items.length < minItems ? (
          <Card>
            <EmptyState icon={Dumbbell} title={t("notEnough")} description={t(`empty.${EMPTY_KEY[mode]}`)} action={back} />
          </Card>
        ) : finished ? (
          <Card className="flex animate-rise flex-col items-center gap-5 rounded-2xl px-6 py-10 text-center">
            <ScoreRing correct={correct} total={answers.length} />
            <div>
              <h2 className="text-xl font-semibold">{t("result", { correct, total: answers.length })}</h2>
              <p className="mt-1 text-sm text-muted">{correct === answers.length ? t("perfect") : t("mistakesAdded")}</p>
            </div>
            <div className="flex flex-wrap justify-center gap-2">
              {back}
              <Button onClick={restart}>
                <RotateCcw /> {t("playAgain")}
              </Button>
            </div>
          </Card>
        ) : (
          <>
            {mode !== "match_pairs" && (
              <div className="flex items-center gap-3">
                <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-primary-soft text-primary">
                  <Icon className="size-4" />
                </span>
                <div className="flex flex-1 gap-1" role="progressbar" aria-label={tc("progress")} aria-valuemin={0} aria-valuemax={total} aria-valuenow={index}>
                  {Array.from({ length: total }).map((_, i) => (
                    <span
                      key={i}
                      className={
                        i < answers.length
                          ? answers[i].correct
                            ? "h-2 flex-1 rounded-full bg-primary transition-colors"
                            : "h-2 flex-1 rounded-full bg-danger/60 transition-colors"
                          : i === index
                            ? "h-2 flex-1 rounded-full bg-primary/30"
                            : "h-2 flex-1 rounded-full bg-subtle"
                      }
                    />
                  ))}
                </div>
                <span className="flex shrink-0 items-center gap-1 rounded-full bg-primary-soft px-2.5 py-1 text-xs font-semibold tabular-nums text-primary">
                  <CheckCircle2 className="size-3.5" /> {correct}
                </span>
              </div>
            )}
            {mode === "flashcards" && <FlashcardsGame items={items as Word[]} index={index} onAnswer={onAnswer} />}
            {mode === "reverse_cards" && <FlashcardsGame reverse items={items as Word[]} index={index} onAnswer={onAnswer} />}
            {mode === "translation" && <TranslationGame key={index} items={items as Word[]} index={index} onAnswer={onAnswer} />}
            {mode === "multiple_choice" && (
              <ChoiceGame key={index} items={items as ReturnType<typeof buildChoiceQuestions>} index={index} onAnswer={onAnswer} />
            )}
            {mode === "gender" && <GenderGame key={index} items={items as Word[]} index={index} onAnswer={onAnswer} />}
            {mode === "fill_blank" && <WrittenExerciseGame key={index} items={items as Exercise[]} index={index} onAnswer={onAnswer} />}
            {mode === "exception_recall" && <ExceptionRecallGame items={items as GrammarExceptionItem[]} index={index} onAnswer={onAnswer} />}
            {mode === "match_pairs" && (
              <MatchGame
                key={round}
                items={items as Word[]}
                onDone={(all) => {
                  setAnswers(all);
                  finish(all);
                }}
              />
            )}
          </>
        )}
      </div>
    </>
  );
}

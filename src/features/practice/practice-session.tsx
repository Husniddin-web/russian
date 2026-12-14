"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, Dumbbell, Trophy } from "lucide-react";
import Link from "next/link";
import { useMemo, useRef, useState } from "react";
import { PageHeader } from "@/components/layout/page-header";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState, ErrorState } from "@/components/ui/state";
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
import { MODE_INFO } from "./modes";

const ROUND = 10;

const EMPTY_HINT: Record<PracticeMode, string> = {
  flashcards: "Lug'atga so'z qo'shing.",
  translation: "Lug'atga so'z qo'shing.",
  multiple_choice: "Kamida 4 ta so'z yoki variantli test mashqlari kerak.",
  match_pairs: "Kamida 3 ta so'z kerak.",
  fill_blank: "Misol gapi bor so'zlar yoki \"bo'sh joyni to'ldirish\" mashqlarini qo'shing.",
  gender: "Rodi belgilangan otlar kerak.",
  exception_recall: "Misollari bor istisnolarni qo'shing.",
  verb_conjugation: "Admin paneldan \"Fe'l tuslanishi\" turidagi mashqlarni qo'shing.",
};

export function PracticeSession({ mode }: { mode: PracticeMode }) {
  const info = MODE_INFO[mode];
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
        return buildChoiceQuestions(words, data.exercises as unknown as Exercise[], ROUND);
      case "fill_blank":
      case "verb_conjugation":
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
      <ArrowLeft /> Mashqlar
    </Link>
  );

  const correct = answers.filter((a) => a.correct).length;

  return (
    <>
      <PageHeader title={info.title} description={info.description} actions={back} />
      <div className="mx-auto flex max-w-2xl flex-col gap-5">
        {isPending ? (
          <Skeleton className="h-72 rounded-2xl" />
        ) : isError ? (
          <ErrorState message={error.message} onRetry={() => refetch()} />
        ) : items.length < minItems ? (
          <Card>
            <EmptyState icon={Dumbbell} title="Bu o'yin uchun ma'lumot yetarli emas" description={EMPTY_HINT[mode]} action={back} />
          </Card>
        ) : finished ? (
          <Card>
            <EmptyState
              icon={Trophy}
              title={`Natija: ${correct} / ${answers.length}`}
              description={
                correct === answers.length
                  ? "Ajoyib! Hammasi to'g'ri."
                  : "Xato qilingan so'zlar takrorlash ro'yxatiga qo'shildi."
              }
              action={
                <div className="flex gap-2">
                  {back}
                  <Button onClick={restart}>Yana o&apos;ynash</Button>
                </div>
              }
            />
          </Card>
        ) : (
          <>
            {mode !== "match_pairs" && (
              <div className="flex items-center gap-3 text-sm text-muted">
                <Progress value={(index / total) * 100} label="Jarayon" />
                <span className="shrink-0">
                  {index + 1} / {total}
                </span>
                <span className="shrink-0 text-primary">✓ {correct}</span>
              </div>
            )}
            {mode === "flashcards" && <FlashcardsGame items={items as Word[]} index={index} onAnswer={onAnswer} />}
            {mode === "translation" && <TranslationGame key={index} items={items as Word[]} index={index} onAnswer={onAnswer} />}
            {mode === "multiple_choice" && (
              <ChoiceGame key={index} items={items as ReturnType<typeof buildChoiceQuestions>} index={index} onAnswer={onAnswer} />
            )}
            {mode === "gender" && <GenderGame key={index} items={items as Word[]} index={index} onAnswer={onAnswer} />}
            {(mode === "fill_blank" || mode === "verb_conjugation") && (
              <WrittenExerciseGame key={index} items={items as Exercise[]} index={index} onAnswer={onAnswer} />
            )}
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

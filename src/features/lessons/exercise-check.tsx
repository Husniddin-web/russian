"use client";

import { CheckCircle2, XCircle } from "lucide-react";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import type { Exercise } from "@/types/content";

export function normalizeAnswer(value: string) {
  return value.trim().toLowerCase().replace(/ё/g, "е").replace(/[.!?,;:]+$/g, "").replace(/\s+/g, " ");
}

/** Bitta mashqni tekshirish (dars sahifasida). */
export function ExerciseCheck({ exercise, index }: { exercise: Exercise; index: number }) {
  const t = useTranslations("common");
  const [value, setValue] = useState("");
  const [result, setResult] = useState<boolean | null>(null);
  const check = (answer: string) => setResult(normalizeAnswer(answer) === normalizeAnswer(exercise.answer));

  return (
    <div className="flex flex-col gap-3 rounded-2xl border border-border bg-surface p-4 sm:p-5">
      <p lang="ru" className="text-[15px] text-heading">
        <span className="mr-2 text-muted">{index + 1}.</span>
        {exercise.question}
      </p>
      {exercise.options.length > 0 ? (
        <div className="grid gap-2 sm:grid-cols-2">
          {exercise.options.map((o) => (
            <button
              key={o}
              type="button"
              lang="ru"
              disabled={result !== null}
              onClick={() => {
                setValue(o);
                check(o);
              }}
              className={cn(
                "rounded-lg border border-border px-3 py-2 text-left text-sm hover:bg-subtle disabled:cursor-default",
                result !== null && normalizeAnswer(o) === normalizeAnswer(exercise.answer) && "border-primary bg-primary-soft text-primary",
                result === false && o === value && "border-danger bg-danger-soft text-danger",
              )}
            >
              {o}
            </button>
          ))}
        </div>
      ) : (
        <form
          className="flex gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            if (value.trim()) check(value);
          }}
        >
          <Input lang="ru" value={value} onChange={(e) => (setValue(e.target.value), setResult(null))} placeholder={t("yourAnswer")} />
          <Button type="submit" variant="secondary">
            {t("check")}
          </Button>
        </form>
      )}
      {result !== null && (
        <div className={cn("flex animate-rise items-start gap-2 text-sm", result ? "text-success" : "text-danger")}>
          {result ? <CheckCircle2 className="size-4 shrink-0" /> : <XCircle className="size-4 shrink-0" />}
          <div>
            <p>{result ? t("correct") : `${t("wrong")} ${t("correctAnswer", { answer: exercise.answer })}`}</p>
            {exercise.explanation && <p className="text-muted">{exercise.explanation}</p>}
          </div>
        </div>
      )}
    </div>
  );
}

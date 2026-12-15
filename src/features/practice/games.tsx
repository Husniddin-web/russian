"use client";

import { CheckCircle2, Lightbulb, RotateCw, XCircle } from "lucide-react";
import { useTranslations } from "next-intl";
import { useMemo, useState } from "react";
import { GenderBadge } from "@/components/learn/badges";
import { FlipCard } from "@/components/learn/flip-card";
import { SpeakButton } from "@/components/learn/speak-button";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { GENDER_LABELS, GENDERS, type Gender } from "@/lib/constants";
import { cn } from "@/lib/utils";
import type { Exercise, GrammarExceptionItem, Word } from "@/types/content";
import { normalizeAnswer } from "../lessons/exercise-check";

export type Answer = { correct: boolean; wordId?: string };
export type GameProps<T> = { items: T[]; onAnswer: (a: Answer) => void };

export function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** O'yin savoli turadigan asosiy kartochka: javobga qarab "pop" yoki "shake" animatsiyasi. */
function Stage({ result, className, children }: { result?: Answer | null; className?: string; children: React.ReactNode }) {
  return (
    <Card
      className={cn(
        "relative flex flex-col items-center justify-center gap-2 rounded-2xl p-8 text-center shadow-[0_1px_2px_rgb(15_23_42/0.04)] transition-colors",
        result?.correct === true && "animate-pop border-primary/50",
        result?.correct === false && "animate-shake border-danger/40",
        className,
      )}
    >
      {children}
    </Card>
  );
}

function Feedback({ correct, answer, note }: { correct: boolean; answer?: string; note?: string }) {
  const t = useTranslations("common");
  return (
    <div className={cn("flex animate-rise items-start gap-2 rounded-xl px-4 py-3 text-sm", correct ? "bg-primary-soft text-primary" : "bg-danger-soft text-danger")}>
      {correct ? <CheckCircle2 className="size-5 shrink-0" /> : <XCircle className="size-5 shrink-0" />}
      <div>
        <p className="font-medium">
          {correct ? t("correct") : t("wrong")}
          {!correct && answer && (
            <>
              {" "}
              <span lang="ru">{t("correctAnswer", { answer })}</span>
            </>
          )}
        </p>
        {note && <p className="text-heading/80">{note}</p>}
      </div>
    </div>
  );
}

/** Bitta savolli o'yinlar uchun umumiy qobiq: savol -> javob -> "Keyingisi". */
function useStep(onAnswer: (a: Answer) => void) {
  const [result, setResult] = useState<Answer | null>(null);
  return {
    result,
    answer: (a: Answer) => !result && setResult(a),
    next: () => {
      if (result) onAnswer(result);
      setResult(null);
    },
  };
}

function NextButton({ onClick }: { onClick: () => void }) {
  const t = useTranslations("common");
  return (
    <Button size="lg" onClick={onClick} autoFocus className="animate-rise">
      {t("next")}
    </Button>
  );
}

function optionClass(state: "idle" | "right" | "wrong" | "muted") {
  return cn(
    "min-h-12 rounded-xl border px-4 py-3 text-left text-[15px] transition-all duration-200 disabled:cursor-default",
    state === "idle" && "border-border bg-surface text-heading hover:-translate-y-0.5 hover:border-primary/40 hover:bg-primary-soft/40",
    state === "right" && "animate-pop border-primary bg-primary-soft text-primary",
    state === "wrong" && "animate-shake border-danger bg-danger-soft text-danger",
    state === "muted" && "border-border bg-surface text-muted opacity-60",
  );
}

/* 1. Kartochkalar (reverse: o'zbekcha -> ruscha) — aylanadigan kartochka */
export function FlashcardsGame({ items, index, onAnswer, reverse = false }: GameProps<Word> & { index: number; reverse?: boolean }) {
  const t = useTranslations("games");
  const tc = useTranslations("common");
  const [flipped, setFlipped] = useState(false);
  const w = items[index];
  const answer = (correct: boolean) => {
    setFlipped(false);
    onAnswer({ correct, wordId: w.id });
  };
  const russian = (
    <>
      <div className="absolute right-3 top-3" onClick={(e) => e.stopPropagation()}>
        <SpeakButton text={w.russian} audioUrl={w.audioUrl} />
      </div>
      <div className="absolute left-4 top-4">
        <GenderBadge value={w.gender} />
      </div>
      <p lang="ru" className="text-4xl font-semibold text-heading sm:text-5xl">
        {w.russian}
      </p>
      {w.transcription && <p className="mt-2 text-muted">[{w.transcription}]</p>}
    </>
  );
  const uzbek = <p className="text-3xl font-semibold text-heading sm:text-4xl">{w.uzbek}</p>;
  const backExtra = w.exampleRu && (
    <div className="mt-5 w-full max-w-md rounded-xl bg-subtle px-4 py-3">
      <p lang="ru" className="text-[15px] text-heading">
        {w.exampleRu}
      </p>
      {w.exampleUz && <p className="text-sm text-muted">{w.exampleUz}</p>}
    </div>
  );
  return (
    <div className="flex flex-col gap-4">
      <FlipCard
        key={w.id}
        flipped={flipped}
        onFlip={() => setFlipped((f) => !f)}
        label={tc("tapToFlip")}
        hint={tc("tapToFlip")}
        className="min-h-72"
        front={reverse ? uzbek : russian}
        back={
          <>
            {reverse ? russian : <p className="text-3xl font-semibold text-primary sm:text-4xl">{w.uzbek}</p>}
            {backExtra}
          </>
        }
      />
      {flipped ? (
        <div className="grid animate-rise grid-cols-2 gap-2">
          <Button variant="secondary" size="lg" onClick={() => answer(false)}>
            <XCircle /> {t("didntKnow")}
          </Button>
          <Button size="lg" onClick={() => answer(true)}>
            <CheckCircle2 /> {t("knew")}
          </Button>
        </div>
      ) : (
        <Button size="lg" variant="secondary" onClick={() => setFlipped(true)}>
          <RotateCw /> {t("flipFirst")}
        </Button>
      )}
    </div>
  );
}

/* 2. Tarjima o'yini: o'zbekcha -> ruscha yozish */
export function TranslationGame({ items, index, onAnswer }: GameProps<Word> & { index: number }) {
  const t = useTranslations("games");
  const tc = useTranslations("common");
  const w = items[index];
  const [value, setValue] = useState("");
  const [hint, setHint] = useState(false);
  const step = useStep((a) => {
    setValue("");
    setHint(false);
    onAnswer(a);
  });
  return (
    <div className="flex flex-col gap-4">
      <Stage result={step.result} className="min-h-56">
        <p className="text-xs font-medium uppercase tracking-wide text-muted">{t("translateTo")}</p>
        <p className="text-3xl font-semibold text-heading sm:text-4xl">{w.uzbek}</p>
        {hint && (
          <p lang="ru" className="animate-rise text-sm text-muted">
            {t("firstLetter", { letter: w.russian[0], count: w.russian.length })}
          </p>
        )}
      </Stage>
      {step.result ? (
        <>
          <Feedback correct={step.result.correct} answer={w.russian} note={w.exampleRu || undefined} />
          <NextButton onClick={step.next} />
        </>
      ) : (
        <form
          className="flex flex-col gap-2 sm:flex-row"
          onSubmit={(e) => {
            e.preventDefault();
            if (value.trim()) step.answer({ correct: normalizeAnswer(value) === normalizeAnswer(w.russian), wordId: w.id });
          }}
        >
          <Input lang="ru" autoFocus value={value} onChange={(e) => setValue(e.target.value)} placeholder={t("russianWord")} className="h-11" />
          <Button type="button" variant="secondary" size="lg" onClick={() => setHint(true)} disabled={hint}>
            <Lightbulb /> {tc("hint")}
          </Button>
          <Button type="submit" size="lg">
            {tc("check")}
          </Button>
        </form>
      )}
    </div>
  );
}

/* 3. Test: to'rt variantli savol */
export type ChoiceQuestion = { prompt: string; promptLang?: "ru"; options: string[]; answer: string; optionLang?: "ru"; note?: string; wordId?: string };

export function buildChoiceQuestions(words: Word[], exercises: Exercise[], limit: number): ChoiceQuestion[] {
  const fromExercises = exercises
    .filter((e) => e.options.length >= 2)
    .map((e) => ({ prompt: e.question, promptLang: "ru" as const, options: shuffle(e.options), answer: e.answer, optionLang: "ru" as const, note: e.explanation }));
  const fromWords = words.slice(0, limit).map((w) => {
    const distractors = shuffle(words.filter((x) => x.id !== w.id && x.uzbek !== w.uzbek).map((x) => x.uzbek)).slice(0, 3);
    return { prompt: w.russian, promptLang: "ru" as const, options: shuffle([w.uzbek, ...distractors]), answer: w.uzbek, wordId: w.id, note: w.exampleRu || undefined };
  });
  return shuffle([...fromExercises, ...fromWords.filter((q) => q.options.length >= 2)]).slice(0, limit);
}

export function ChoiceGame({ items, index, onAnswer }: GameProps<ChoiceQuestion> & { index: number }) {
  const t = useTranslations("games");
  const q = items[index];
  const [picked, setPicked] = useState<string | null>(null);
  const step = useStep((a) => {
    setPicked(null);
    onAnswer(a);
  });
  return (
    <div className="flex flex-col gap-4">
      <Stage result={step.result} className="min-h-48">
        <p className="text-xs font-medium uppercase tracking-wide text-muted">{t("chooseTranslation")}</p>
        <p lang={q.promptLang} className="text-3xl font-semibold text-heading sm:text-4xl">
          {q.prompt}
        </p>
        {q.promptLang === "ru" && <SpeakButton text={q.prompt} className="absolute right-3 top-3" />}
      </Stage>
      <div className="grid gap-2 sm:grid-cols-2">
        {q.options.map((o, i) => {
          const isAnswer = normalizeAnswer(o) === normalizeAnswer(q.answer);
          const state = !step.result ? "idle" : isAnswer ? "right" : picked === o ? "wrong" : "muted";
          return (
            <button
              key={o}
              type="button"
              lang={q.optionLang}
              disabled={!!step.result}
              onClick={() => {
                setPicked(o);
                step.answer({ correct: isAnswer, wordId: q.wordId });
              }}
              className={cn(optionClass(state), "flex items-center gap-3")}
            >
              <span className="flex size-7 shrink-0 items-center justify-center rounded-lg bg-subtle text-xs font-semibold text-muted">
                {String.fromCharCode(65 + i)}
              </span>
              {o}
            </button>
          );
        })}
      </div>
      {step.result && (
        <>
          <Feedback correct={step.result.correct} note={q.note} />
          <NextButton onClick={step.next} />
        </>
      )}
    </div>
  );
}

/* 4. Juftlarni topish: bitta raund = 6 juft */
export function MatchGame({ items, onDone }: { items: Word[]; onDone: (answers: Answer[]) => void }) {
  const t = useTranslations("games");
  const round = useMemo(() => items.slice(0, 6), [items]);
  const right = useMemo(() => shuffle(round), [round]);
  const [selected, setSelected] = useState<string | null>(null);
  const [matched, setMatched] = useState<Set<string>>(new Set());
  const [wrong, setWrong] = useState<string | null>(null);
  const [mistakes, setMistakes] = useState<Set<string>>(new Set());

  const pick = (id: string) => {
    if (!selected) return;
    if (id === selected) {
      const next = new Set(matched).add(id);
      setMatched(next);
      setSelected(null);
      if (next.size === round.length) onDone(round.map((w) => ({ correct: !mistakes.has(w.id), wordId: w.id })));
    } else {
      setWrong(id);
      setMistakes((m) => new Set(m).add(selected));
      setTimeout(() => setWrong(null), 450);
    }
  };

  const tile = "min-h-14 w-full rounded-xl border px-3 py-2 text-[15px] font-medium transition-all duration-300 disabled:cursor-default";
  const done = "scale-95 border-primary/30 bg-primary-soft text-primary opacity-60";
  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-between text-sm text-muted">
        <p>{t("matchHint")}</p>
        <span className="shrink-0 tabular-nums text-primary">
          {matched.size} / {round.length}
        </span>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div className="flex flex-col gap-2">
          {round.map((w) => (
            <button
              key={w.id}
              type="button"
              lang="ru"
              disabled={matched.has(w.id)}
              onClick={() => setSelected(w.id)}
              className={cn(
                tile,
                matched.has(w.id)
                  ? done
                  : selected === w.id
                    ? "-translate-y-0.5 border-primary bg-primary text-white shadow-[0_8px_20px_-10px_rgb(37_99_235/0.6)]"
                    : "border-border bg-surface text-heading hover:border-primary/40",
              )}
            >
              {w.russian}
            </button>
          ))}
        </div>
        <div className="flex flex-col gap-2">
          {right.map((w) => (
            <button
              key={w.id}
              type="button"
              disabled={matched.has(w.id) || !selected}
              onClick={() => pick(w.id)}
              className={cn(
                tile,
                matched.has(w.id)
                  ? done
                  : wrong === w.id
                    ? "animate-shake border-danger bg-danger-soft text-danger"
                    : selected
                      ? "border-border bg-surface text-heading hover:border-primary/40 hover:bg-primary-soft/40"
                      : "border-border bg-surface text-heading",
              )}
            >
              {w.uzbek}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

/* 5. Bo'sh joyni to'ldirish */
export function WrittenExerciseGame({ items, index, onAnswer }: GameProps<Exercise> & { index: number }) {
  const t = useTranslations("games");
  const tc = useTranslations("common");
  const ex = items[index];
  const [value, setValue] = useState("");
  const [picked, setPicked] = useState<string | null>(null);
  const step = useStep((a) => {
    setValue("");
    setPicked(null);
    onAnswer(a);
  });
  const check = (v: string) => step.answer({ correct: normalizeAnswer(v) === normalizeAnswer(ex.answer), wordId: ex.wordId });
  return (
    <div className="flex flex-col gap-4">
      <Stage result={step.result} className="min-h-48">
        <p className="text-xs font-medium uppercase tracking-wide text-muted">{t("fillHint")}</p>
        <p lang="ru" className="text-2xl font-medium leading-relaxed text-heading">
          {ex.question}
        </p>
      </Stage>
      {ex.options.length > 1 && !step.result ? (
        <div className="grid gap-2 sm:grid-cols-2">
          {ex.options.map((o) => (
            <button key={o} type="button" lang="ru" className={optionClass("idle")} onClick={() => (setPicked(o), check(o))}>
              {o}
            </button>
          ))}
        </div>
      ) : !step.result ? (
        <form
          className="flex flex-col gap-2 sm:flex-row"
          onSubmit={(e) => {
            e.preventDefault();
            if (value.trim()) check(value);
          }}
        >
          <Input lang="ru" autoFocus value={value} onChange={(e) => setValue(e.target.value)} placeholder={tc("yourAnswer")} className="h-11" />
          <Button type="submit" size="lg">
            {tc("check")}
          </Button>
        </form>
      ) : null}
      {step.result && (
        <>
          {picked && !step.result.correct && <p className="text-sm text-muted">{t("youPicked", { value: picked })}</p>}
          <Feedback correct={step.result.correct} answer={ex.answer} note={ex.explanation || undefined} />
          <NextButton onClick={step.next} />
        </>
      )}
    </div>
  );
}

/* 6. Rod o'yini */
export function GenderGame({ items, index, onAnswer }: GameProps<Word> & { index: number }) {
  const t = useTranslations("games");
  const w = items[index];
  const step = useStep(onAnswer);
  const [picked, setPicked] = useState<Gender | null>(null);
  return (
    <div className="flex flex-col gap-4">
      <Stage result={step.result} className="min-h-56">
        <SpeakButton text={w.russian} audioUrl={w.audioUrl} className="absolute right-3 top-3" />
        <p className="text-xs font-medium uppercase tracking-wide text-muted">{t("whichGender")}</p>
        <p lang="ru" className="text-4xl font-semibold text-heading sm:text-5xl">
          {w.russian}
        </p>
        <p className="text-muted">{w.uzbek}</p>
      </Stage>
      <div className="grid grid-cols-3 gap-2">
        {GENDERS.map((g) => {
          const state = !step.result ? "idle" : g === w.gender ? "right" : picked === g ? "wrong" : "muted";
          return (
            <button
              key={g}
              type="button"
              lang="ru"
              disabled={!!step.result}
              onClick={() => {
                setPicked(g);
                step.answer({ correct: g === w.gender, wordId: w.id });
              }}
              className={cn(optionClass(state), "h-16 text-center text-2xl font-semibold")}
            >
              {GENDER_LABELS[g]}
            </button>
          );
        })}
      </div>
      {step.result && (
        <>
          <Feedback correct={step.result.correct} answer={w.gender ? GENDER_LABELS[w.gender] : undefined} note={w.notes || undefined} />
          <NextButton onClick={() => (setPicked(null), step.next())} />
        </>
      )}
    </div>
  );
}

/* 7. Istisnolarni eslash: kartochka old tomonida o'zbekcha, orqasida ruscha */
export function ExceptionRecallGame({ items, index, onAnswer }: GameProps<GrammarExceptionItem> & { index: number }) {
  const t = useTranslations("games");
  const tc = useTranslations("common");
  const ex = items[index];
  const [flipped, setFlipped] = useState(false);
  const answer = (correct: boolean) => {
    setFlipped(false);
    onAnswer({ correct });
  };
  return (
    <div className="flex flex-col gap-4">
      <FlipCard
        key={ex.id}
        flipped={flipped}
        onFlip={() => setFlipped((f) => !f)}
        label={ex.title}
        hint={tc("tapToFlip")}
        className="min-h-72"
        front={
          <div className="flex w-full flex-col items-center gap-3">
            <p className="text-xs font-medium uppercase tracking-wide text-muted">{t("recallFront")}</p>
            <h2 className="text-xl font-semibold">{ex.title}</h2>
            <ul className="flex w-full max-w-md flex-col gap-2">
              {ex.examples.map((e, i) => (
                <li key={i} className="rounded-xl bg-subtle px-4 py-2 text-[15px]">
                  {e.uz || "—"}
                </li>
              ))}
            </ul>
          </div>
        }
        back={
          <div className="flex w-full flex-col items-center gap-3">
            <h2 className="text-lg font-semibold">{ex.title}</h2>
            <ul className="flex w-full max-w-md flex-col gap-2">
              {ex.examples.map((e, i) => (
                <li key={i} className="rounded-xl border border-border px-4 py-2">
                  <p lang="ru" className="font-medium text-heading">
                    {e.ru}
                  </p>
                  {e.uz && <p className="text-sm text-muted">{e.uz}</p>}
                </li>
              ))}
            </ul>
            {ex.memoryTip && <p className="w-full max-w-md rounded-xl bg-primary-soft p-3 text-left text-sm text-heading">{ex.memoryTip}</p>}
          </div>
        }
      />
      {flipped ? (
        <div className="grid animate-rise grid-cols-2 gap-2">
          <Button variant="secondary" size="lg" onClick={() => answer(false)}>
            <XCircle /> {t("forgot")}
          </Button>
          <Button size="lg" onClick={() => answer(true)}>
            <CheckCircle2 /> {t("remembered")}
          </Button>
        </div>
      ) : (
        <Button size="lg" variant="secondary" onClick={() => setFlipped(true)}>
          <RotateCw /> {t("flipFirst")}
        </Button>
      )}
    </div>
  );
}

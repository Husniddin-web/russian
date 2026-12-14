"use client";

import { CheckCircle2, Eye, XCircle } from "lucide-react";
import { useMemo, useState } from "react";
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

function Feedback({ correct, answer, note }: { correct: boolean; answer?: string; note?: string }) {
  return (
    <div className={cn("flex items-start gap-2 rounded-xl px-4 py-3 text-sm", correct ? "bg-primary-soft text-primary" : "bg-danger-soft text-danger")}>
      {correct ? <CheckCircle2 className="size-5 shrink-0" /> : <XCircle className="size-5 shrink-0" />}
      <div>
        <p className="font-medium">
          {correct ? "To'g'ri!" : "Noto'g'ri."}
          {!correct && answer && (
            <>
              {" "}
              To&apos;g&apos;ri javob: <span lang="ru">{answer}</span>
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
  return (
    <Button size="lg" onClick={onClick} autoFocus>
      Keyingisi
    </Button>
  );
}

/* 1. Kartochkalar (reverse: o'zbekcha -> ruscha) */
export function FlashcardsGame({ items, index, onAnswer, reverse = false }: GameProps<Word> & { index: number; reverse?: boolean }) {
  const [shown, setShown] = useState(false);
  const w = items[index];
  const answer = (correct: boolean) => {
    setShown(false);
    onAnswer({ correct, wordId: w.id });
  };
  return (
    <div className="flex flex-col gap-4">
      <Card className="relative flex min-h-64 flex-col items-center justify-center gap-2 p-8 text-center">
        {(!reverse || shown) && <SpeakButton text={w.russian} audioUrl={w.audioUrl} className="absolute right-3 top-3" />}
        {reverse ? (
          <p className="text-4xl font-semibold text-heading">{w.uzbek}</p>
        ) : (
          <>
            <p lang="ru" className="text-4xl font-semibold text-heading">
              {w.russian}
            </p>
            {w.transcription && <p className="text-muted">[{w.transcription}]</p>}
          </>
        )}
        {shown && (
          <div className="mt-4 border-t border-border pt-4">
            {reverse ? (
              <p lang="ru" className="text-2xl font-semibold text-primary">
                {w.russian}
                {w.transcription && <span className="ml-2 text-base font-normal text-muted">[{w.transcription}]</span>}
              </p>
            ) : (
              <p className="text-2xl font-semibold text-primary">{w.uzbek}</p>
            )}
            {w.exampleRu && (
              <p lang="ru" className="mt-2 text-sm">
                {w.exampleRu}
              </p>
            )}
          </div>
        )}
      </Card>
      {shown ? (
        <div className="grid grid-cols-2 gap-2">
          <Button variant="secondary" size="lg" onClick={() => answer(false)}>
            Bilmadim
          </Button>
          <Button size="lg" onClick={() => answer(true)}>
            Bildim
          </Button>
        </div>
      ) : (
        <Button size="lg" onClick={() => setShown(true)}>
          <Eye /> {reverse ? "Ruschasini ko'rsatish" : "Tarjimani ko'rsatish"}
        </Button>
      )}
    </div>
  );
}

/* 2. Tarjima o'yini: o'zbekcha -> ruscha yozish */
export function TranslationGame({ items, index, onAnswer }: GameProps<Word> & { index: number }) {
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
      <Card className="flex flex-col items-center gap-2 p-8 text-center">
        <p className="text-sm text-muted">Ruschaga tarjima qiling</p>
        <p className="text-3xl font-semibold text-heading">{w.uzbek}</p>
        {hint && (
          <p lang="ru" className="text-sm text-muted">
            Birinchi harf: {w.russian[0]}… ({w.russian.length} ta harf)
          </p>
        )}
      </Card>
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
          <Input lang="ru" autoFocus value={value} onChange={(e) => setValue(e.target.value)} placeholder="Ruscha so'z..." className="h-11" />
          <Button type="button" variant="secondary" size="lg" onClick={() => setHint(true)} disabled={hint}>
            Yordam
          </Button>
          <Button type="submit" size="lg">
            Tekshirish
          </Button>
        </form>
      )}
    </div>
  );
}

/* 3. Test: so'z yoki admin yaratgan test savollari */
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
  const q = items[index];
  const [picked, setPicked] = useState<string | null>(null);
  const step = useStep((a) => {
    setPicked(null);
    onAnswer(a);
  });
  return (
    <div className="flex flex-col gap-4">
      <Card className="flex flex-col items-center gap-2 p-8 text-center">
        <p lang={q.promptLang} className="text-3xl font-semibold text-heading">
          {q.prompt}
        </p>
      </Card>
      <div className="grid gap-2 sm:grid-cols-2">
        {q.options.map((o) => {
          const isAnswer = normalizeAnswer(o) === normalizeAnswer(q.answer);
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
              className={cn(
                "min-h-12 rounded-xl border border-border bg-surface px-4 py-3 text-left text-[15px] text-heading hover:bg-subtle disabled:cursor-default",
                step.result && isAnswer && "border-primary bg-primary-soft text-primary",
                step.result && !isAnswer && picked === o && "border-danger bg-danger-soft text-danger",
              )}
            >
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

/* 4. Juftlarni topish: bitta raund = 5 juft */
export function MatchGame({ items, onDone }: { items: Word[]; onDone: (answers: Answer[]) => void }) {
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
      setTimeout(() => setWrong(null), 500);
    }
  };

  const cell = "min-h-12 w-full rounded-xl border px-3 py-2 text-[15px] transition-colors disabled:cursor-default";
  return (
    <div className="flex flex-col gap-3">
      <p className="text-sm text-muted">Chapdan ruscha so&apos;zni, keyin o&apos;ngdan uning tarjimasini tanlang.</p>
      <div className="grid grid-cols-2 gap-2">
        <div className="flex flex-col gap-2">
          {round.map((w) => (
            <button
              key={w.id}
              type="button"
              lang="ru"
              disabled={matched.has(w.id)}
              onClick={() => setSelected(w.id)}
              className={cn(
                cell,
                matched.has(w.id) ? "border-transparent bg-subtle text-muted" : selected === w.id ? "border-primary bg-primary-soft text-primary" : "border-border bg-surface text-heading hover:bg-subtle",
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
                cell,
                matched.has(w.id) ? "border-transparent bg-subtle text-muted" : wrong === w.id ? "border-danger bg-danger-soft text-danger" : "border-border bg-surface text-heading hover:bg-subtle",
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

/* 5 va 8. Bo'sh joy va fe'llar: yozma javobli mashqlar */
export function WrittenExerciseGame({ items, index, onAnswer }: GameProps<Exercise> & { index: number }) {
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
      <Card className="p-8 text-center">
        <p lang="ru" className="text-2xl font-medium leading-relaxed text-heading">
          {ex.question}
        </p>
      </Card>
      {ex.options.length > 1 && !step.result ? (
        <div className="grid gap-2 sm:grid-cols-2">
          {ex.options.map((o) => (
            <Button key={o} lang="ru" variant="secondary" size="lg" onClick={() => (setPicked(o), check(o))}>
              {o}
            </Button>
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
          <Input lang="ru" autoFocus value={value} onChange={(e) => setValue(e.target.value)} placeholder="Javobingiz..." className="h-11" />
          <Button type="submit" size="lg">
            Tekshirish
          </Button>
        </form>
      ) : null}
      {step.result && (
        <>
          {picked && !step.result.correct && <p className="text-sm text-muted">Siz tanladingiz: {picked}</p>}
          <Feedback correct={step.result.correct} answer={ex.answer} note={ex.explanation || undefined} />
          <NextButton onClick={step.next} />
        </>
      )}
    </div>
  );
}

/* 6. Rod o'yini */
export function GenderGame({ items, index, onAnswer }: GameProps<Word> & { index: number }) {
  const w = items[index];
  const step = useStep(onAnswer);
  const [picked, setPicked] = useState<Gender | null>(null);
  return (
    <div className="flex flex-col gap-4">
      <Card className="relative flex flex-col items-center gap-2 p-10 text-center">
        <SpeakButton text={w.russian} audioUrl={w.audioUrl} className="absolute right-3 top-3" />
        <p lang="ru" className="text-4xl font-semibold text-heading">
          {w.russian}
        </p>
        <p className="text-muted">{w.uzbek}</p>
      </Card>
      <div className="grid grid-cols-3 gap-2">
        {GENDERS.map((g) => (
          <button
            key={g}
            type="button"
            lang="ru"
            disabled={!!step.result}
            onClick={() => {
              setPicked(g);
              step.answer({ correct: g === w.gender, wordId: w.id });
            }}
            className={cn(
              "h-14 rounded-xl border border-border bg-surface text-xl font-semibold text-heading hover:bg-subtle disabled:cursor-default",
              step.result && g === w.gender && "border-primary bg-primary-soft text-primary",
              step.result && g !== w.gender && picked === g && "border-danger bg-danger-soft text-danger",
            )}
          >
            {GENDER_LABELS[g]}
          </button>
        ))}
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

/* 7. Istisnolarni eslash: o'zbekcha tarjimadan ruschasini eslash */
export function ExceptionRecallGame({ items, index, onAnswer }: GameProps<GrammarExceptionItem> & { index: number }) {
  const ex = items[index];
  const [shown, setShown] = useState(false);
  return (
    <div className="flex flex-col gap-4">
      <Card className="flex flex-col gap-4 p-6">
        <div>
          {ex.category && <p className="text-xs text-muted">{ex.category.name}</p>}
          <h2 className="mt-1 text-xl font-semibold">{ex.title}</h2>
        </div>
        <div className="flex flex-col gap-2">
          {ex.examples.map((e, i) => (
            <div key={i} className="rounded-xl border border-border px-4 py-2.5">
              <p className="text-sm text-muted">{e.uz || "—"}</p>
              <p lang="ru" className={cn("font-medium text-heading", !shown && "select-none blur-sm")} aria-hidden={!shown}>
                {e.ru}
              </p>
            </div>
          ))}
        </div>
        {shown && ex.memoryTip && <p className="rounded-xl bg-primary-soft p-3 text-sm text-heading">{ex.memoryTip}</p>}
      </Card>
      {shown ? (
        <div className="grid grid-cols-2 gap-2">
          <Button variant="secondary" size="lg" onClick={() => (setShown(false), onAnswer({ correct: false }))}>
            Eslay olmadim
          </Button>
          <Button size="lg" onClick={() => (setShown(false), onAnswer({ correct: true }))}>
            Esladim
          </Button>
        </div>
      ) : (
        <Button size="lg" onClick={() => setShown(true)}>
          <Eye /> Ruschasini ko&apos;rsatish
        </Button>
      )}
    </div>
  );
}

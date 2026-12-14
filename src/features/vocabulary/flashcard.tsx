"use client";

import { RotateCw } from "lucide-react";
import { SpeakButton } from "@/components/learn/speak-button";
import { GENDER_LABELS } from "@/lib/constants";
import { cn } from "@/lib/utils";
import type { Word } from "@/types/content";

/** Old tomoni: ruscha so'z va talaffuz. Orqa tomoni: tarjima, misol, izoh. */
export function Flashcard({ word, flipped, onFlip }: { word: Word; flipped: boolean; onFlip: () => void }) {
  return (
    <div
      role="button"
      tabIndex={0}
      onClick={onFlip}
      onKeyDown={(e) => (e.key === " " || e.key === "Enter") && (e.preventDefault(), onFlip())}
      aria-label={flipped ? "Kartochka: orqa tomoni" : "Kartochka: old tomoni. Ochish uchun bosing"}
      className="relative flex min-h-80 w-full cursor-pointer select-none flex-col items-center justify-center rounded-2xl border border-border bg-surface px-6 py-10 text-center outline-none focus-visible:border-primary"
    >
      <div className="absolute right-3 top-3">
        <SpeakButton text={word.russian} audioUrl={word.audioUrl} />
      </div>
      <p lang="ru" className={cn("font-semibold text-heading", flipped ? "text-2xl" : "text-4xl sm:text-5xl")}>
        {word.russian}
      </p>
      {word.transcription && <p className="mt-2 text-muted">[{word.transcription}]</p>}
      {word.gender && (
        <p lang="ru" className="mt-1 text-sm text-primary">
          {GENDER_LABELS[word.gender]}
        </p>
      )}

      {flipped ? (
        <div className="mt-6 flex w-full max-w-md flex-col gap-4 border-t border-border pt-6">
          <p className="text-2xl font-semibold text-primary">{word.uzbek}</p>
          {word.exampleRu && (
            <div>
              <p lang="ru" className="text-[15px] text-heading">
                {word.exampleRu}
              </p>
              {word.exampleUz && <p className="text-sm text-muted">{word.exampleUz}</p>}
            </div>
          )}
          {word.plural && (
            <p className="text-sm text-muted">
              Ko&apos;plik: <span lang="ru" className="text-heading">{word.plural}</span>
            </p>
          )}
          {word.notes && <p className="text-sm text-muted">{word.notes}</p>}
        </div>
      ) : (
        <p className="mt-8 flex items-center gap-1.5 text-xs text-muted">
          <RotateCw className="size-3.5" /> Tarjimani ko&apos;rish uchun bosing
        </p>
      )}
    </div>
  );
}

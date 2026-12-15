"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";
import { GenderBadge } from "@/components/learn/badges";
import { FlipCard } from "@/components/learn/flip-card";
import { SpeakButton } from "@/components/learn/speak-button";
import { cn } from "@/lib/utils";
import type { Word } from "@/types/content";

type WordLike = Pick<Word, "id" | "russian" | "uzbek" | "transcription" | "gender"> &
  Partial<Pick<Word, "exampleRu" | "exampleUz" | "plural" | "audioUrl" | "partOfSpeech">>;

/**
 * Lug'at kartochkasi: old tomonida ruscha so'z, bosilganda aylanib tarjima, misol va ko'plik shaklini ko'rsatadi.
 * `actions` old tomonning yuqori o'ng burchagiga qo'yiladi (sevimli, takrorlash...).
 */
export function WordFlipCard({ word, actions, size = "md", className }: { word: WordLike; actions?: React.ReactNode; size?: "sm" | "md"; className?: string }) {
  const t = useTranslations("common");
  const tp = useTranslations("labels.pos");
  const [flipped, setFlipped] = useState(false);
  const small = size === "sm";
  return (
    <FlipCard
      flipped={flipped}
      onFlip={() => setFlipped((f) => !f)}
      label={`${word.russian} — ${t("tapToFlip")}`}
      hint={small ? undefined : t("tapToFlip")}
      className={cn(small ? "min-h-36" : "min-h-52", className)}
      faceClassName={small ? "p-4" : "p-5"}
      front={
        <>
          <div className="absolute left-2 top-2 flex items-center gap-1">
            <GenderBadge value={word.gender} />
            {!small && word.partOfSpeech && <span className="text-[11px] text-muted">{tp(word.partOfSpeech)}</span>}
          </div>
          <div className="absolute right-1 top-1 flex items-center" onClick={(e) => e.stopPropagation()}>
            <SpeakButton text={word.russian} audioUrl={word.audioUrl} />
            {actions}
          </div>
          <p lang="ru" className={cn("mt-4 font-semibold text-heading", small ? "text-xl" : "text-2xl sm:text-3xl")}>
            {word.russian}
          </p>
          {word.transcription && <p className="mt-1 text-sm text-muted">[{word.transcription}]</p>}
        </>
      }
      back={
        <div className="flex w-full flex-col items-center gap-2">
          <p className={cn("font-semibold text-primary", small ? "text-lg" : "text-2xl")}>{word.uzbek}</p>
          <p lang="ru" className="text-sm text-muted">
            {word.russian}
          </p>
          {!small && word.exampleRu && (
            <div className="mt-2 w-full rounded-xl bg-subtle px-3 py-2 text-left">
              <p lang="ru" className="text-sm text-heading">
                {word.exampleRu}
              </p>
              {word.exampleUz && <p className="text-xs text-muted">{word.exampleUz}</p>}
            </div>
          )}
          {!small && word.plural && (
            <p className="text-xs text-muted">
              {t("plural")}: <span lang="ru" className="text-heading">{word.plural}</span>
            </p>
          )}
        </div>
      }
    />
  );
}

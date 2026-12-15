"use client";

import { useTranslations } from "next-intl";
import { GenderBadge } from "@/components/learn/badges";
import { FlipCard } from "@/components/learn/flip-card";
import { SpeakButton } from "@/components/learn/speak-button";
import type { Word } from "@/types/content";

/** Katta takrorlash kartochkasi. Old tomoni: ruscha so'z. Orqa tomoni: tarjima, misol, izoh. */
export function Flashcard({ word, flipped, onFlip }: { word: Word; flipped: boolean; onFlip: () => void }) {
  const t = useTranslations("common");
  return (
    <FlipCard
      key={word.id}
      flipped={flipped}
      onFlip={onFlip}
      label={`${word.russian} — ${t("tapToFlip")}`}
      hint={t("tapToFlip")}
      className="min-h-80"
      faceClassName="px-6 py-10"
      front={
        <>
          <div className="absolute right-3 top-3" onClick={(e) => e.stopPropagation()}>
            <SpeakButton text={word.russian} audioUrl={word.audioUrl} />
          </div>
          <div className="absolute left-4 top-4">
            <GenderBadge value={word.gender} />
          </div>
          <p lang="ru" className="text-4xl font-semibold text-heading sm:text-5xl">
            {word.russian}
          </p>
          {word.transcription && <p className="mt-2 text-muted">[{word.transcription}]</p>}
        </>
      }
      back={
        <div className="flex w-full max-w-md flex-col items-center gap-4">
          <p className="text-3xl font-semibold text-primary">{word.uzbek}</p>
          <p lang="ru" className="text-muted">
            {word.russian}
            {word.transcription && <span className="ml-2 text-sm">[{word.transcription}]</span>}
          </p>
          {word.exampleRu && (
            <div className="w-full rounded-xl bg-subtle px-4 py-3">
              <p lang="ru" className="text-[15px] text-heading">
                {word.exampleRu}
              </p>
              {word.exampleUz && <p className="text-sm text-muted">{word.exampleUz}</p>}
            </div>
          )}
          {word.plural && (
            <p className="text-sm text-muted">
              {t("plural")}: <span lang="ru" className="text-heading">{word.plural}</span>
            </p>
          )}
          {word.notes && <p className="text-sm text-muted">{word.notes}</p>}
        </div>
      }
    />
  );
}

"use client";

import { useTranslations } from "next-intl";
import { Badge } from "@/components/ui/badge";
import { GENDER_LABELS, type Difficulty, type Gender } from "@/lib/constants";

export function DifficultyBadge({ value }: { value?: Difficulty | null }) {
  const t = useTranslations("labels.difficulty");
  if (!value) return null;
  return <Badge variant="outline">{t(value)}</Badge>;
}

export function GenderBadge({ value }: { value?: Gender | null }) {
  if (!value) return null;
  return (
    <Badge variant="primary" lang="ru">
      {GENDER_LABELS[value]}
    </Badge>
  );
}

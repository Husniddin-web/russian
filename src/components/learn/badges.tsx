import { Badge } from "@/components/ui/badge";
import { DIFFICULTY_LABELS, GENDER_LABELS, type Difficulty, type Gender } from "@/lib/constants";

export function DifficultyBadge({ value }: { value?: Difficulty | null }) {
  if (!value) return null;
  return <Badge variant="outline">{DIFFICULTY_LABELS[value]}</Badge>;
}

export function GenderBadge({ value }: { value?: Gender | null }) {
  if (!value) return null;
  return (
    <Badge variant="primary" lang="ru">
      {GENDER_LABELS[value]}
    </Badge>
  );
}

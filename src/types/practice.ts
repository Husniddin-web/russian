export const PRACTICE_MODES = [
  "flashcards",
  "translation",
  "multiple_choice",
  "match_pairs",
  "fill_blank",
  "gender",
  "exception_recall",
  "reverse_cards",
] as const;
export type PracticeMode = (typeof PRACTICE_MODES)[number];

export type PracticeData = {
  words: Record<string, unknown>[];
  exercises: Record<string, unknown>[];
  exceptions: Record<string, unknown>[];
};

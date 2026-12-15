import { Brain, Copy, Layers, ListChecks, Puzzle, Repeat, Type, Users, type LucideIcon } from "lucide-react";
import type { PracticeMode } from "@/types/practice";

/** Har bir o'yin uchun ikonka va bo'sh holat izohi. Nomlar tarjima fayllarida: practice.modes.<mode>. */
export const MODE_ICON: Record<PracticeMode, LucideIcon> = {
  flashcards: Layers,
  reverse_cards: Repeat,
  translation: Type,
  multiple_choice: ListChecks,
  match_pairs: Puzzle,
  fill_blank: Copy,
  gender: Users,
  exception_recall: Brain,
};

export const EMPTY_KEY: Record<PracticeMode, "words" | "choice" | "match" | "fill" | "gender" | "exceptions"> = {
  flashcards: "words",
  reverse_cards: "words",
  translation: "words",
  multiple_choice: "choice",
  match_pairs: "match",
  fill_blank: "fill",
  gender: "gender",
  exception_recall: "exceptions",
};

export const WORD_GAMES: PracticeMode[] = ["flashcards", "reverse_cards", "multiple_choice", "match_pairs", "translation", "fill_blank", "gender"];
export const EXCEPTION_GAMES: PracticeMode[] = ["exception_recall"];

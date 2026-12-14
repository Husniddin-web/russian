// Klient va server uchun umumiy qiymatlar.

export const LEVELS = ["A0", "A1", "A2", "B1", "B2"] as const;
export type Level = (typeof LEVELS)[number];

export const LEVEL_LABELS: Record<Level, string> = {
  A0: "A0 — Noldan boshlash",
  A1: "A1 — Boshlang'ich",
  A2: "A2 — Elementary",
  B1: "B1 — Intermediate",
  B2: "B2 — Upper Intermediate",
};

export const DIFFICULTIES = ["easy", "medium", "hard"] as const;
export type Difficulty = (typeof DIFFICULTIES)[number];
export const DIFFICULTY_LABELS: Record<Difficulty, string> = {
  easy: "Oson",
  medium: "O'rtacha",
  hard: "Qiyin",
};

export const GENDERS = ["masculine", "feminine", "neuter"] as const;
export type Gender = (typeof GENDERS)[number];
export const GENDER_LABELS: Record<Gender, string> = {
  masculine: "он",
  feminine: "она",
  neuter: "оно",
};

export const PARTS_OF_SPEECH = [
  "noun",
  "pronoun",
  "verb",
  "adjective",
  "adverb",
  "numeral",
  "preposition",
  "conjunction",
  "particle",
  "phrase",
] as const;
export type PartOfSpeech = (typeof PARTS_OF_SPEECH)[number];
export const PART_OF_SPEECH_LABELS: Record<PartOfSpeech, string> = {
  noun: "Ot",
  pronoun: "Olmosh",
  verb: "Fe'l",
  adjective: "Sifat",
  adverb: "Ravish",
  numeral: "Son",
  preposition: "Predlog",
  conjunction: "Bog'lovchi",
  particle: "Yuklama",
  phrase: "Ibora",
};

export const LEARNING_STATUSES = ["new", "learning", "learned"] as const;
export type LearningStatus = (typeof LEARNING_STATUSES)[number];

export const EXCEPTION_STATUSES = ["not_memorized", "learning", "memorized"] as const;
export type ExceptionStatus = (typeof EXCEPTION_STATUSES)[number];
export const EXCEPTION_STATUS_LABELS: Record<ExceptionStatus, string> = {
  not_memorized: "Yodlanmagan",
  learning: "O'rganilmoqda",
  memorized: "Yodlangan",
};

export const CATEGORY_TYPES = ["vocabulary", "grammar", "exception", "resource"] as const;
export type CategoryType = (typeof CATEGORY_TYPES)[number];

export const RESOURCE_TYPES = [
  "website",
  "youtube",
  "dictionary",
  "pdf",
  "grammar_reference",
  "app",
  "article",
] as const;
export type ResourceType = (typeof RESOURCE_TYPES)[number];

export const EXERCISE_TYPES = [
  "flashcard",
  "translation",
  "multiple_choice",
  "match_pairs",
  "fill_blank",
  "gender",
  "exception_recall",
  "verb_conjugation",
] as const;
export type ExerciseType = (typeof EXERCISE_TYPES)[number];

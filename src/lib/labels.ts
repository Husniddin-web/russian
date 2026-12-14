import type { CategoryType, ExerciseType, LearningStatus, ResourceType } from "./constants";

export const CATEGORY_TYPE_LABELS: Record<CategoryType, string> = {
  vocabulary: "Lug'at",
  grammar: "Grammatika",
  exception: "Istisnolar",
  resource: "Manbalar",
};

export const RESOURCE_TYPE_LABELS: Record<ResourceType, string> = {
  website: "Veb-sayt",
  youtube: "YouTube video",
  dictionary: "Lug'at",
  pdf: "PDF hujjat",
  grammar_reference: "Grammatika qo'llanmasi",
  app: "Ilova",
  article: "Maqola",
};

export const EXERCISE_TYPE_LABELS: Record<ExerciseType, string> = {
  flashcard: "Kartochka",
  translation: "Tarjima",
  multiple_choice: "Test (4 variant)",
  match_pairs: "Juftlarni topish",
  fill_blank: "Bo'sh joyni to'ldirish",
  gender: "Rod",
  exception_recall: "Istisnoni eslash",
  verb_conjugation: "Fe'l tuslanishi",
};

export const LEARNING_STATUS_LABELS: Record<LearningStatus, string> = {
  new: "Yangi",
  learning: "O'rganilmoqda",
  learned: "O'rganilgan",
};

export function options<T extends string>(labels: Record<T, string>) {
  return (Object.entries(labels) as [T, string][]).map(([value, label]) => ({ value, label }));
}

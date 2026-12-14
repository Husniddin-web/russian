import { z } from "./zod-uz";
import {
  CATEGORY_TYPES,
  DIFFICULTIES,
  EXCEPTION_STATUSES,
  EXERCISE_TYPES,
  GENDERS,
  LEARNING_STATUSES,
  LEVELS,
  PARTS_OF_SPEECH,
  RESOURCE_TYPES,
} from "@/lib/constants";

const objectId = z.string().regex(/^[a-f\d]{24}$/i, "Noto'g'ri ID");
const optionalRef = z.union([objectId, z.literal(""), z.null()]).optional().transform((v) => v || null);
const refs = z.array(objectId).default([]);
const text = (max = 5000) => z.string().trim().max(max).default("");
const url = z.union([z.url(), z.literal("")]).default("");
const optionalEnum = <T extends readonly [string, ...string[]]>(values: T) =>
  z.union([z.enum(values), z.literal(""), z.null()]).optional().transform((v) => v || null);

export const exampleInput = z.object({ ru: z.string().trim().min(1), uz: text(1000) });
export const linkInput = z.object({ title: z.string().trim().min(1), url: z.url() });
export const tableInput = z.object({
  title: text(200),
  headers: z.array(z.string()).default([]),
  rows: z.array(z.array(z.string())).default([]),
});

const slug = z
  .string()
  .trim()
  .toLowerCase()
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Faqat lotin harflari, raqamlar va '-' (masalan: otlar-rodi)");

export const categoryInput = z.object({
  name: z.string().trim().min(1).max(200),
  nameRu: text(200),
  slug,
  type: z.enum(CATEGORY_TYPES),
  description: text(1000),
  order: z.coerce.number().int().default(0),
});

export const wordInput = z.object({
  russian: z.string().trim().min(1).max(200),
  uzbek: z.string().trim().min(1).max(500),
  transcription: text(200),
  audioUrl: url,
  partOfSpeech: optionalEnum(PARTS_OF_SPEECH),
  gender: optionalEnum(GENDERS),
  plural: text(200),
  exampleRu: text(1000),
  exampleUz: text(1000),
  category: optionalRef,
  level: optionalEnum(LEVELS),
  difficulty: z.enum(DIFFICULTIES).default("easy"),
  notes: text(),
  grammarTopic: optionalRef,
});

export const grammarInput = z.object({
  titleUz: z.string().trim().min(1).max(300),
  titleRu: text(300),
  slug,
  category: optionalRef,
  shortExplanation: text(1000),
  explanation: text(20000),
  rules: z.array(z.string().trim().min(1)).default([]),
  examples: z.array(exampleInput).default([]),
  tables: z.array(tableInput).default([]),
  relatedWords: refs,
  relatedExceptions: refs,
  relatedLessons: refs,
  links: z.array(linkInput).default([]),
  difficulty: z.enum(DIFFICULTIES).default("easy"),
  status: z.enum(LEARNING_STATUSES).default("new"),
  order: z.coerce.number().int().default(0),
});

export const exceptionInput = z.object({
  title: z.string().trim().min(1).max(300),
  category: optionalRef,
  grammarTopic: optionalRef,
  examples: z.array(exampleInput).default([]),
  explanation: text(),
  memoryTip: text(2000),
  difficulty: z.enum(DIFFICULTIES).default("medium"),
  relatedExceptions: refs,
  status: z.enum(EXCEPTION_STATUSES).default("not_memorized"),
});

export const lessonInput = z.object({
  title: z.string().trim().min(1).max(300),
  slug,
  level: z.enum(LEVELS),
  order: z.coerce.number().int().default(0),
  description: text(2000),
  objectives: z.array(z.string().trim().min(1)).default([]),
  content: text(50000),
  grammarTopics: refs,
  words: refs,
  examples: z.array(exampleInput).default([]),
  exercises: refs,
  exceptions: refs,
  links: z.array(linkInput).default([]),
});

export const exerciseInput = z.object({
  type: z.enum(EXERCISE_TYPES),
  question: z.string().trim().min(1).max(1000),
  options: z.array(z.string().trim().min(1)).default([]),
  answer: z.string().trim().min(1).max(500),
  explanation: text(2000),
  lesson: optionalRef,
  grammarTopic: optionalRef,
  difficulty: z.enum(DIFFICULTIES).default("easy"),
});

export const resourceInput = z.object({
  title: z.string().trim().min(1).max(300),
  description: text(2000),
  url: z.url(),
  type: z.enum(RESOURCE_TYPES),
  category: optionalRef,
  difficulty: z.enum(DIFFICULTIES).default("easy"),
  notes: text(2000),
});

export const CONTENT_SCHEMAS = {
  words: wordInput,
  grammar: grammarInput,
  exceptions: exceptionInput,
  lessons: lessonInput,
  exercises: exerciseInput,
  resources: resourceInput,
  categories: categoryInput,
} as const;

export type ContentKey = keyof typeof CONTENT_SCHEMAS;
export type WordInput = z.infer<typeof wordInput>;

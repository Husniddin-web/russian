import "server-only";
import type { Model, PopulateOptions } from "mongoose";
import { CONTENT_SCHEMAS, type ContentKey } from "@/lib/validation/content";
import { Category, Exercise, GrammarException, GrammarTopic, Lesson, Resource, Word } from "@/models";

export type FilterDef = { param: string; field: string; kind?: "string" | "ref" | "boolean" };

export type ResourceConfig = {
  key: ContentKey;
  model: Model<any>; // eslint-disable-line @typescript-eslint/no-explicit-any
  schema: (typeof CONTENT_SCHEMAS)[ContentKey];
  /** Qidiruv qaysi maydonlar bo'yicha ishlaydi */
  searchFields: string[];
  filters: FilterDef[];
  sorts: Record<string, Record<string, 1 | -1>>;
  defaultSort: string;
  listPopulate?: PopulateOptions[];
  detailPopulate?: PopulateOptions[];
  /** Dublikatni aniqlash (import va yaratishda) */
  duplicateFilter: (item: Record<string, unknown>) => Record<string, unknown>;
  /** Ro'yxatda ko'rsatiladigan nom */
  labelField: string;
  /** Slug orqali ham ochish mumkinmi */
  slugLookup?: boolean;
  /** O'chirilganda shu hujjatga bo'lgan havolalarni tozalash */
  referencedBy: { model: Model<any>; field: string; array: boolean }[]; // eslint-disable-line @typescript-eslint/no-explicit-any
};

const by = (field: string) => (item: Record<string, unknown>) => ({ [field]: item[field] });

const cat: PopulateOptions = { path: "category", select: "name nameRu slug" };

export const REGISTRY: Record<ContentKey, ResourceConfig> = {
  words: {
    key: "words",
    model: Word,
    schema: CONTENT_SCHEMAS.words,
    searchFields: ["russian", "uzbek", "transcription"],
    filters: [
      { param: "category", field: "category", kind: "ref" },
      { param: "difficulty", field: "difficulty" },
      { param: "gender", field: "gender" },
      { param: "partOfSpeech", field: "partOfSpeech" },
      { param: "level", field: "level" },
      { param: "grammarTopic", field: "grammarTopic", kind: "ref" },
      { param: "favorite", field: "favorite", kind: "boolean" },
    ],
    sorts: {
      az: { russian: 1 },
      za: { russian: -1 },
      newest: { createdAt: -1 },
      oldest: { createdAt: 1 },
    },
    defaultSort: "az",
    listPopulate: [cat],
    detailPopulate: [cat, { path: "grammarTopic", select: "titleUz titleRu slug" }],
    duplicateFilter: by("russian"),
    labelField: "russian",
    referencedBy: [
      { model: GrammarTopic, field: "relatedWords", array: true },
      { model: Lesson, field: "words", array: true },
    ],
  },
  grammar: {
    key: "grammar",
    model: GrammarTopic,
    schema: CONTENT_SCHEMAS.grammar,
    searchFields: ["titleUz", "titleRu", "shortExplanation"],
    filters: [
      { param: "category", field: "category", kind: "ref" },
      { param: "difficulty", field: "difficulty" },
      { param: "status", field: "status" },
    ],
    sorts: { order: { order: 1, createdAt: 1 }, az: { titleUz: 1 }, newest: { createdAt: -1 } },
    defaultSort: "order",
    listPopulate: [cat],
    detailPopulate: [
      cat,
      { path: "relatedWords", select: "russian uzbek transcription gender" },
      { path: "relatedExceptions", select: "title difficulty status" },
      { path: "relatedLessons", select: "title slug level" },
    ],
    duplicateFilter: by("slug"),
    labelField: "titleUz",
    slugLookup: true,
    referencedBy: [
      { model: Word, field: "grammarTopic", array: false },
      { model: GrammarException, field: "grammarTopic", array: false },
      { model: Exercise, field: "grammarTopic", array: false },
      { model: Lesson, field: "grammarTopics", array: true },
    ],
  },
  exceptions: {
    key: "exceptions",
    model: GrammarException,
    schema: CONTENT_SCHEMAS.exceptions,
    searchFields: ["title", "explanation", "examples.ru", "examples.uz"],
    filters: [
      { param: "category", field: "category", kind: "ref" },
      { param: "difficulty", field: "difficulty" },
      { param: "status", field: "status" },
      { param: "grammarTopic", field: "grammarTopic", kind: "ref" },
    ],
    sorts: { az: { title: 1 }, newest: { createdAt: -1 } },
    defaultSort: "az",
    listPopulate: [cat, { path: "grammarTopic", select: "titleUz slug" }],
    detailPopulate: [
      cat,
      { path: "grammarTopic", select: "titleUz titleRu slug" },
      { path: "relatedExceptions", select: "title difficulty status" },
    ],
    duplicateFilter: by("title"),
    labelField: "title",
    referencedBy: [
      { model: GrammarException, field: "relatedExceptions", array: true },
      { model: GrammarTopic, field: "relatedExceptions", array: true },
      { model: Lesson, field: "exceptions", array: true },
    ],
  },
  lessons: {
    key: "lessons",
    model: Lesson,
    schema: CONTENT_SCHEMAS.lessons,
    searchFields: ["title", "description"],
    filters: [{ param: "level", field: "level" }],
    sorts: { order: { level: 1, order: 1 }, az: { title: 1 }, newest: { createdAt: -1 } },
    defaultSort: "order",
    detailPopulate: [
      { path: "grammarTopics", select: "titleUz titleRu slug shortExplanation" },
      { path: "words", select: "russian uzbek transcription gender exampleRu exampleUz" },
      { path: "exercises" },
      { path: "exceptions", select: "title difficulty status" },
    ],
    duplicateFilter: by("slug"),
    labelField: "title",
    slugLookup: true,
    referencedBy: [
      { model: GrammarTopic, field: "relatedLessons", array: true },
      { model: Exercise, field: "lesson", array: false },
    ],
  },
  exercises: {
    key: "exercises",
    model: Exercise,
    schema: CONTENT_SCHEMAS.exercises,
    searchFields: ["question", "answer"],
    filters: [
      { param: "type", field: "type" },
      { param: "difficulty", field: "difficulty" },
      { param: "lesson", field: "lesson", kind: "ref" },
    ],
    sorts: { newest: { createdAt: -1 }, oldest: { createdAt: 1 } },
    defaultSort: "newest",
    listPopulate: [{ path: "lesson", select: "title slug" }],
    detailPopulate: [{ path: "lesson", select: "title slug" }, { path: "grammarTopic", select: "titleUz slug" }],
    duplicateFilter: by("question"),
    labelField: "question",
    referencedBy: [{ model: Lesson, field: "exercises", array: true }],
  },
  resources: {
    key: "resources",
    model: Resource,
    schema: CONTENT_SCHEMAS.resources,
    searchFields: ["title", "description", "notes"],
    filters: [
      { param: "type", field: "type" },
      { param: "category", field: "category", kind: "ref" },
      { param: "difficulty", field: "difficulty" },
    ],
    sorts: { az: { title: 1 }, newest: { createdAt: -1 } },
    defaultSort: "az",
    listPopulate: [cat],
    detailPopulate: [cat],
    duplicateFilter: by("url"),
    labelField: "title",
    referencedBy: [],
  },
  categories: {
    key: "categories",
    model: Category,
    schema: CONTENT_SCHEMAS.categories,
    searchFields: ["name", "nameRu", "slug"],
    filters: [{ param: "type", field: "type" }],
    sorts: { order: { type: 1, order: 1, name: 1 }, az: { name: 1 } },
    defaultSort: "order",
    duplicateFilter: (item) => ({ type: item.type, slug: item.slug }),
    labelField: "name",
    referencedBy: [
      { model: Word, field: "category", array: false },
      { model: GrammarTopic, field: "category", array: false },
      { model: GrammarException, field: "category", array: false },
      { model: Resource, field: "category", array: false },
    ],
  },
};

export function getConfig(key: string): ResourceConfig | null {
  return key in REGISTRY ? REGISTRY[key as ContentKey] : null;
}

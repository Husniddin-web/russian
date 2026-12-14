import { Badge } from "@/components/ui/badge";
import {
  DIFFICULTY_LABELS,
  EXCEPTION_STATUS_LABELS,
  GENDER_LABELS,
  LEVEL_LABELS,
  PART_OF_SPEECH_LABELS,
  type Difficulty,
  type ExceptionStatus,
  type Gender,
} from "@/lib/constants";
import {
  CATEGORY_TYPE_LABELS,
  EXERCISE_TYPE_LABELS,
  RESOURCE_TYPE_LABELS,
  options,
} from "@/lib/labels";
import type { ContentKey } from "@/lib/validation/content";
import { categoryRef, type AdminResourceConfig } from "./types";

const difficultyField = { name: "difficulty", label: "Qiyinlik darajasi", type: "select", options: options(DIFFICULTY_LABELS) } as const;
const difficultyFilter = { param: "difficulty", label: "Qiyinlik", options: options(DIFFICULTY_LABELS) };
const levelOptions = options(LEVEL_LABELS);

const name = (obj: unknown, field = "name") => (obj && typeof obj === "object" ? String((obj as Record<string, unknown>)[field] ?? "") : "");
const muted = (text: string) => <span className="text-muted">{text || "—"}</span>;

export const ADMIN_RESOURCES: Record<ContentKey, AdminResourceConfig> = {
  words: {
    key: "words",
    title: "Lug'at",
    singular: "so'z",
    description: "So'zlarni qo'shing, tahrirlang va kategoriyalarga ajrating.",
    importType: "vocabulary",
    defaults: { difficulty: "easy", partOfSpeech: null, gender: null, level: null, category: null, grammarTopic: null },
    sections: [
      {
        fields: [
          { name: "russian", label: "Ruscha so'z", type: "text", lang: "ru", placeholder: "дом" },
          { name: "uzbek", label: "O'zbekcha tarjima", type: "text", placeholder: "uy" },
          { name: "transcription", label: "Talaffuz", type: "text", placeholder: "dom" },
          { name: "partOfSpeech", label: "So'z turkumi", type: "select", allowEmpty: true, options: options(PART_OF_SPEECH_LABELS) },
          { name: "gender", label: "Rod", type: "select", allowEmpty: true, options: options(GENDER_LABELS) },
          { name: "plural", label: "Ko'plik shakli", type: "text", lang: "ru" },
        ],
      },
      {
        title: "Misol",
        fields: [
          { name: "exampleRu", label: "Ruscha misol gap", type: "textarea", rows: 2, lang: "ru" },
          { name: "exampleUz", label: "Misolning tarjimasi", type: "textarea", rows: 2 },
        ],
      },
      {
        title: "Qo'shimcha",
        fields: [
          { name: "category", label: "Mavzu / kategoriya", type: "ref", source: categoryRef("vocabulary") },
          { name: "level", label: "Daraja", type: "select", allowEmpty: true, options: levelOptions },
          difficultyField,
          { name: "grammarTopic", label: "Bog'liq grammatika qoidasi", type: "ref", source: { resource: "grammar", labelField: "titleUz" } },
          { name: "audioUrl", label: "Audio havolasi", type: "url", placeholder: "https://..." },
          { name: "notes", label: "Izoh", type: "textarea", rows: 3 },
        ],
      },
    ],
    columns: [
      { label: "Ruscha", render: (i) => <span lang="ru" className="font-medium text-heading">{String(i.russian)}</span> },
      { label: "Tarjima", render: (i) => String(i.uzbek) },
      { label: "Rod", render: (i) => (i.gender ? GENDER_LABELS[i.gender as Gender] : muted("")) , className: "hidden md:table-cell" },
      { label: "Kategoriya", render: (i) => muted(name(i.category)), className: "hidden lg:table-cell" },
      { label: "Qiyinlik", render: (i) => <Badge>{DIFFICULTY_LABELS[i.difficulty as Difficulty]}</Badge>, className: "hidden sm:table-cell" },
    ],
    filters: [
      { param: "category", label: "Kategoriya", source: categoryRef("vocabulary") },
      difficultyFilter,
      { param: "gender", label: "Rod", options: options(GENDER_LABELS) },
    ],
  },
  grammar: {
    key: "grammar",
    title: "Grammatika",
    singular: "mavzu",
    description: "Grammatika mavzulari, qoidalar, misollar va jadvallar.",
    importType: "grammar",
    slugFrom: "titleUz",
    defaults: { difficulty: "easy", status: "new", order: 0, category: null, rules: [], examples: [], tables: [], links: [], relatedWords: [], relatedExceptions: [], relatedLessons: [] },
    sections: [
      {
        fields: [
          { name: "titleUz", label: "Sarlavha (o'zbekcha)", type: "text" },
          { name: "titleRu", label: "Sarlavha (ruscha)", type: "text", lang: "ru" },
          { name: "slug", label: "Slug (havola uchun)", type: "text", hint: "Avtomatik to'ldiriladi. Faqat lotin harflari va '-'." },
          { name: "category", label: "Kategoriya", type: "ref", source: categoryRef("grammar") },
          difficultyField,
          { name: "order", label: "Tartib raqami", type: "number" },
        ],
      },
      {
        title: "Tushuntirish",
        fields: [
          { name: "shortExplanation", label: "Qisqa izoh", type: "textarea", rows: 2 },
          { name: "explanation", label: "Batafsil izoh", type: "textarea", rows: 8 },
          { name: "rules", label: "Qoidalar", type: "lines", hint: "Har bir qoida alohida qatorda" },
          { name: "examples", label: "Misollar", type: "examples" },
          { name: "tables", label: "Jadvallar", type: "tables" },
        ],
      },
      {
        title: "Bog'lanishlar",
        fields: [
          { name: "relatedWords", label: "Bog'liq so'zlar", type: "refs", source: { resource: "words", labelField: "russian" } },
          { name: "relatedExceptions", label: "Bog'liq istisnolar", type: "refs", source: { resource: "exceptions", labelField: "title" } },
          { name: "relatedLessons", label: "Bog'liq darslar", type: "refs", source: { resource: "lessons", labelField: "title" } },
          { name: "links", label: "Tashqi havolalar", type: "links" },
        ],
      },
    ],
    columns: [
      { label: "Sarlavha", render: (i) => <span className="font-medium text-heading">{String(i.titleUz)}</span> },
      { label: "Ruscha", render: (i) => <span lang="ru">{String(i.titleRu || "—")}</span>, className: "hidden md:table-cell" },
      { label: "Kategoriya", render: (i) => muted(name(i.category)), className: "hidden lg:table-cell" },
      { label: "Qiyinlik", render: (i) => <Badge>{DIFFICULTY_LABELS[i.difficulty as Difficulty]}</Badge>, className: "hidden sm:table-cell" },
    ],
    filters: [{ param: "category", label: "Kategoriya", source: categoryRef("grammar") }, difficultyFilter],
  },
  exceptions: {
    key: "exceptions",
    title: "Istisnolar",
    singular: "istisno",
    description: "Grammatik istisnolar va ularni yodlash maslahatlari.",
    importType: "exceptions",
    defaults: { difficulty: "medium", status: "not_memorized", category: null, grammarTopic: null, examples: [], relatedExceptions: [] },
    sections: [
      {
        fields: [
          { name: "title", label: "Sarlavha", type: "text" },
          { name: "category", label: "Kategoriya", type: "ref", source: categoryRef("exception") },
          { name: "grammarTopic", label: "Bog'liq grammatika qoidasi", type: "ref", source: { resource: "grammar", labelField: "titleUz" } },
          difficultyField,
          { name: "examples", label: "Ruscha so'zlar / misollar", type: "examples" },
          { name: "explanation", label: "Nega bu istisno?", type: "textarea", rows: 4 },
          { name: "memoryTip", label: "Yodlash maslahati", type: "textarea", rows: 3 },
          { name: "relatedExceptions", label: "Bog'liq istisnolar", type: "refs", source: { resource: "exceptions", labelField: "title" } },
        ],
      },
    ],
    columns: [
      { label: "Sarlavha", render: (i) => <span className="font-medium text-heading">{String(i.title)}</span> },
      { label: "Kategoriya", render: (i) => muted(name(i.category)), className: "hidden md:table-cell" },
      { label: "Holat", render: (i) => <Badge>{EXCEPTION_STATUS_LABELS[i.status as ExceptionStatus]}</Badge>, className: "hidden sm:table-cell" },
    ],
    filters: [{ param: "category", label: "Kategoriya", source: categoryRef("exception") }, difficultyFilter],
  },
  lessons: {
    key: "lessons",
    title: "Darslar",
    singular: "dars",
    description: "Darajalar bo'yicha o'quv yo'li. Tartib raqami darslar ketma-ketligini belgilaydi.",
    importType: "lessons",
    slugFrom: "title",
    defaults: { level: "A0", order: 0, objectives: [], grammarTopics: [], words: [], examples: [], exercises: [], exceptions: [], links: [] },
    sections: [
      {
        fields: [
          { name: "title", label: "Dars nomi", type: "text" },
          { name: "slug", label: "Slug (havola uchun)", type: "text", hint: "Avtomatik to'ldiriladi" },
          { name: "level", label: "Daraja", type: "select", options: levelOptions },
          { name: "order", label: "Tartib raqami", type: "number", hint: "Daraja ichida kichik raqam oldin keladi" },
          { name: "description", label: "Tavsif", type: "textarea", rows: 2 },
          { name: "objectives", label: "O'quv maqsadlari", type: "lines" },
          { name: "content", label: "Dars matni", type: "textarea", rows: 10 },
          { name: "examples", label: "Misollar", type: "examples" },
        ],
      },
      {
        title: "Bog'lanishlar",
        fields: [
          { name: "grammarTopics", label: "Grammatika qoidalari", type: "refs", source: { resource: "grammar", labelField: "titleUz" } },
          { name: "words", label: "Lug'at", type: "refs", source: { resource: "words", labelField: "russian" } },
          { name: "exercises", label: "Mashqlar", type: "refs", source: { resource: "exercises", labelField: "question" } },
          { name: "exceptions", label: "Istisnolar", type: "refs", source: { resource: "exceptions", labelField: "title" } },
          { name: "links", label: "Qo'shimcha havolalar", type: "links" },
        ],
      },
    ],
    columns: [
      { label: "Daraja", render: (i) => <Badge variant="primary">{String(i.level)}</Badge>, className: "w-20" },
      { label: "Tartib", render: (i) => String(i.order), className: "hidden sm:table-cell w-20" },
      { label: "Nomi", render: (i) => <span className="font-medium text-heading">{String(i.title)}</span> },
      { label: "Holat", render: (i) => (i.completedAt ? <Badge variant="primary">Tugatilgan</Badge> : muted("")), className: "hidden md:table-cell" },
    ],
    filters: [{ param: "level", label: "Daraja", options: levelOptions }],
  },
  exercises: {
    key: "exercises",
    title: "Mashqlar",
    singular: "mashq",
    description: "Bo'sh joyni to'ldirish, test va fe'l tuslanishi kabi mashqlar.",
    importType: "exercises",
    defaults: { type: "fill_blank", difficulty: "easy", options: [], lesson: null, grammarTopic: null },
    sections: [
      {
        fields: [
          { name: "type", label: "Mashq turi", type: "select", options: options(EXERCISE_TYPE_LABELS) },
          { name: "question", label: "Savol", type: "textarea", rows: 2, lang: "ru", hint: "Bo'sh joyni ____ bilan belgilang" },
          { name: "answer", label: "To'g'ri javob", type: "text", lang: "ru" },
          { name: "options", label: "Variantlar", type: "lines", lang: "ru", hint: "Test uchun: har bir variant alohida qatorda (to'g'ri javob ham)" },
          { name: "explanation", label: "Izoh", type: "textarea", rows: 2 },
          { name: "lesson", label: "Dars", type: "ref", source: { resource: "lessons", labelField: "title" } },
          { name: "grammarTopic", label: "Grammatika qoidasi", type: "ref", source: { resource: "grammar", labelField: "titleUz" } },
          difficultyField,
        ],
      },
    ],
    columns: [
      { label: "Savol", render: (i) => <span lang="ru" className="font-medium text-heading">{String(i.question)}</span> },
      { label: "Javob", render: (i) => <span lang="ru">{String(i.answer)}</span>, className: "hidden sm:table-cell" },
      { label: "Turi", render: (i) => <Badge>{EXERCISE_TYPE_LABELS[i.type as keyof typeof EXERCISE_TYPE_LABELS]}</Badge>, className: "hidden md:table-cell" },
    ],
    filters: [{ param: "type", label: "Turi", options: options(EXERCISE_TYPE_LABELS) }, difficultyFilter],
  },
  resources: {
    key: "resources",
    title: "Manbalar",
    singular: "manba",
    description: "Saytlar, videolar, lug'atlar, PDF va maqolalar.",
    importType: "resources",
    defaults: { type: "website", difficulty: "easy", category: null },
    sections: [
      {
        fields: [
          { name: "title", label: "Nomi", type: "text" },
          { name: "url", label: "Havola (URL)", type: "url", placeholder: "https://..." },
          { name: "type", label: "Turi", type: "select", options: options(RESOURCE_TYPE_LABELS) },
          { name: "category", label: "Kategoriya", type: "ref", source: categoryRef("resource") },
          difficultyField,
          { name: "description", label: "Tavsif", type: "textarea", rows: 3 },
          { name: "notes", label: "Izoh", type: "textarea", rows: 2 },
        ],
      },
    ],
    columns: [
      { label: "Nomi", render: (i) => <span className="font-medium text-heading">{String(i.title)}</span> },
      { label: "Turi", render: (i) => <Badge>{RESOURCE_TYPE_LABELS[i.type as keyof typeof RESOURCE_TYPE_LABELS]}</Badge>, className: "hidden sm:table-cell" },
      { label: "Havola", render: (i) => <span className="block max-w-56 truncate text-muted">{String(i.url)}</span>, className: "hidden md:table-cell" },
    ],
    filters: [{ param: "type", label: "Turi", options: options(RESOURCE_TYPE_LABELS) }, difficultyFilter],
  },
  categories: {
    key: "categories",
    title: "Kategoriyalar",
    singular: "kategoriya",
    description: "Lug'at mavzulari, grammatika, istisno va manba kategoriyalari.",
    slugFrom: "name",
    defaults: { type: "vocabulary", order: 0 },
    sections: [
      {
        fields: [
          { name: "type", label: "Bo'lim", type: "select", options: options(CATEGORY_TYPE_LABELS) },
          { name: "name", label: "Nomi", type: "text" },
          { name: "nameRu", label: "Ruscha nomi", type: "text", lang: "ru" },
          { name: "slug", label: "Slug", type: "text", hint: "Avtomatik to'ldiriladi" },
          { name: "description", label: "Tavsif", type: "textarea", rows: 2 },
          { name: "order", label: "Tartib raqami", type: "number" },
        ],
      },
    ],
    columns: [
      { label: "Nomi", render: (i) => <span className="font-medium text-heading">{String(i.name)}</span> },
      { label: "Ruscha", render: (i) => <span lang="ru">{String(i.nameRu || "—")}</span>, className: "hidden md:table-cell" },
      { label: "Bo'lim", render: (i) => <Badge>{CATEGORY_TYPE_LABELS[i.type as keyof typeof CATEGORY_TYPE_LABELS]}</Badge> },
    ],
    filters: [{ param: "type", label: "Bo'lim", options: options(CATEGORY_TYPE_LABELS) }],
  },
};

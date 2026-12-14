// Import fayllari formati: klient (hujjat, shablon) va server (tekshiruv) uchun umumiy.
import { z } from "./validation/zod-uz";
import { DIFFICULTIES, EXERCISE_TYPES, LEVELS, PARTS_OF_SPEECH, RESOURCE_TYPES } from "./constants";

export const IMPORT_TYPES = ["vocabulary", "grammar", "exceptions", "lessons", "resources", "exercises"] as const;
export type ImportType = (typeof IMPORT_TYPES)[number];

export const IMPORT_TYPE_LABELS: Record<ImportType, string> = {
  vocabulary: "Lug'at",
  grammar: "Grammatika",
  exceptions: "Istisnolar",
  lessons: "Darslar",
  resources: "Manbalar",
  exercises: "Mashqlar",
};

export const DUPLICATE_MODES = ["skip", "update", "all"] as const;
export type DuplicateMode = (typeof DUPLICATE_MODES)[number];
export const DUPLICATE_MODE_LABELS: Record<DuplicateMode, string> = {
  skip: "Dublikatlarni o'tkazib yuborish",
  update: "Mavjudlarini yangilash",
  all: "Hammasini qo'shish",
};

const str = (max = 5000) => z.string().trim().max(max).optional();
const example = z.object({ ru: z.string().trim().min(1), uz: z.string().trim().default("") });
const link = z.object({ title: z.string().trim().min(1), url: z.url() });
const strList = z.array(z.string().trim().min(1)).optional();
const genderValue = z
  .enum(["masculine", "feminine", "neuter", "он", "она", "оно", "m", "f", "n"])
  .optional()
  .transform((v) =>
    v === undefined
      ? undefined
      : ({ он: "masculine", m: "masculine", она: "feminine", f: "feminine", оно: "neuter", n: "neuter" } as Record<string, string>)[v] ?? v,
  );

/** Har bir tur uchun bitta element sxemasi (AI yaratgan fayllar uchun moslashuvchan). */
export const IMPORT_ITEM_SCHEMAS = {
  vocabulary: z
    .object({
      word: z.string().trim().min(1).max(200).optional(),
      russian: z.string().trim().min(1).max(200).optional(),
      translation: z.string().trim().min(1).max(500).optional(),
      uzbek: z.string().trim().min(1).max(500).optional(),
      transcription: str(200),
      audioUrl: z.union([z.url(), z.literal("")]).optional(),
      partOfSpeech: z.enum(PARTS_OF_SPEECH).optional(),
      gender: genderValue,
      plural: str(200),
      examples: z.array(example).optional(),
      exampleRu: str(1000),
      exampleUz: str(1000),
      topic: str(200),
      category: str(200),
      level: z.enum(LEVELS).optional(),
      difficulty: z.enum(DIFFICULTIES).optional(),
      notes: str(),
      grammar: str(200),
    })
    .refine((v) => v.word || v.russian, { message: "\"word\" (ruscha so'z) maydoni shart", path: ["word"] })
    .refine((v) => v.translation || v.uzbek, { message: "\"translation\" (tarjima) maydoni shart", path: ["translation"] }),
  grammar: z
    .object({
      title: str(300),
      titleUz: str(300),
      titleRu: str(300),
      slug: str(100),
      category: str(200),
      shortExplanation: str(1000),
      explanation: str(20000),
      rules: strList,
      examples: z.array(example).optional(),
      tables: z
        .array(z.object({ title: z.string().default(""), headers: z.array(z.string()).default([]), rows: z.array(z.array(z.string())).default([]) }))
        .optional(),
      links: z.array(link).optional(),
      relatedWords: strList,
      relatedExceptions: strList,
      difficulty: z.enum(DIFFICULTIES).optional(),
      order: z.number().int().optional(),
    })
    .refine((v) => v.titleUz || v.title, { message: "\"titleUz\" (sarlavha) maydoni shart", path: ["titleUz"] }),
  exceptions: z.object({
    title: z.string().trim().min(1).max(300),
    category: str(200),
    grammar: str(200),
    examples: z.array(example).optional(),
    explanation: str(),
    memoryTip: str(2000),
    difficulty: z.enum(DIFFICULTIES).optional(),
    relatedExceptions: strList,
  }),
  lessons: z.object({
    title: z.string().trim().min(1).max(300),
    slug: str(100),
    level: z.enum(LEVELS),
    order: z.number().int().optional(),
    description: str(2000),
    objectives: strList,
    content: str(50000),
    grammar: strList,
    words: strList,
    examples: z.array(example).optional(),
    exceptions: strList,
    links: z.array(link).optional(),
  }),
  resources: z.object({
    title: z.string().trim().min(1).max(300),
    description: str(2000),
    url: z.url(),
    type: z.enum(RESOURCE_TYPES),
    category: str(200),
    difficulty: z.enum(DIFFICULTIES).optional(),
    notes: str(2000),
  }),
  exercises: z.object({
    type: z.enum(EXERCISE_TYPES),
    question: z.string().trim().min(1).max(1000),
    options: strList,
    answer: z.string().trim().min(1).max(500),
    explanation: str(2000),
    lesson: str(100),
    grammar: str(200),
    difficulty: z.enum(DIFFICULTIES).optional(),
  }),
} as const;

export const importFileSchema = z.object({
  type: z.enum(IMPORT_TYPES, { error: `"type" quyidagilardan biri bo'lsin: ${IMPORT_TYPES.join(", ")}` }),
  version: z.literal(1, { error: "\"version\" qiymati 1 bo'lishi kerak" }).optional(),
  items: z.array(z.unknown()).min(1, "\"items\" ro'yxati bo'sh").max(2000, "Bir faylda ko'pi bilan 2000 ta element"),
});

/** Hujjatlashtirish: maydonlar va izohlar. */
export const IMPORT_DOCS: Record<ImportType, { field: string; required?: boolean; note: string }[]> = {
  vocabulary: [
    { field: "word", required: true, note: "Ruscha so'z (yoki \"russian\")" },
    { field: "translation", required: true, note: "O'zbekcha tarjima (yoki \"uzbek\")" },
    { field: "transcription", note: "Talaffuz" },
    { field: "partOfSpeech", note: PARTS_OF_SPEECH.join(", ") },
    { field: "gender", note: "он / она / оно (yoki masculine / feminine / neuter)" },
    { field: "plural", note: "Ko'plik shakli" },
    { field: "examples", note: "[{ \"ru\": \"...\", \"uz\": \"...\" }] — birinchisi saqlanadi" },
    { field: "topic", note: "Kategoriya nomi (yo'q bo'lsa yaratiladi)" },
    { field: "level", note: LEVELS.join(", ") },
    { field: "difficulty", note: DIFFICULTIES.join(", ") },
    { field: "grammar", note: "Grammatika mavzusi slug'i yoki sarlavhasi" },
    { field: "audioUrl", note: "Audio havolasi" },
    { field: "notes", note: "Qo'shimcha izoh" },
  ],
  grammar: [
    { field: "titleUz", required: true, note: "O'zbekcha sarlavha (yoki \"title\")" },
    { field: "titleRu", note: "Ruscha sarlavha" },
    { field: "slug", note: "URL uchun nom; bo'lmasa sarlavhadan yaratiladi" },
    { field: "category", note: "Kategoriya nomi (masalan: Otlar)" },
    { field: "shortExplanation", note: "Qisqa izoh" },
    { field: "explanation", note: "Batafsil izoh" },
    { field: "rules", note: "[\"qoida 1\", \"qoida 2\"]" },
    { field: "examples", note: "[{ \"ru\": \"...\", \"uz\": \"...\" }]" },
    { field: "tables", note: "[{ \"title\": \"...\", \"headers\": [...], \"rows\": [[...]] }]" },
    { field: "links", note: "[{ \"title\": \"...\", \"url\": \"https://...\" }]" },
    { field: "relatedWords", note: "Ruscha so'zlar ro'yxati (bazada bor bo'lsa bog'lanadi)" },
    { field: "relatedExceptions", note: "Istisno sarlavhalari" },
    { field: "difficulty", note: DIFFICULTIES.join(", ") },
    { field: "order", note: "Tartib raqami" },
  ],
  exceptions: [
    { field: "title", required: true, note: "Sarlavha" },
    { field: "category", note: "Kategoriya nomi" },
    { field: "grammar", note: "Grammatika mavzusi slug'i yoki sarlavhasi" },
    { field: "examples", note: "[{ \"ru\": \"...\", \"uz\": \"...\" }]" },
    { field: "explanation", note: "Nega istisno ekanligi" },
    { field: "memoryTip", note: "Yodlash maslahati" },
    { field: "difficulty", note: DIFFICULTIES.join(", ") },
    { field: "relatedExceptions", note: "Boshqa istisno sarlavhalari" },
  ],
  lessons: [
    { field: "title", required: true, note: "Dars nomi" },
    { field: "level", required: true, note: LEVELS.join(", ") },
    { field: "slug", note: "Bo'lmasa nomdan yaratiladi" },
    { field: "order", note: "Daraja ichidagi tartib" },
    { field: "description", note: "Tavsif" },
    { field: "objectives", note: "[\"maqsad 1\", ...]" },
    { field: "content", note: "Dars matni" },
    { field: "grammar", note: "Grammatika slug'lari ro'yxati" },
    { field: "words", note: "Ruscha so'zlar ro'yxati" },
    { field: "examples", note: "[{ \"ru\": \"...\", \"uz\": \"...\" }]" },
    { field: "exceptions", note: "Istisno sarlavhalari" },
    { field: "links", note: "[{ \"title\": \"...\", \"url\": \"https://...\" }]" },
  ],
  resources: [
    { field: "title", required: true, note: "Nomi" },
    { field: "url", required: true, note: "https://..." },
    { field: "type", required: true, note: RESOURCE_TYPES.join(", ") },
    { field: "description", note: "Tavsif" },
    { field: "category", note: "Kategoriya nomi" },
    { field: "difficulty", note: DIFFICULTIES.join(", ") },
    { field: "notes", note: "Izoh" },
  ],
  exercises: [
    { field: "type", required: true, note: EXERCISE_TYPES.join(", ") },
    { field: "question", required: true, note: "Savol. fill_blank uchun bo'sh joyni ____ bilan belgilang" },
    { field: "answer", required: true, note: "To'g'ri javob" },
    { field: "options", note: "Variantlar (multiple_choice uchun)" },
    { field: "explanation", note: "Izoh" },
    { field: "lesson", note: "Dars slug'i" },
    { field: "grammar", note: "Grammatika slug'i" },
    { field: "difficulty", note: DIFFICULTIES.join(", ") },
  ],
};

export const IMPORT_EXAMPLES: Record<ImportType, unknown[]> = {
  vocabulary: [
    {
      word: "работать",
      translation: "ishlamoq",
      transcription: "rabotat",
      partOfSpeech: "verb",
      topic: "Kundalik hayot",
      level: "A1",
      examples: [{ ru: "Я работаю каждый день.", uz: "Men har kuni ishlayman." }],
      notes: "Kundalik hayotda ko'p ishlatiladi.",
    },
    {
      word: "дом",
      translation: "uy",
      transcription: "dom",
      partOfSpeech: "noun",
      gender: "он",
      plural: "дома",
      topic: "Uy",
      level: "A0",
      examples: [{ ru: "Это мой дом.", uz: "Bu mening uyim." }],
    },
  ],
  grammar: [
    {
      titleUz: "Otlarning rodi",
      titleRu: "Род существительных",
      category: "Rod",
      shortExplanation: "Rus tilida otlar uch rodga bo'linadi: он, она, оно.",
      explanation: "Rod so'zning oxiriga qarab aniqlanadi.",
      rules: ["Undosh bilan tugasa — он", "-а / -я bilan tugasa — она", "-о / -е bilan tugasa — оно"],
      examples: [
        { ru: "стол (он)", uz: "stol" },
        { ru: "книга (она)", uz: "kitob" },
        { ru: "окно (оно)", uz: "deraza" },
      ],
      tables: [{ title: "Qo'shimchalar", headers: ["Rod", "Oxiri", "Misol"], rows: [["он", "undosh", "стол"], ["она", "-а, -я", "книга"], ["оно", "-о, -е", "окно"]] }],
      difficulty: "easy",
    },
  ],
  exceptions: [
    {
      title: "папа — erkak rodi",
      category: "Исключения рода",
      grammar: "otlarning-rodi",
      examples: [
        { ru: "Мой папа дома.", uz: "Mening dadam uyda." },
        { ru: "дедушка", uz: "buva" },
      ],
      explanation: "-а bilan tugasa ham, erkak kishini bildirgani uchun он rodida.",
      memoryTip: "Erkak kishilar — doim он: папа, дедушка, мужчина.",
      difficulty: "easy",
    },
  ],
  lessons: [
    {
      title: "Alifbo va tovushlar",
      level: "A0",
      order: 1,
      description: "Rus alifbosi bilan tanishamiz.",
      objectives: ["33 ta harfni tanish", "Harflarni to'g'ri o'qish"],
      content: "Rus alifbosida 33 ta harf bor...",
      words: ["дом"],
      examples: [{ ru: "Привет!", uz: "Salom!" }],
    },
  ],
  resources: [
    {
      title: "Wiktionary (ruscha)",
      description: "So'zlarning tuslanishi va talaffuzi",
      url: "https://ru.wiktionary.org",
      type: "dictionary",
      difficulty: "easy",
    },
  ],
  exercises: [
    { type: "fill_blank", question: "Я ____ в офисе.", answer: "работаю", explanation: "работать — men ishlayman" },
    { type: "multiple_choice", question: "\"kitob\" ruschasi?", options: ["книга", "стол", "окно", "дом"], answer: "книга" },
    { type: "verb_conjugation", question: "работать — я ...", answer: "работаю" },
  ],
};

export function importTemplate(type: ImportType) {
  return { type, version: 1, items: IMPORT_EXAMPLES[type] };
}

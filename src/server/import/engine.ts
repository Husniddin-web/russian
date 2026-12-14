import "server-only";
import type { Types } from "mongoose";
import { ApiError } from "@/lib/api";
import { connectDB } from "@/lib/db";
import {
  IMPORT_ITEM_SCHEMAS,
  importFileSchema,
  type DuplicateMode,
  type ImportType,
} from "@/lib/import-formats";
import { slugify } from "@/lib/slug";
import { CONTENT_SCHEMAS, type ContentKey } from "@/lib/validation/content";
import { z } from "@/lib/validation/zod-uz";
import { Category, Exercise, GrammarException, GrammarTopic, ImportHistory, Lesson, Word } from "@/models";
import type { ImportPreview, ImportPreviewItem, ImportResult } from "@/types/import";
import { REGISTRY } from "../registry";

export const TYPE_TO_KEY: Record<ImportType, ContentKey> = {
  vocabulary: "words",
  grammar: "grammar",
  exceptions: "exceptions",
  lessons: "lessons",
  resources: "resources",
  exercises: "exercises",
};

const CATEGORY_TYPE: Partial<Record<ImportType, "vocabulary" | "grammar" | "exception" | "resource">> = {
  vocabulary: "vocabulary",
  grammar: "grammar",
  exceptions: "exception",
  resources: "resource",
};

type Lookup = Map<string, string>;
const norm = (v: string) => v.trim().toLowerCase();

/** Nomlar/slug'lar orqali havolalarni ID ga aylantirish uchun lug'atlar. */
async function buildLookups() {
  const [categories, grammar, words, exceptions, lessons] = await Promise.all([
    Category.find().select("name slug type").lean(),
    GrammarTopic.find().select("slug titleUz titleRu").lean(),
    Word.find().select("russian").lean(),
    GrammarException.find().select("title").lean(),
    Lesson.find().select("slug title").lean(),
  ]);
  const map = (entries: [string | undefined | null, Types.ObjectId][]): Lookup =>
    new Map(entries.filter(([k]) => !!k).map(([k, id]) => [norm(k as string), String(id)]));
  return {
    categories: map(categories.flatMap((c) => [[`${c.type}:${c.name}`, c._id], [`${c.type}:${c.slug}`, c._id]] as [string, Types.ObjectId][])),
    grammar: map(grammar.flatMap((g) => [[g.slug, g._id], [g.titleUz, g._id], [g.titleRu, g._id]] as [string, Types.ObjectId][])),
    words: map(words.map((w) => [w.russian, w._id])),
    exceptions: map(exceptions.map((e) => [e.title, e._id])),
    lessons: map(lessons.flatMap((l) => [[l.slug, l._id], [l.title, l._id]] as [string, Types.ObjectId][])),
  };
}
type Lookups = Awaited<ReturnType<typeof buildLookups>>;

type Converted = { data: Record<string, unknown>; warnings: string[]; newCategory?: string };

function convert(type: ImportType, raw: Record<string, unknown>, lk: Lookups): Converted {
  const warnings: string[] = [];
  const one = (map: Lookup, value: unknown, what: string) => {
    if (!value) return null;
    const id = map.get(norm(String(value)));
    if (!id) warnings.push(`${what} topilmadi: "${value}" — bog'lanmaydi`);
    return id ?? null;
  };
  const many = (map: Lookup, values: unknown, what: string) =>
    ((values as string[] | undefined) ?? []).map((v) => one(map, v, what)).filter((x): x is string => !!x);

  let newCategory: string | undefined;
  const category = (name: unknown) => {
    if (!name) return null;
    const catType = CATEGORY_TYPE[type]!;
    const id = lk.categories.get(norm(`${catType}:${name}`));
    if (!id) newCategory = String(name);
    return id ?? null;
  };

  const r = raw as Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any
  switch (type) {
    case "vocabulary": {
      const ex = r.examples?.[0];
      return {
        data: {
          russian: r.word ?? r.russian,
          uzbek: r.translation ?? r.uzbek,
          transcription: r.transcription ?? "",
          audioUrl: r.audioUrl ?? "",
          partOfSpeech: r.partOfSpeech ?? null,
          gender: r.gender ?? null,
          plural: r.plural ?? "",
          exampleRu: r.exampleRu ?? ex?.ru ?? "",
          exampleUz: r.exampleUz ?? ex?.uz ?? "",
          category: category(r.topic ?? r.category),
          level: r.level ?? null,
          difficulty: r.difficulty ?? "easy",
          notes: r.notes ?? "",
          grammarTopic: one(lk.grammar, r.grammar, "Grammatika mavzusi"),
        },
        warnings,
        newCategory,
      };
    }
    case "grammar": {
      const titleUz = r.titleUz ?? r.title;
      return {
        data: {
          titleUz,
          titleRu: r.titleRu ?? "",
          slug: r.slug ? slugify(r.slug) : slugify(titleUz),
          category: category(r.category),
          shortExplanation: r.shortExplanation ?? "",
          explanation: r.explanation ?? "",
          rules: r.rules ?? [],
          examples: r.examples ?? [],
          tables: r.tables ?? [],
          links: r.links ?? [],
          relatedWords: many(lk.words, r.relatedWords, "So'z"),
          relatedExceptions: many(lk.exceptions, r.relatedExceptions, "Istisno"),
          relatedLessons: [],
          difficulty: r.difficulty ?? "easy",
          order: r.order ?? 0,
        },
        warnings,
        newCategory,
      };
    }
    case "exceptions":
      return {
        data: {
          title: r.title,
          category: category(r.category),
          grammarTopic: one(lk.grammar, r.grammar, "Grammatika mavzusi"),
          examples: r.examples ?? [],
          explanation: r.explanation ?? "",
          memoryTip: r.memoryTip ?? "",
          difficulty: r.difficulty ?? "medium",
          relatedExceptions: many(lk.exceptions, r.relatedExceptions, "Istisno"),
        },
        warnings,
        newCategory,
      };
    case "lessons":
      return {
        data: {
          title: r.title,
          slug: r.slug ? slugify(r.slug) : slugify(r.title),
          level: r.level,
          order: r.order ?? 0,
          description: r.description ?? "",
          objectives: r.objectives ?? [],
          content: r.content ?? "",
          grammarTopics: many(lk.grammar, r.grammar, "Grammatika mavzusi"),
          words: many(lk.words, r.words, "So'z"),
          examples: r.examples ?? [],
          exercises: [],
          exceptions: many(lk.exceptions, r.exceptions, "Istisno"),
          links: r.links ?? [],
        },
        warnings,
      };
    case "resources":
      return {
        data: {
          title: r.title,
          description: r.description ?? "",
          url: r.url,
          type: r.type,
          category: category(r.category),
          difficulty: r.difficulty ?? "easy",
          notes: r.notes ?? "",
        },
        warnings,
        newCategory,
      };
    case "exercises":
      return {
        data: {
          type: r.type,
          question: r.question,
          options: r.options ?? [],
          answer: r.answer,
          explanation: r.explanation ?? "",
          lesson: one(lk.lessons, r.lesson, "Dars"),
          grammarTopic: one(lk.grammar, r.grammar, "Grammatika mavzusi"),
          difficulty: r.difficulty ?? "easy",
        },
        warnings,
      };
  }
}

function formatIssues(error: z.ZodError) {
  return error.issues.map((i) => (i.path.length ? `${i.path.join(".")}: ${i.message}` : i.message));
}

function labelOf(type: ImportType, data: Record<string, unknown>) {
  const field = REGISTRY[TYPE_TO_KEY[type]].labelField;
  return String(data[field] ?? data.title ?? "—");
}

type Analysed = ImportPreviewItem & { data: Record<string, unknown> | null; newCategory?: string };

export function parseFileText(text: string) {
  let json: unknown;
  try {
    json = JSON.parse(text);
  } catch (e) {
    throw new ApiError(400, `JSON fayl o'qilmadi: ${(e as Error).message}`);
  }
  const parsed = importFileSchema.safeParse(json);
  if (!parsed.success) throw new ApiError(400, "Fayl tuzilmasi noto'g'ri", formatIssues(parsed.error));
  return parsed.data;
}

async function analyse(type: ImportType, items: unknown[]): Promise<Analysed[]> {
  await connectDB();
  const lookups = await buildLookups();
  const config = REGISTRY[TYPE_TO_KEY[type]];
  const itemSchema = IMPORT_ITEM_SCHEMAS[type] as z.ZodType;
  const contentSchema = CONTENT_SCHEMAS[TYPE_TO_KEY[type]] as z.ZodType;
  const seenInFile = new Set<string>();

  const analysed: Analysed[] = [];
  for (const [index, raw] of items.entries()) {
    const shape = itemSchema.safeParse(raw);
    if (!shape.success) {
      analysed.push({ index, label: `#${index + 1}`, status: "invalid", errors: formatIssues(shape.error), warnings: [], data: null });
      continue;
    }
    const { data: converted, warnings, newCategory } = convert(type, shape.data as Record<string, unknown>, lookups);
    const final = contentSchema.safeParse(converted);
    if (!final.success) {
      analysed.push({ index, label: labelOf(type, converted), status: "invalid", errors: formatIssues(final.error), warnings, data: null });
      continue;
    }
    const data = final.data as Record<string, unknown>;
    const dupFilter = config.duplicateFilter(data);
    const key = JSON.stringify(dupFilter);
    const inFile = seenInFile.has(key);
    seenInFile.add(key);
    const existing = await config.model.findOne(dupFilter).select("_id").lean<{ _id: Types.ObjectId }>();
    if (newCategory) warnings.push(`Yangi kategoriya yaratiladi: "${newCategory}"`);
    analysed.push({
      index,
      label: labelOf(type, data),
      status: existing || inFile ? "duplicate" : "new",
      existingId: existing ? String(existing._id) : undefined,
      duplicateInFile: inFile || undefined,
      errors: [],
      warnings,
      data,
      newCategory,
    });
  }
  return analysed;
}

export async function previewImport(text: string): Promise<ImportPreview> {
  const file = parseFileText(text);
  const analysed = await analyse(file.type, file.items);
  return {
    type: file.type,
    total: analysed.length,
    valid: analysed.filter((a) => a.status !== "invalid").length,
    invalid: analysed.filter((a) => a.status === "invalid").length,
    duplicates: analysed.filter((a) => a.status === "duplicate").length,
    items: analysed.map(({ data, newCategory, ...rest }) => { void data; void newCategory; return rest; }),
  };
}

export async function commitImport(text: string, mode: DuplicateMode, fileName: string): Promise<ImportResult> {
  const file = parseFileText(text);
  const type = file.type;
  const config = REGISTRY[TYPE_TO_KEY[type]];
  const analysed = await analyse(type, file.items);
  const result: ImportResult = { type, created: 0, updated: 0, skipped: 0, failed: 0, errors: [] };

  const categoryCache = new Map<string, string>();
  async function ensureCategory(name: string) {
    const catType = CATEGORY_TYPE[type]!;
    const key = norm(name);
    if (categoryCache.has(key)) return categoryCache.get(key)!;
    let slug = slugify(name) || `kategoriya-${Date.now()}`;
    const existing = await Category.findOne({ type: catType, $or: [{ name }, { slug }] }).lean();
    if (existing) {
      categoryCache.set(key, String(existing._id));
      return String(existing._id);
    }
    if (await Category.exists({ type: catType, slug })) slug = `${slug}-${Date.now()}`;
    const created = await Category.create({ name, slug, type: catType });
    categoryCache.set(key, String(created._id));
    return String(created._id);
  }

  for (const item of analysed) {
    if (item.status === "invalid" || !item.data) {
      result.failed += 1;
      result.errors.push(`#${item.index + 1}: ${item.errors.join("; ")}`);
      continue;
    }
    try {
      const data = { ...item.data };
      if (item.newCategory) data.category = await ensureCategory(item.newCategory);

      if (item.status === "duplicate" && item.existingId && mode !== "all") {
        if (mode === "skip") {
          result.skipped += 1;
          continue;
        }
        await config.model.updateOne({ _id: item.existingId }, { $set: data }, { runValidators: true });
        result.updated += 1;
        continue;
      }
      if (item.status === "duplicate" && mode === "skip") {
        result.skipped += 1;
        continue;
      }
      await config.model.create(data);
      result.created += 1;
    } catch (error) {
      result.failed += 1;
      const msg = (error as { code?: number }).code === 11000 ? "Bunday yozuv allaqachon mavjud (unikal maydon)" : (error as Error).message;
      result.errors.push(`#${item.index + 1} (${item.label}): ${msg}`);
    }
  }

  await ImportHistory.create({
    type,
    fileName,
    mode,
    total: analysed.length,
    created: result.created,
    updated: result.updated,
    skipped: result.skipped,
    failed: result.failed,
    errorMessages: result.errors.slice(0, 50),
  });
  return result;
}

/** Eksport: import formatida (ID o'rniga nom/slug) — qayta import qilish mumkin. */
export async function exportContent(type: ImportType) {
  await connectDB();
  const name = (v: unknown, field: string) => (v && typeof v === "object" ? ((v as Record<string, unknown>)[field] as string) : undefined);
  const names = (arr: unknown, field: string) => ((arr as Record<string, unknown>[]) ?? []).map((x) => x?.[field]).filter(Boolean);
  const clean = (o: Record<string, unknown>) =>
    Object.fromEntries(Object.entries(o).filter(([, v]) => v !== undefined && v !== null && v !== "" && !(Array.isArray(v) && v.length === 0)));

  let items: Record<string, unknown>[] = [];
  switch (type) {
    case "vocabulary": {
      const docs = await Word.find().sort({ russian: 1 }).populate("category", "name").populate("grammarTopic", "slug").lean();
      items = docs.map((d) =>
        clean({
          word: d.russian,
          translation: d.uzbek,
          transcription: d.transcription,
          audioUrl: d.audioUrl,
          partOfSpeech: d.partOfSpeech,
          gender: d.gender,
          plural: d.plural,
          examples: d.exampleRu ? [{ ru: d.exampleRu, uz: d.exampleUz ?? "" }] : undefined,
          topic: name(d.category, "name"),
          level: d.level,
          difficulty: d.difficulty,
          notes: d.notes,
          grammar: name(d.grammarTopic, "slug"),
        }),
      );
      break;
    }
    case "grammar": {
      const docs = await GrammarTopic.find().sort({ order: 1 }).populate("category", "name").populate("relatedWords", "russian").populate("relatedExceptions", "title").lean();
      items = docs.map((d) =>
        clean({
          titleUz: d.titleUz,
          titleRu: d.titleRu,
          slug: d.slug,
          category: name(d.category, "name"),
          shortExplanation: d.shortExplanation,
          explanation: d.explanation,
          rules: d.rules,
          examples: d.examples,
          tables: d.tables,
          links: d.links,
          relatedWords: names(d.relatedWords, "russian"),
          relatedExceptions: names(d.relatedExceptions, "title"),
          difficulty: d.difficulty,
          order: d.order,
        }),
      );
      break;
    }
    case "exceptions": {
      const docs = await GrammarException.find().sort({ title: 1 }).populate("category", "name").populate("grammarTopic", "slug").populate("relatedExceptions", "title").lean();
      items = docs.map((d) =>
        clean({
          title: d.title,
          category: name(d.category, "name"),
          grammar: name(d.grammarTopic, "slug"),
          examples: d.examples,
          explanation: d.explanation,
          memoryTip: d.memoryTip,
          difficulty: d.difficulty,
          relatedExceptions: names(d.relatedExceptions, "title"),
        }),
      );
      break;
    }
    case "lessons": {
      const docs = await Lesson.find().sort({ level: 1, order: 1 }).populate("grammarTopics", "slug").populate("words", "russian").populate("exceptions", "title").lean();
      items = docs.map((d) =>
        clean({
          title: d.title,
          slug: d.slug,
          level: d.level,
          order: d.order,
          description: d.description,
          objectives: d.objectives,
          content: d.content,
          grammar: names(d.grammarTopics, "slug"),
          words: names(d.words, "russian"),
          examples: d.examples,
          exceptions: names(d.exceptions, "title"),
          links: d.links,
        }),
      );
      break;
    }
    case "resources": {
      const docs = await REGISTRY.resources.model.find().sort({ title: 1 }).populate("category", "name").lean<Record<string, unknown>[]>();
      items = docs.map((d) =>
        clean({ title: d.title, description: d.description, url: d.url, type: d.type, category: name(d.category, "name"), difficulty: d.difficulty, notes: d.notes }),
      );
      break;
    }
    case "exercises": {
      const docs = await Exercise.find().sort({ createdAt: 1 }).populate("lesson", "slug").populate("grammarTopic", "slug").lean();
      items = docs.map((d) =>
        clean({
          type: d.type,
          question: d.question,
          options: d.options,
          answer: d.answer,
          explanation: d.explanation,
          lesson: name(d.lesson, "slug"),
          grammar: name(d.grammarTopic, "slug"),
          difficulty: d.difficulty,
        }),
      );
      break;
    }
  }
  // Mongoose ichki obyektlaridagi _id larni olib tashlash
  return JSON.parse(JSON.stringify({ type, version: 1, items }, (k, v) => (k === "_id" ? undefined : v)));
}

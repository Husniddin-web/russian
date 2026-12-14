import "server-only";
import { isValidObjectId, Types } from "mongoose";
import { ApiError } from "@/lib/api";
import { connectDB } from "@/lib/db";
import { GrammarException, Word, WordProgress } from "@/models";
import type { Paginated } from "@/types/api";
import type { ResourceConfig } from "./registry";

const MAX_PAGE_SIZE = 100;

function escapeRegex(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function toPlain(doc: Record<string, unknown>): Record<string, unknown> {
  // lean() natijasida id yo'q: _id ni id ga aylantiramiz (ichki populate'lar uchun ham).
  const walk = (value: unknown): unknown => {
    if (value instanceof Types.ObjectId) return value.toString();
    if (value instanceof Date) return value.toISOString();
    if (Array.isArray(value)) return value.map(walk);
    if (value && typeof value === "object") {
      const out: Record<string, unknown> = {};
      for (const [k, v] of Object.entries(value)) {
        if (k === "_id") out.id = walk(v);
        else out[k] = walk(v);
      }
      return out;
    }
    return value;
  };
  return walk(doc) as Record<string, unknown>;
}

async function attachWordProgress(items: Record<string, unknown>[]) {
  const ids = items.map((i) => i.id as string);
  const progress = await WordProgress.find({ word: { $in: ids } }).lean();
  const byWord = new Map(progress.map((p) => [String(p.word), p]));
  return items.map((item) => {
    const p = byWord.get(item.id as string);
    return {
      ...item,
      progress: p
        ? {
            status: p.status,
            inReviewList: p.inReviewList,
            dueAt: p.dueAt?.toISOString() ?? null,
            correctCount: p.correctCount,
            incorrectCount: p.incorrectCount,
          }
        : null,
    };
  });
}

export async function listResource(config: ResourceConfig, params: URLSearchParams): Promise<Paginated<Record<string, unknown>>> {
  await connectDB();
  const page = Math.max(1, Number(params.get("page")) || 1);
  const pageSize = Math.min(MAX_PAGE_SIZE, Math.max(1, Number(params.get("pageSize")) || 20));
  const query: Record<string, unknown> = {};

  const q = params.get("q")?.trim();
  if (q) {
    const regex = new RegExp(escapeRegex(q), "i");
    query.$or = config.searchFields.map((field) => ({ [field]: regex }));
  }

  const ids = params.get("ids");
  if (ids) query._id = { $in: ids.split(",").filter((id) => isValidObjectId(id)) };

  for (const filter of config.filters) {
    const value = params.get(filter.param);
    if (!value) continue;
    if (filter.kind === "ref") {
      if (value === "none") query[filter.field] = null;
      else if (isValidObjectId(value)) query[filter.field] = value;
    } else if (filter.kind === "boolean") {
      query[filter.field] = value === "true";
    } else {
      query[filter.field] = value;
    }
  }

  // So'zlar uchun o'rganish holati bo'yicha filtr (WordProgress orqali).
  if (config.key === "words") {
    const status = params.get("status");
    const review = params.get("review");
    if (status === "new") {
      query._id = { $nin: await WordProgress.distinct("word") };
    } else if (status === "learning" || status === "learned") {
      query._id = { $in: await WordProgress.distinct("word", { status }) };
    }
    if (review === "true") {
      const reviewIds = await WordProgress.distinct("word", {
        $or: [{ inReviewList: true }, { dueAt: { $lte: new Date() } }],
      });
      if (query._id) {
        query.$and = [{ _id: query._id }, { _id: { $in: reviewIds } }];
        delete query._id;
      } else {
        query._id = { $in: reviewIds };
      }
    }
  }

  const sort = config.sorts[params.get("sort") ?? ""] ?? config.sorts[config.defaultSort];
  const [docs, total] = await Promise.all([
    config.model
      .find(query)
      .sort(sort)
      .skip((page - 1) * pageSize)
      .limit(pageSize)
      .populate(config.listPopulate ?? [])
      .lean(),
    config.model.countDocuments(query),
  ]);

  let items = (docs as Record<string, unknown>[]).map(toPlain);
  if (config.key === "words") items = await attachWordProgress(items);

  return { items, total, page, pageSize, totalPages: Math.max(1, Math.ceil(total / pageSize)) };
}

async function findDoc(config: ResourceConfig, idOrSlug: string) {
  if (isValidObjectId(idOrSlug)) return { _id: idOrSlug };
  if (config.slugLookup) return { slug: idOrSlug.toLowerCase() };
  throw new ApiError(404, "Topilmadi");
}

export async function getResource(config: ResourceConfig, idOrSlug: string, raw = false) {
  await connectDB();
  const doc = await config.model
    .findOne(await findDoc(config, idOrSlug))
    .populate(raw ? [] : (config.detailPopulate ?? []))
    .lean();
  if (!doc) throw new ApiError(404, "Topilmadi");
  let item = toPlain(doc as Record<string, unknown>);
  if (config.key === "words" && !raw) [item] = await attachWordProgress([item]);
  if (config.key === "grammar" && !raw) item = await mergeGrammarLinks(item);
  return item;
}

/** Grammatikaga o'z tomonidan bog'langan so'z va istisnolarni ham qo'shadi. */
async function mergeGrammarLinks(item: Record<string, unknown>) {
  const [words, exceptions] = await Promise.all([
    Word.find({ grammarTopic: item.id as string }).select("russian uzbek transcription gender").limit(100).lean(),
    GrammarException.find({ grammarTopic: item.id as string }).select("title difficulty status").lean(),
  ]);
  const merge = (current: unknown, extra: Record<string, unknown>[]) => {
    const list = (current as { id: string }[]) ?? [];
    const seen = new Set(list.map((x) => x.id));
    return [...list, ...extra.map(toPlain).filter((x) => !seen.has(x.id as string))];
  };
  return {
    ...item,
    relatedWords: merge(item.relatedWords, words as Record<string, unknown>[]),
    relatedExceptions: merge(item.relatedExceptions, exceptions as Record<string, unknown>[]),
  };
}

async function assertNoDuplicate(config: ResourceConfig, data: Record<string, unknown>, excludeId?: string) {
  const filter = config.duplicateFilter(data);
  if (Object.values(filter).some((v) => v === undefined || v === "")) return;
  const existing = await config.model.findOne({ ...filter, ...(excludeId ? { _id: { $ne: excludeId } } : {}) }).lean();
  if (existing) throw new ApiError(409, "Bunday yozuv allaqachon mavjud");
}

export async function createResource(config: ResourceConfig, body: unknown) {
  await connectDB();
  const data = config.schema.parse(body) as Record<string, unknown>;
  await assertNoDuplicate(config, data);
  const doc = await config.model.create(data);
  return toPlain(doc.toObject());
}

export async function updateResource(config: ResourceConfig, id: string, body: unknown) {
  await connectDB();
  if (!isValidObjectId(id)) throw new ApiError(404, "Topilmadi");
  const data = config.schema.parse(body) as Record<string, unknown>;
  await assertNoDuplicate(config, data, id);
  const doc = await config.model.findByIdAndUpdate(id, data, { new: true, runValidators: true }).lean();
  if (!doc) throw new ApiError(404, "Topilmadi");
  return toPlain(doc as Record<string, unknown>);
}

export async function deleteResource(config: ResourceConfig, id: string) {
  await connectDB();
  if (!isValidObjectId(id)) throw new ApiError(404, "Topilmadi");
  const doc = await config.model.findByIdAndDelete(id).lean();
  if (!doc) throw new ApiError(404, "Topilmadi");
  // Boshqa hujjatlardagi havolalarni tozalash.
  await Promise.all(
    config.referencedBy.map(({ model, field, array }) =>
      array
        ? model.updateMany({ [field]: id }, { $pull: { [field]: id } })
        : model.updateMany({ [field]: id }, { $set: { [field]: null } }),
    ),
  );
  if (config.key === "words") await WordProgress.deleteOne({ word: id });
}

export { toPlain };

import "server-only";
import { Types } from "mongoose";
import type { ContentKey } from "@/lib/validation/content";
import { UserProgress } from "@/models";
import type { ProgressKind } from "@/models/UserProgress";

/**
 * Kontent hamma uchun umumiy, o'rganish holati esa har bir foydalanuvchiniki.
 * Bu yerda foydalanuvchi holati kontent elementlariga "ustidan" qo'shiladi.
 */
export const DEFAULT_STATUS = { grammar: "new", exception: "not_memorized" } as const;

type Item = Record<string, unknown>;
type Entry = { status: string; completedAt: Date | null };

async function loadEntries(userId: string | null, kind: ProgressKind, refs: string[]) {
  const map = new Map<string, Entry>();
  if (!userId || refs.length === 0) return map;
  const docs = await UserProgress.find({ user: userId, kind, ref: { $in: refs } })
    .select("ref status completedAt")
    .lean();
  for (const d of docs) map.set(String(d.ref), { status: d.status ?? "", completedAt: d.completedAt ?? null });
  return map;
}

const ids = (list: unknown) => ((list as Item[] | undefined) ?? []).map((x) => x.id as string).filter(Boolean);

async function overlayExceptions(userId: string | null, lists: Item[][]) {
  const map = await loadEntries(userId, "exception", lists.flatMap(ids));
  return lists.map((list) =>
    list.map((x) => ({ ...x, status: map.get(x.id as string)?.status || DEFAULT_STATUS.exception })),
  );
}

/** Ro'yxat yoki bitta element uchun foydalanuvchi holatini qo'shadi (admin uchun userId = null). */
export async function personalize(key: ContentKey, items: Item[], userId: string | null): Promise<Item[]> {
  const own = ids(items);
  switch (key) {
    case "words": {
      const fav = await loadEntries(userId, "favorite", own);
      return items.map((i) => ({ ...i, favorite: fav.has(i.id as string) }));
    }
    case "grammar": {
      const map = await loadEntries(userId, "grammar", own);
      const nested = await overlayExceptions(
        userId,
        items.map((i) => (i.relatedExceptions as Item[]) ?? []),
      );
      return items.map((i, n) => ({
        ...i,
        status: map.get(i.id as string)?.status || DEFAULT_STATUS.grammar,
        ...(Array.isArray(i.relatedExceptions) ? { relatedExceptions: nested[n] } : {}),
      }));
    }
    case "exceptions": {
      const map = await loadEntries(userId, "exception", own);
      return items.map((i) => ({ ...i, status: map.get(i.id as string)?.status || DEFAULT_STATUS.exception }));
    }
    case "lessons": {
      const map = await loadEntries(userId, "lesson", own);
      const nested = await overlayExceptions(
        userId,
        items.map((i) => (i.exceptions as Item[]) ?? []),
      );
      return items.map((i, n) => ({
        ...i,
        completedAt: map.get(i.id as string)?.completedAt?.toISOString() ?? null,
        ...(Array.isArray(i.exceptions) ? { exceptions: nested[n] } : {}),
      }));
    }
    default:
      return items;
  }
}

/** Holat bo'yicha filtr: mos keladigan elementlar uchun `_id` sharti. */
export async function statusCondition(userId: string, kind: ProgressKind, value: string, defaultValue: string) {
  const user = new Types.ObjectId(userId);
  if (value === defaultValue) {
    return { $nin: await UserProgress.distinct("ref", { user, kind, status: { $nin: ["", defaultValue] } }) };
  }
  return { $in: await UserProgress.distinct("ref", { user, kind, status: value }) };
}

export async function setProgress(userId: string, kind: ProgressKind, ref: string, patch: Partial<Entry>) {
  await UserProgress.updateOne({ user: userId, kind, ref }, { $set: patch }, { upsert: true });
}

export async function clearProgress(userId: string, kind: ProgressKind, ref: string) {
  await UserProgress.deleteOne({ user: userId, kind, ref });
}

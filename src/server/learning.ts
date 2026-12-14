import "server-only";
import { isValidObjectId, Types } from "mongoose";
import { ApiError } from "@/lib/api";
import { connectDB } from "@/lib/db";
import { schedule, type ReviewGrade } from "@/lib/srs";
import { Activity, GrammarException, GrammarTopic, Lesson, Word, WordProgress } from "@/models";
import { toPlain } from "./crud";
import { clearProgress, setProgress } from "./personal";

// Barcha funksiyalar joriy o'quvchining (userId) ma'lumotlari bilan ishlaydi.

function assertId(id: string) {
  if (!isValidObjectId(id)) throw new ApiError(404, "Topilmadi");
}

export async function reviewWord(userId: string, wordId: string, grade: ReviewGrade) {
  await connectDB();
  assertId(wordId);
  const word = await Word.findById(wordId).select("russian").lean();
  if (!word) throw new ApiError(404, "So'z topilmadi");

  const key = { user: userId, word: wordId };
  const current = await WordProgress.findOne(key);
  const next = schedule(
    { easeFactor: current?.easeFactor ?? 2.5, interval: current?.interval ?? 0, repetitions: current?.repetitions ?? 0 },
    grade,
  );
  const correct = grade !== "again";
  await WordProgress.updateOne(
    key,
    {
      $set: { ...next, lastReviewedAt: new Date(), ...(correct && next.interval >= 1 ? { inReviewList: false } : {}) },
      $inc: correct ? { correctCount: 1 } : { incorrectCount: 1 },
    },
    { upsert: true },
  );
  await Activity.create({ user: userId, type: "word_review", title: word.russian, refId: wordId, correct: correct ? 1 : 0, total: 1 });
  return { dueAt: next.dueAt.toISOString(), interval: next.interval, status: next.status };
}

export async function setWordFlags(userId: string, wordId: string, flags: { favorite?: boolean; inReviewList?: boolean }) {
  await connectDB();
  assertId(wordId);
  if (!(await Word.exists({ _id: wordId }))) throw new ApiError(404, "So'z topilmadi");
  if (flags.favorite === true) await setProgress(userId, "favorite", wordId, { status: "true" });
  if (flags.favorite === false) await clearProgress(userId, "favorite", wordId);
  if (flags.inReviewList !== undefined) {
    await WordProgress.updateOne(
      { user: userId, word: wordId },
      { $set: { inReviewList: flags.inReviewList, ...(flags.inReviewList ? { dueAt: new Date() } : {}) } },
      { upsert: true },
    );
  }
  return { success: true };
}

/** Takrorlash navbati: muddati kelgan so'zlar, keyin yangi so'zlar. */
export async function getReviewQueue(userId: string, limit: number, includeNew: boolean) {
  await connectDB();
  const now = new Date();
  const due = await WordProgress.find({ user: userId, $or: [{ dueAt: { $lte: now } }, { inReviewList: true }] })
    .sort({ dueAt: 1 })
    .limit(limit)
    .select("word")
    .lean();
  const ids = due.map((d) => d.word);
  let words = await Word.find({ _id: { $in: ids } }).lean();
  // Navbat tartibini saqlash
  const order = new Map(ids.map((id, i) => [String(id), i]));
  words.sort((a, b) => (order.get(String(a._id)) ?? 0) - (order.get(String(b._id)) ?? 0));

  if (includeNew && words.length < limit) {
    const seen = await WordProgress.distinct("word", { user: new Types.ObjectId(userId) });
    const fresh = await Word.find({ _id: { $nin: seen } })
      .sort({ createdAt: 1 })
      .limit(limit - words.length)
      .lean();
    words = [...words, ...fresh];
  }
  return words.map((w) => toPlain(w as unknown as Record<string, unknown>));
}

export async function setGrammarStatus(userId: string, id: string, status: "new" | "learning" | "learned") {
  await connectDB();
  assertId(id);
  const topic = await GrammarTopic.findById(id).select("titleUz").lean();
  if (!topic) throw new ApiError(404, "Mavzu topilmadi");
  if (status === "new") await clearProgress(userId, "grammar", id);
  else await setProgress(userId, "grammar", id, { status });
  if (status !== "new") await Activity.create({ user: userId, type: "grammar_studied", title: topic.titleUz, refId: id });
  return { status };
}

export async function setExceptionStatus(userId: string, id: string, status: "not_memorized" | "learning" | "memorized") {
  await connectDB();
  assertId(id);
  const doc = await GrammarException.findById(id).select("title").lean();
  if (!doc) throw new ApiError(404, "Istisno topilmadi");
  if (status === "not_memorized") await clearProgress(userId, "exception", id);
  else await setProgress(userId, "exception", id, { status });
  await Activity.create({ user: userId, type: "exception_status", title: doc.title, refId: id });
  return { status };
}

export async function setLessonCompleted(userId: string, id: string, completed: boolean) {
  await connectDB();
  assertId(id);
  const lesson = await Lesson.findById(id).select("title").lean();
  if (!lesson) throw new ApiError(404, "Dars topilmadi");
  if (completed) {
    await setProgress(userId, "lesson", id, { status: "completed", completedAt: new Date() });
    await Activity.create({ user: userId, type: "lesson_completed", title: lesson.title, refId: id });
  } else {
    await clearProgress(userId, "lesson", id);
  }
  return { completed };
}

export async function saveGameResult(
  userId: string,
  input: { mode: string; correct: number; total: number; words?: { id: string; correct: boolean }[] },
) {
  await connectDB();
  await Activity.create({
    user: userId,
    type: "game_session",
    mode: input.mode,
    title: input.mode,
    correct: input.correct,
    total: input.total,
  });
  // O'yinda xato qilingan so'zlarni takrorlash ro'yxatiga qo'shamiz.
  const wrong = (input.words ?? []).filter((w) => !w.correct && isValidObjectId(w.id)).map((w) => w.id);
  if (wrong.length) {
    await WordProgress.bulkWrite(
      wrong.map((id) => ({
        updateOne: {
          filter: { user: new Types.ObjectId(userId), word: new Types.ObjectId(id) },
          update: { $set: { inReviewList: true, dueAt: new Date() }, $inc: { incorrectCount: 1 } },
          upsert: true,
        },
      })),
    );
  }
  return { success: true };
}

import "server-only";
import { isValidObjectId } from "mongoose";
import { ApiError } from "@/lib/api";
import { connectDB } from "@/lib/db";
import { schedule, type ReviewGrade } from "@/lib/srs";
import { Activity, GrammarException, GrammarTopic, Lesson, Word, WordProgress } from "@/models";
import { toPlain } from "./crud";

function assertId(id: string) {
  if (!isValidObjectId(id)) throw new ApiError(404, "Topilmadi");
}

export async function reviewWord(wordId: string, grade: ReviewGrade) {
  await connectDB();
  assertId(wordId);
  const word = await Word.findById(wordId).select("russian").lean();
  if (!word) throw new ApiError(404, "So'z topilmadi");

  const current = await WordProgress.findOne({ word: wordId });
  const next = schedule(
    { easeFactor: current?.easeFactor ?? 2.5, interval: current?.interval ?? 0, repetitions: current?.repetitions ?? 0 },
    grade,
  );
  const correct = grade !== "again";
  await WordProgress.updateOne(
    { word: wordId },
    {
      $set: { ...next, lastReviewedAt: new Date(), ...(correct && next.interval >= 1 ? { inReviewList: false } : {}) },
      $inc: correct ? { correctCount: 1 } : { incorrectCount: 1 },
    },
    { upsert: true },
  );
  await Activity.create({ type: "word_review", title: word.russian, refId: wordId, correct: correct ? 1 : 0, total: 1 });
  return { dueAt: next.dueAt.toISOString(), interval: next.interval, status: next.status };
}

export async function setWordFlags(wordId: string, flags: { favorite?: boolean; inReviewList?: boolean }) {
  await connectDB();
  assertId(wordId);
  if (flags.favorite !== undefined) {
    const res = await Word.updateOne({ _id: wordId }, { $set: { favorite: flags.favorite } });
    if (res.matchedCount === 0) throw new ApiError(404, "So'z topilmadi");
  }
  if (flags.inReviewList !== undefined) {
    await WordProgress.updateOne(
      { word: wordId },
      { $set: { inReviewList: flags.inReviewList, ...(flags.inReviewList ? { dueAt: new Date() } : {}) } },
      { upsert: true },
    );
  }
  return { success: true };
}

/** Takrorlash navbati: muddati kelgan so'zlar, keyin yangi so'zlar. */
export async function getReviewQueue(limit: number, includeNew: boolean) {
  await connectDB();
  const now = new Date();
  const due = await WordProgress.find({ $or: [{ dueAt: { $lte: now } }, { inReviewList: true }] })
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
    const seen = await WordProgress.distinct("word");
    const fresh = await Word.find({ _id: { $nin: seen } })
      .sort({ createdAt: 1 })
      .limit(limit - words.length)
      .lean();
    words = [...words, ...fresh];
  }
  return words.map((w) => toPlain(w as unknown as Record<string, unknown>));
}

export async function setGrammarStatus(id: string, status: "new" | "learning" | "learned") {
  await connectDB();
  assertId(id);
  const topic = await GrammarTopic.findByIdAndUpdate(id, { status }, { new: true }).select("titleUz").lean();
  if (!topic) throw new ApiError(404, "Mavzu topilmadi");
  if (status !== "new") await Activity.create({ type: "grammar_studied", title: topic.titleUz, refId: id });
  return { status };
}

export async function setExceptionStatus(id: string, status: "not_memorized" | "learning" | "memorized") {
  await connectDB();
  assertId(id);
  const doc = await GrammarException.findByIdAndUpdate(id, { status }, { new: true }).select("title").lean();
  if (!doc) throw new ApiError(404, "Istisno topilmadi");
  await Activity.create({ type: "exception_status", title: doc.title, refId: id });
  return { status };
}

export async function setLessonCompleted(id: string, completed: boolean) {
  await connectDB();
  assertId(id);
  const lesson = await Lesson.findByIdAndUpdate(id, { completedAt: completed ? new Date() : null }, { new: true })
    .select("title")
    .lean();
  if (!lesson) throw new ApiError(404, "Dars topilmadi");
  if (completed) await Activity.create({ type: "lesson_completed", title: lesson.title, refId: id });
  return { completed };
}

export async function saveGameResult(input: {
  mode: string;
  correct: number;
  total: number;
  words?: { id: string; correct: boolean }[];
}) {
  await connectDB();
  await Activity.create({ type: "game_session", mode: input.mode, title: input.mode, correct: input.correct, total: input.total });
  // O'yinda xato qilingan so'zlarni takrorlash ro'yxatiga qo'shamiz.
  const wrong = (input.words ?? []).filter((w) => !w.correct && isValidObjectId(w.id)).map((w) => w.id);
  if (wrong.length) {
    await WordProgress.bulkWrite(
      wrong.map((id) => ({
        updateOne: {
          filter: { word: id },
          update: { $set: { inReviewList: true, dueAt: new Date() }, $inc: { incorrectCount: 1 } },
          upsert: true,
        },
      })),
    );
  }
  return { success: true };
}

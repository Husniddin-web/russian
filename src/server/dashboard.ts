import "server-only";
import { connectDB } from "@/lib/db";
import { Activity, GrammarException, GrammarTopic, Lesson, Word, WordProgress } from "@/models";
import type { DashboardData } from "@/types/api";

export const TIMEZONE = "Asia/Tashkent";
const DAILY_GOAL = 20; // kunlik takrorlash maqsadi (so'zlar)

function dayKey(date: Date) {
  return new Intl.DateTimeFormat("en-CA", { timeZone: TIMEZONE }).format(date);
}

/** Ketma-ket faol kunlar soni (bugun yoki kechadan boshlab). */
export function calculateStreak(activeDays: Set<string>, now = new Date()) {
  const cursor = new Date(now);
  if (!activeDays.has(dayKey(cursor))) cursor.setUTCDate(cursor.getUTCDate() - 1);
  let streak = 0;
  while (activeDays.has(dayKey(cursor))) {
    streak += 1;
    cursor.setUTCDate(cursor.getUTCDate() - 1);
  }
  return streak;
}

export async function getDashboardData(): Promise<DashboardData> {
  await connectDB();
  const now = new Date();
  const todayKey = dayKey(now);

  const [
    totalWords,
    learnedWords,
    wordsToReview,
    totalLessons,
    completedLessons,
    totalGrammar,
    grammarStudied,
    totalExceptions,
    exceptionsMemorized,
    recent,
    days,
    nextLesson,
  ] = await Promise.all([
    Word.countDocuments(),
    WordProgress.countDocuments({ status: "learned" }),
    WordProgress.countDocuments({ $or: [{ dueAt: { $lte: now } }, { inReviewList: true }] }),
    Lesson.countDocuments(),
    Lesson.countDocuments({ completedAt: { $ne: null } }),
    GrammarTopic.countDocuments(),
    GrammarTopic.countDocuments({ status: { $ne: "new" } }),
    GrammarException.countDocuments(),
    GrammarException.countDocuments({ status: "memorized" }),
    Activity.find().sort({ createdAt: -1 }).limit(6).lean(),
    Activity.aggregate<{ _id: string; reviews: number }>([
      {
        $group: {
          _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt", timezone: TIMEZONE } },
          reviews: { $sum: { $cond: [{ $eq: ["$type", "word_review"] }, 1, 0] } },
        },
      },
      { $sort: { _id: -1 } },
      { $limit: 400 },
    ]),
    Lesson.findOne({ completedAt: null }).sort({ level: 1, order: 1 }).select("title slug level").lean(),
  ]);

  const activeDays = new Set(days.map((d) => d._id));
  const reviewedToday = days.find((d) => d._id === todayKey)?.reviews ?? 0;

  const totalItems = totalWords + totalLessons + totalGrammar + totalExceptions;
  const doneItems = learnedWords + completedLessons + grammarStudied + exceptionsMemorized;

  return {
    stats: {
      totalWords,
      learnedWords,
      wordsToReview,
      completedLessons,
      totalLessons,
      grammarStudied,
      totalGrammar,
      streak: calculateStreak(activeDays, now),
      overallProgress: totalItems === 0 ? 0 : Math.round((doneItems / totalItems) * 100),
    },
    goal: { target: DAILY_GOAL, done: Math.min(reviewedToday, DAILY_GOAL) },
    recentActivity: recent.map((a) => ({
      id: String(a._id),
      type: a.type,
      title: a.title ?? "",
      createdAt: a.createdAt.toISOString(),
    })),
    nextLesson: nextLesson
      ? { title: nextLesson.title, slug: nextLesson.slug, level: nextLesson.level }
      : null,
  };
}

export async function getAdminStats() {
  await connectDB();
  const [words, grammar, exceptions, lessons, recentWords, recentLessons, recentGrammar] =
    await Promise.all([
      Word.countDocuments(),
      GrammarTopic.countDocuments(),
      GrammarException.countDocuments(),
      Lesson.countDocuments(),
      Word.find().sort({ updatedAt: -1 }).limit(5).select("russian updatedAt").lean(),
      Lesson.find().sort({ updatedAt: -1 }).limit(5).select("title updatedAt").lean(),
      GrammarTopic.find().sort({ updatedAt: -1 }).limit(5).select("titleUz updatedAt").lean(),
    ]);

  const recentUpdates = [
    ...recentWords.map((w) => ({ id: String(w._id), kind: "word" as const, title: w.russian, updatedAt: w.updatedAt })),
    ...recentLessons.map((l) => ({ id: String(l._id), kind: "lesson" as const, title: l.title, updatedAt: l.updatedAt })),
    ...recentGrammar.map((g) => ({ id: String(g._id), kind: "grammar" as const, title: g.titleUz, updatedAt: g.updatedAt })),
  ]
    .sort((a, b) => b.updatedAt.getTime() - a.updatedAt.getTime())
    .slice(0, 8)
    .map((u) => ({ ...u, updatedAt: u.updatedAt.toISOString() }));

  return { counts: { words, grammar, exceptions, lessons }, recentUpdates };
}

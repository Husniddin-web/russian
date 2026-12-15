import "server-only";
import { Types } from "mongoose";
import { connectDB } from "@/lib/db";
import { Activity, GrammarException, GrammarTopic, Lesson, UserProgress, Word, WordProgress } from "@/models";
import type { StatisticsData } from "@/types/api";
import { TIMEZONE, calculateStreak } from "./dashboard";

const dayFmt = new Intl.DateTimeFormat("en-CA", { timeZone: TIMEZONE });

function lastDays(n: number, now = new Date()) {
  return Array.from({ length: n }, (_, i) => {
    const d = new Date(now.getTime() - (n - 1 - i) * 86_400_000);
    return dayFmt.format(d);
  });
}

export async function getStatistics(userId: string): Promise<StatisticsData> {
  await connectDB();
  const user = new Types.ObjectId(userId);
  const now = new Date();
  const yearAgo = new Date(now.getTime() - 366 * 86_400_000);

  const [
    totalWords,
    learnedWords,
    learningWords,
    wordsToReview,
    completedLessons,
    totalLessons,
    grammarCompleted,
    totalGrammar,
    exceptionsMemorized,
    totalExceptions,
    byDay,
    byMode,
    allDays,
  ] = await Promise.all([
    Word.countDocuments(),
    WordProgress.countDocuments({ user, status: "learned" }),
    WordProgress.countDocuments({ user, status: "learning" }),
    WordProgress.countDocuments({ user, $or: [{ dueAt: { $lte: now } }, { inReviewList: true }] }),
    UserProgress.countDocuments({ user, kind: "lesson" }),
    Lesson.countDocuments(),
    UserProgress.countDocuments({ user, kind: "grammar", status: "learned" }),
    GrammarTopic.countDocuments(),
    UserProgress.countDocuments({ user, kind: "exception", status: "memorized" }),
    GrammarException.countDocuments(),
    Activity.aggregate<{ _id: string; count: number; correct: number; total: number }>([
      { $match: { user, createdAt: { $gte: yearAgo } } },
      {
        $group: {
          _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt", timezone: TIMEZONE } },
          count: { $sum: 1 },
          correct: { $sum: "$correct" },
          total: { $sum: "$total" },
        },
      },
    ]),
    Activity.aggregate<{ _id: string; correct: number; total: number; sessions: number }>([
      { $match: { user, type: "game_session" } },
      { $group: { _id: "$mode", correct: { $sum: "$correct" }, total: { $sum: "$total" }, sessions: { $sum: 1 } } },
    ]),
    Activity.aggregate<{ _id: string }>([
      { $match: { user } },
      { $group: { _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt", timezone: TIMEZONE } } } },
    ]),
  ]);

  const dayMap = new Map(byDay.map((d) => [d._id, d]));

  const daily = lastDays(30, now).map((date) => ({ label: date.slice(5), value: dayMap.get(date)?.count ?? 0 }));

  const days84 = lastDays(84, now);
  const weekly = Array.from({ length: 12 }, (_, w) => {
    const slice = days84.slice(w * 7, w * 7 + 7);
    return { label: slice[0].slice(5), value: slice.reduce((sum, d) => sum + (dayMap.get(d)?.count ?? 0), 0) };
  });

  const monthly = Array.from({ length: 12 }, (_, i) => {
    const d = new Date(now);
    d.setUTCDate(1);
    d.setUTCMonth(d.getUTCMonth() - (11 - i));
    const key = dayFmt.format(d).slice(0, 7);
    const value = byDay.filter((x) => x._id.startsWith(key)).reduce((s, x) => s + x.count, 0);
    return { label: key, value };
  });

  const gameTotals = byMode.reduce((acc, m) => ({ correct: acc.correct + m.correct, total: acc.total + m.total }), {
    correct: 0,
    total: 0,
  });

  return {
    totals: {
      totalWords,
      learnedWords,
      learningWords,
      unlearnedWords: Math.max(0, totalWords - learnedWords - learningWords),
      wordsToReview,
      completedLessons,
      totalLessons,
      grammarCompleted,
      totalGrammar,
      exceptionsMemorized,
      totalExceptions,
    },
    streak: calculateStreak(new Set(allDays.map((d) => d._id)), now),
    accuracy: gameTotals.total ? Math.round((gameTotals.correct / gameTotals.total) * 100) : null,
    accuracyByMode: byMode.map((m) => ({
      mode: m._id,
      sessions: m.sessions,
      accuracy: m.total ? Math.round((m.correct / m.total) * 100) : 0,
    })),
    daily,
    weekly,
    monthly,
  };
}

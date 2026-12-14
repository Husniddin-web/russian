/** SM-2 asosidagi takrorlash algoritmi (sof funksiya, test qilish oson). */

export const REVIEW_GRADES = ["again", "hard", "good", "easy"] as const;
export type ReviewGrade = (typeof REVIEW_GRADES)[number];

export const REVIEW_GRADE_LABELS: Record<ReviewGrade, string> = {
  again: "Qayta takrorlash kerak",
  hard: "Qiyin",
  good: "Bilaman",
  easy: "Oson",
};

const QUALITY: Record<ReviewGrade, number> = { again: 1, hard: 3, good: 4, easy: 5 };
const DAY = 24 * 60 * 60 * 1000;

export type SrsState = { easeFactor: number; interval: number; repetitions: number };

export function schedule(state: SrsState, grade: ReviewGrade, now = new Date()) {
  const q = QUALITY[grade];
  let { easeFactor, interval, repetitions } = state;

  if (q < 3) {
    repetitions = 0;
    interval = 0; // 10 daqiqadan keyin yana
  } else {
    repetitions += 1;
    if (repetitions === 1) interval = grade === "easy" ? 3 : 1;
    else if (repetitions === 2) interval = grade === "easy" ? 7 : grade === "hard" ? 3 : 6;
    else interval = Math.round(interval * easeFactor * (grade === "hard" ? 0.8 : grade === "easy" ? 1.3 : 1));
  }
  easeFactor = Math.max(1.3, easeFactor + (0.1 - (5 - q) * (0.08 + (5 - q) * 0.02)));

  const dueAt = new Date(now.getTime() + (interval === 0 ? 10 * 60 * 1000 : interval * DAY));
  // 21 kundan uzoq intervalga yetgan so'z "o'rganilgan" hisoblanadi.
  const status = interval >= 21 ? ("learned" as const) : ("learning" as const);
  return { easeFactor: Number(easeFactor.toFixed(2)), interval, repetitions, dueAt, status };
}

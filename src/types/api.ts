export type ApiErrorBody = { error: { message: string; details?: unknown } };

export type DashboardData = {
  stats: {
    totalWords: number;
    learnedWords: number;
    wordsToReview: number;
    completedLessons: number;
    totalLessons: number;
    grammarStudied: number;
    totalGrammar: number;
    streak: number;
    overallProgress: number;
  };
  goal: { target: number; done: number };
  recentActivity: { id: string; type: string; title: string; createdAt: string }[];
  nextLesson: { title: string; slug: string; level: string } | null;
};

export type AdminStats = {
  counts: { words: number; grammar: number; exceptions: number; lessons: number };
  recentUpdates: { id: string; kind: "word" | "lesson" | "grammar"; title: string; updatedAt: string }[];
};

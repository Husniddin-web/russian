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

export type Paginated<T> = {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
};

export type ChartPoint = { label: string; value: number };

export type StatisticsData = {
  totals: {
    totalWords: number;
    learnedWords: number;
    learningWords: number;
    unlearnedWords: number;
    wordsToReview: number;
    completedLessons: number;
    totalLessons: number;
    grammarCompleted: number;
    totalGrammar: number;
    exceptionsMemorized: number;
    totalExceptions: number;
  };
  streak: number;
  accuracy: number | null;
  accuracyByMode: { mode: string; sessions: number; accuracy: number }[];
  daily: ChartPoint[];
  weekly: ChartPoint[];
  monthly: ChartPoint[];
};

import type { Difficulty, ExceptionStatus, ExerciseType, Gender, LearningStatus, Level, PartOfSpeech, ResourceType } from "@/lib/constants";

export type Ref<T = Record<string, never>> = ({ id: string } & T) | null;
export type CategoryRef = Ref<{ name: string; nameRu?: string; slug: string }>;
export type Example = { ru: string; uz: string };
export type LessonRef = { id: string; title: string; slug: string; level: Level; order: number } | null;
export type LinkItem = { title: string; url: string };
export type TableItem = { title: string; headers: string[]; rows: string[][] };

export type WordProgressInfo = {
  status: LearningStatus;
  inReviewList: boolean;
  dueAt: string | null;
  correctCount: number;
  incorrectCount: number;
} | null;

export type Word = {
  id: string;
  russian: string;
  uzbek: string;
  transcription: string;
  audioUrl: string;
  partOfSpeech?: PartOfSpeech | null;
  gender?: Gender | null;
  plural: string;
  exampleRu: string;
  exampleUz: string;
  category: CategoryRef | string | null;
  level?: Level | null;
  difficulty: Difficulty;
  notes: string;
  grammarTopic: Ref<{ titleUz: string; titleRu: string; slug: string }> | string | null;
  favorite: boolean;
  progress?: WordProgressInfo;
};

export type GrammarTopic = {
  id: string;
  titleUz: string;
  titleRu: string;
  slug: string;
  category: CategoryRef;
  shortExplanation: string;
  explanation: string;
  rules: string[];
  examples: Example[];
  tables: TableItem[];
  relatedWords: Pick<Word, "id" | "russian" | "uzbek" | "transcription" | "gender">[];
  relatedExceptions: { id: string; title: string; difficulty: Difficulty; status: ExceptionStatus }[];
  relatedLessons: { id: string; title: string; slug: string; level: Level }[];
  links: LinkItem[];
  difficulty: Difficulty;
  status: LearningStatus;
  order: number;
  lesson?: LessonRef;
};

export type GrammarExceptionItem = {
  id: string;
  title: string;
  category: CategoryRef;
  grammarTopic: Ref<{ titleUz: string; titleRu?: string; slug: string }>;
  examples: Example[];
  explanation: string;
  memoryTip: string;
  difficulty: Difficulty;
  relatedExceptions: { id: string; title: string }[] | string[];
  status: ExceptionStatus;
  lesson?: LessonRef;
};

export type Exercise = {
  id: string;
  type: ExerciseType;
  question: string;
  options: string[];
  answer: string;
  explanation: string;
  difficulty?: Difficulty;
  wordId?: string;
};

export type Lesson = {
  id: string;
  title: string;
  slug: string;
  level: Level;
  order: number;
  description: string;
  objectives: string[];
  content: string;
  grammarTopics: Pick<GrammarTopic, "id" | "titleUz" | "titleRu" | "slug" | "shortExplanation">[];
  words: Pick<Word, "id" | "russian" | "uzbek" | "transcription" | "gender" | "exampleRu" | "exampleUz">[];
  examples: Example[];
  exercises: Exercise[];
  exceptions: { id: string; title: string; difficulty: Difficulty; status: ExceptionStatus }[];
  links: LinkItem[];
  completedAt: string | null;
};

export type ResourceItem = {
  id: string;
  title: string;
  description: string;
  url: string;
  type: ResourceType;
  category: CategoryRef;
  difficulty: Difficulty;
  notes: string;
};

export type Category = { id: string; name: string; nameRu: string; slug: string; type: string; order: number };

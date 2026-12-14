import "server-only";
import { connectDB } from "@/lib/db";
import { Exercise, GrammarException, Word } from "@/models";
import type { PracticeData, PracticeMode } from "@/types/practice";
import { toPlain } from "./crud";

function escapeRegex(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

async function sampleWords(limit: number, match: Record<string, unknown> = {}) {
  const docs = await Word.aggregate([{ $match: match }, { $sample: { size: limit } }]);
  return docs.map((d) => toPlain(d));
}

async function sampleExercises(type: string, limit: number) {
  const docs = await Exercise.aggregate([{ $match: { type } }, { $sample: { size: limit } }]);
  return docs.map((d) => toPlain(d));
}

export async function getPracticeData(mode: PracticeMode, limit = 10): Promise<PracticeData> {
  await connectDB();
  switch (mode) {
    case "flashcards":
    case "translation":
    case "match_pairs":
      return { words: await sampleWords(limit), exercises: [], exceptions: [] };
    case "multiple_choice":
      // Variantlar uchun qo'shimcha so'zlar ham kerak.
      return {
        words: await sampleWords(Math.max(limit, 4) * 2),
        exercises: await sampleExercises("multiple_choice", limit),
        exceptions: [],
      };
    case "gender":
      return { words: await sampleWords(limit, { gender: { $in: ["masculine", "feminine", "neuter"] } }), exercises: [], exceptions: [] };
    case "fill_blank": {
      const exercises = await sampleExercises("fill_blank", limit);
      // Misol gaplaridan avtomatik mashq yaratamiz.
      const words = await sampleWords(limit * 2, { exampleRu: { $nin: ["", null] } });
      const generated = words
        .filter((w) => new RegExp(escapeRegex(String(w.russian)), "i").test(String(w.exampleRu)))
        .map((w) => ({
          id: `word-${w.id}`,
          type: "fill_blank",
          question: String(w.exampleRu).replace(new RegExp(escapeRegex(String(w.russian)), "i"), "____"),
          answer: String(w.russian),
          explanation: `${w.russian} — ${w.uzbek}${w.exampleUz ? `. ${w.exampleUz}` : ""}`,
          options: [],
          wordId: w.id,
        }));
      return { words: [], exercises: [...exercises, ...generated].slice(0, limit), exceptions: [] };
    }
    case "exception_recall": {
      const docs = await GrammarException.aggregate([
        { $match: { "examples.0": { $exists: true } } },
        { $sample: { size: limit } },
      ]);
      return { words: [], exercises: [], exceptions: docs.map((d) => toPlain(d)) };
    }
    case "verb_conjugation":
      return { words: [], exercises: await sampleExercises("verb_conjugation", limit), exceptions: [] };
  }
}

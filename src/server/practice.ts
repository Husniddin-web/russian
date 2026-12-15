import "server-only";
import { connectDB } from "@/lib/db";
import { GrammarException, Word } from "@/models";
import type { PracticeData, PracticeMode } from "@/types/practice";
import { toPlain } from "./crud";

function escapeRegex(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

async function sampleWords(limit: number, match: Record<string, unknown> = {}) {
  const docs = await Word.aggregate([{ $match: match }, { $sample: { size: limit } }]);
  return docs.map((d) => toPlain(d));
}

/** Barcha so'z o'yinlari lug'atdan tasodifiy tuziladi, admin alohida mashq yaratishi shart emas. */
export async function getPracticeData(mode: PracticeMode, limit = 10): Promise<PracticeData> {
  await connectDB();
  switch (mode) {
    case "flashcards":
    case "translation":
    case "match_pairs":
    case "reverse_cards":
      return { words: await sampleWords(limit), exercises: [], exceptions: [] };
    case "multiple_choice":
      // Variantlar uchun qo'shimcha so'zlar ham kerak.
      return { words: await sampleWords(Math.max(limit, 4) * 2), exercises: [], exceptions: [] };
    case "gender":
      return { words: await sampleWords(limit, { gender: { $in: ["masculine", "feminine", "neuter"] } }), exercises: [], exceptions: [] };
    case "fill_blank": {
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
      return { words: [], exercises: generated.slice(0, limit), exceptions: [] };
    }
    case "exception_recall": {
      const docs = await GrammarException.aggregate([
        { $match: { "examples.0": { $exists: true } } },
        { $sample: { size: limit } },
      ]);
      return { words: [], exercises: [], exceptions: docs.map((d) => toPlain(d)) };
    }
  }
}

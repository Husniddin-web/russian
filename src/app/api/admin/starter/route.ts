import grammar from "@/content/starter/1-grammar.json";
import exceptions from "@/content/starter/2-exceptions.json";
import vocabulary from "@/content/starter/3-vocabulary.json";
import lessons from "@/content/starter/4-lessons.json";
import { handler, ok } from "@/lib/api";
import { requireAdmin } from "@/lib/auth";
import { commitImport } from "@/server/import/engine";

/**
 * Boshlang'ich (A0–A1) to'plam: grammatika → istisnolar → lug'at → darslar.
 * Tartib muhim: keyingi fayllar oldingilariga havola qiladi. Mavjudlari o'tkazib yuboriladi.
 */
const PACK = [
  ["Grammatika", grammar],
  ["Istisnolar", exceptions],
  ["Lug'at", vocabulary],
  ["Darslar", lessons],
] as const;

export const POST = handler(async () => {
  await requireAdmin();
  const results = [];
  for (const [label, file] of PACK) {
    const res = await commitImport(JSON.stringify(file), "skip", `Boshlang'ich to'plam: ${label}`);
    results.push({ label, created: res.created, skipped: res.skipped, failed: res.failed, errors: res.errors.slice(0, 5) });
  }
  return ok(results);
});

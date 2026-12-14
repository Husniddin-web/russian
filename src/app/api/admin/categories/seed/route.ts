import { handler, ok } from "@/lib/api";
import { requireAdmin } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { Category } from "@/models";

/** Texnik topshiriqdagi standart grammatika va istisno kategoriyalari (bor bo'lsa tegmaydi). */
const DEFAULTS = [
  ["grammar", "Otlar", "Существительные", "otlar"],
  ["grammar", "Olmoshlar", "Местоимения", "olmoshlar"],
  ["grammar", "Fe'llar", "Глаголы", "fellar"],
  ["grammar", "Sifatlar", "Прилагательные", "sifatlar"],
  ["grammar", "Sonlar", "Числительные", "sonlar"],
  ["grammar", "Kelishiklar", "Падежи", "kelishiklar"],
  ["grammar", "Zamonlar", "Времена", "zamonlar"],
  ["grammar", "Rod", "Род", "rod"],
  ["grammar", "Birlik va ko'plik", "Единственное и множественное число", "birlik-va-koplik"],
  ["grammar", "Predloglar", "Предлоги", "predloglar"],
  ["grammar", "Gap tuzish", "Построение предложений", "gap-tuzish"],
  ["exception", "Исключения существительных", "Исключения существительных", "otlar"],
  ["exception", "Исключения прилагательных", "Исключения прилагательных", "sifatlar"],
  ["exception", "Исключения глаголов", "Исключения глаголов", "fellar"],
  ["exception", "Исключения множественного числа", "Исключения множественного числа", "koplik"],
  ["exception", "Исключения рода", "Исключения рода", "rod"],
  ["exception", "Другие исключения", "Другие исключения", "boshqa"],
] as const;

export const POST = handler(async () => {
  await requireAdmin();
  await connectDB();
  const res = await Category.bulkWrite(
    DEFAULTS.map(([type, name, nameRu, slug], order) => ({
      updateOne: {
        filter: { type, slug },
        update: { $setOnInsert: { type, name, nameRu, slug, order, description: "" } },
        upsert: true,
      },
    })),
  );
  return ok({ created: res.upsertedCount });
});

import "server-only";
import { ApiError } from "@/lib/api";
import { DUPLICATE_MODES, type DuplicateMode } from "@/lib/import-formats";

export const MAX_IMPORT_BYTES = 2 * 1024 * 1024; // 2 MB

/** multipart/form-data: file (faqat .json, 2 MB gacha), mode. */
export async function readImportBody(request: Request) {
  const length = Number(request.headers.get("content-length") ?? 0);
  if (length > MAX_IMPORT_BYTES + 10_000) throw new ApiError(413, "Fayl hajmi 2 MB dan oshmasligi kerak");

  const form = await request.formData().catch(() => null);
  const file = form?.get("file");
  if (!(file instanceof File)) throw new ApiError(400, "JSON faylni tanlang");
  if (!file.name.toLowerCase().endsWith(".json")) throw new ApiError(400, "Faqat .json fayllar qabul qilinadi");
  if (file.size > MAX_IMPORT_BYTES) throw new ApiError(413, "Fayl hajmi 2 MB dan oshmasligi kerak");

  const modeValue = String(form?.get("mode") ?? "skip");
  const mode: DuplicateMode = (DUPLICATE_MODES as readonly string[]).includes(modeValue) ? (modeValue as DuplicateMode) : "skip";
  return { text: await file.text(), mode, fileName: file.name.slice(0, 200) };
}

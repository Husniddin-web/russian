import "server-only";
import { ApiError } from "@/lib/api";
import { DUPLICATE_MODES, type DuplicateMode } from "@/lib/import-formats";

export const MAX_IMPORT_BYTES = 2 * 1024 * 1024; // 2 MB

/** multipart/form-data: file (faqat .json, 2 MB gacha) yoki text (qo'yilgan JSON), mode. */
export async function readImportBody(request: Request) {
  const length = Number(request.headers.get("content-length") ?? 0);
  if (length > MAX_IMPORT_BYTES + 10_000) throw new ApiError(413, "Fayl hajmi 2 MB dan oshmasligi kerak");

  const form = await request.formData().catch(() => null);
  const modeValue = String(form?.get("mode") ?? "skip");
  const mode: DuplicateMode = (DUPLICATE_MODES as readonly string[]).includes(modeValue) ? (modeValue as DuplicateMode) : "skip";

  const file = form?.get("file");
  const pasted = form?.get("text");
  if (!(file instanceof File) && typeof pasted === "string") {
    if (!pasted.trim()) throw new ApiError(400, "JSON matnni kiriting");
    if (new TextEncoder().encode(pasted).length > MAX_IMPORT_BYTES) throw new ApiError(413, "Matn hajmi 2 MB dan oshmasligi kerak");
    return { text: pasted, mode, fileName: "Qo'yilgan matn" };
  }
  if (!(file instanceof File)) throw new ApiError(400, "JSON faylni tanlang yoki matnni qo'ying");
  if (!file.name.toLowerCase().endsWith(".json")) throw new ApiError(400, "Faqat .json fayllar qabul qilinadi");
  if (file.size > MAX_IMPORT_BYTES) throw new ApiError(413, "Fayl hajmi 2 MB dan oshmasligi kerak");

  return { text: await file.text(), mode, fileName: file.name.slice(0, 200) };
}

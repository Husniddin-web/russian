import { handler, ok } from "@/lib/api";
import { requireAdmin } from "@/lib/auth";
import { readImportBody } from "@/server/import/upload";
import { previewImport } from "@/server/import/engine";

export const POST = handler(async (request: Request) => {
  await requireAdmin();
  const { text } = await readImportBody(request);
  return ok(await previewImport(text));
});

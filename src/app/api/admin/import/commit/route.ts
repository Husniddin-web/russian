import { handler, ok } from "@/lib/api";
import { requireAdmin } from "@/lib/auth";
import { commitImport } from "@/server/import/engine";
import { readImportBody } from "@/server/import/upload";

export const POST = handler(async (request: Request) => {
  await requireAdmin();
  const { text, mode, fileName } = await readImportBody(request);
  return ok(await commitImport(text, mode, fileName));
});

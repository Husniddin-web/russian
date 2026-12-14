import { ApiError, handler } from "@/lib/api";
import { requireAdmin } from "@/lib/auth";
import { IMPORT_TYPES, importTemplate, type ImportType } from "@/lib/import-formats";

export const GET = handler(async (request: Request) => {
  await requireAdmin();
  const type = new URL(request.url).searchParams.get("type") as ImportType;
  if (!IMPORT_TYPES.includes(type)) throw new ApiError(400, "Noto'g'ri tur");
  return new Response(JSON.stringify(importTemplate(type), null, 2), {
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Content-Disposition": `attachment; filename="${type}-shablon.json"`,
    },
  });
});

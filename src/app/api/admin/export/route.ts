import { ApiError, handler } from "@/lib/api";
import { requireAdmin } from "@/lib/auth";
import { IMPORT_TYPES, type ImportType } from "@/lib/import-formats";
import { exportContent } from "@/server/import/engine";

export const GET = handler(async (request: Request) => {
  await requireAdmin();
  const type = new URL(request.url).searchParams.get("type") as ImportType;
  if (!IMPORT_TYPES.includes(type)) throw new ApiError(400, "Noto'g'ri tur");
  const data = await exportContent(type);
  const date = new Date().toISOString().slice(0, 10);
  return new Response(JSON.stringify(data, null, 2), {
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Content-Disposition": `attachment; filename="${type}-${date}.json"`,
    },
  });
});

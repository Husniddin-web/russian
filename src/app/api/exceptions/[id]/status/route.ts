import { handler, ok } from "@/lib/api";
import { exceptionStatusInput } from "@/lib/validation/learning";
import { setExceptionStatus } from "@/server/learning";

type Ctx = { params: Promise<{ id: string }> };

export const PATCH = handler(async (request: Request, ctx: Ctx) => {
  const { id } = await ctx.params;
  const body = exceptionStatusInput.parse(await request.json().catch(() => null));
  return ok(await setExceptionStatus(id, body.status));
});

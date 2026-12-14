import { handler, ok } from "@/lib/api";
import { grammarStatusInput } from "@/lib/validation/learning";
import { setGrammarStatus } from "@/server/learning";

type Ctx = { params: Promise<{ id: string }> };

export const PATCH = handler(async (request: Request, ctx: Ctx) => {
  const { id } = await ctx.params;
  const body = grammarStatusInput.parse(await request.json().catch(() => null));
  return ok(await setGrammarStatus(id, body.status));
});

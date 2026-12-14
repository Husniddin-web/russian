import { handler, ok } from "@/lib/api";
import { requireLearner } from "@/lib/learner";
import { wordFlagsInput } from "@/lib/validation/learning";
import { setWordFlags } from "@/server/learning";

type Ctx = { params: Promise<{ id: string }> };

export const PATCH = handler(async (request: Request, ctx: Ctx) => {
  const learner = await requireLearner();
  const { id } = await ctx.params;
  const body = wordFlagsInput.parse(await request.json().catch(() => null));
  return ok(await setWordFlags(learner.id, id, body));
});

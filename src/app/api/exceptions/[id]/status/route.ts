import { handler, ok } from "@/lib/api";
import { requireLearner } from "@/lib/learner";
import { exceptionStatusInput } from "@/lib/validation/learning";
import { setExceptionStatus } from "@/server/learning";

type Ctx = { params: Promise<{ id: string }> };

export const PATCH = handler(async (request: Request, ctx: Ctx) => {
  const learner = await requireLearner();
  const { id } = await ctx.params;
  const body = exceptionStatusInput.parse(await request.json().catch(() => null));
  return ok(await setExceptionStatus(learner.id, id, body.status));
});

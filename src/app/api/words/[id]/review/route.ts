import { handler, ok } from "@/lib/api";
import { requireLearner } from "@/lib/learner";
import { reviewInput } from "@/lib/validation/learning";
import { reviewWord } from "@/server/learning";

type Ctx = { params: Promise<{ id: string }> };

export const POST = handler(async (request: Request, ctx: Ctx) => {
  const learner = await requireLearner();
  const { id } = await ctx.params;
  const body = reviewInput.parse(await request.json().catch(() => null));
  return ok(await reviewWord(learner.id, id, body.grade));
});

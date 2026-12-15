import { handler, ok } from "@/lib/api";
import { requireLearner } from "@/lib/learner";
import { lessonCompleteInput } from "@/lib/validation/learning";
import { setLessonCompleted } from "@/server/learning";

type Ctx = { params: Promise<{ id: string }> };

export const POST = handler(async (request: Request, ctx: Ctx) => {
  const learner = await requireLearner();
  const { id } = await ctx.params;
  const body = lessonCompleteInput.parse(await request.json().catch(() => null));
  return ok(await setLessonCompleted(learner.id, id, body.completed));
});

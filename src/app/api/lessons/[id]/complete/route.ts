import { handler, ok } from "@/lib/api";
import { lessonCompleteInput } from "@/lib/validation/learning";
import { setLessonCompleted } from "@/server/learning";

type Ctx = { params: Promise<{ id: string }> };

export const POST = handler(async (request: Request, ctx: Ctx) => {
  const { id } = await ctx.params;
  const body = lessonCompleteInput.parse(await request.json().catch(() => null));
  return ok(await setLessonCompleted(id, body.completed));
});

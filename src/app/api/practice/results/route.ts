import { handler, ok } from "@/lib/api";
import { requireLearner } from "@/lib/learner";
import { gameResultInput } from "@/lib/validation/learning";
import { saveGameResult } from "@/server/learning";

export const POST = handler(async (request: Request) => {
  const learner = await requireLearner();
  return ok(await saveGameResult(learner.id, gameResultInput.parse(await request.json().catch(() => null))));
});

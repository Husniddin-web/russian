import { ApiError, handler, ok } from "@/lib/api";
import { requireLearner } from "@/lib/learner";
import { getPracticeData } from "@/server/practice";
import { PRACTICE_MODES, type PracticeMode } from "@/types/practice";

export const GET = handler(async (request: Request) => {
  await requireLearner();
  const params = new URL(request.url).searchParams;
  const mode = params.get("mode") as PracticeMode;
  if (!PRACTICE_MODES.includes(mode)) throw new ApiError(400, "Noto'g'ri mashq turi");
  const limit = Math.min(30, Math.max(4, Number(params.get("limit")) || 10));
  return ok(await getPracticeData(mode, limit));
});

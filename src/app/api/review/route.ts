import { handler, ok } from "@/lib/api";
import { requireLearner } from "@/lib/learner";
import { getReviewQueue } from "@/server/learning";

export const GET = handler(async (request: Request) => {
  const { id: userId } = await requireLearner();
  const params = new URL(request.url).searchParams;
  const limit = Math.min(100, Math.max(1, Number(params.get("limit")) || 20));
  return ok(await getReviewQueue(userId, limit, params.get("new") !== "false"));
});

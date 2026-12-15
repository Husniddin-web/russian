import { handler, ok } from "@/lib/api";
import { requireLearner } from "@/lib/learner";
import { getStatistics } from "@/server/statistics";

export const GET = handler(async () => ok(await getStatistics((await requireLearner()).id)));

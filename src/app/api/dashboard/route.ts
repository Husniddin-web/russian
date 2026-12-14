import { handler, ok } from "@/lib/api";
import { requireLearner } from "@/lib/learner";
import { getDashboardData } from "@/server/dashboard";

export const GET = handler(async () => ok(await getDashboardData((await requireLearner()).id)));

import { handler, ok } from "@/lib/api";
import { getStatistics } from "@/server/statistics";

export const GET = handler(async () => ok(await getStatistics()));

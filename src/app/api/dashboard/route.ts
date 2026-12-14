import { handler, ok } from "@/lib/api";
import { getDashboardData } from "@/server/dashboard";

export const GET = handler(async () => ok(await getDashboardData()));

import { handler, ok } from "@/lib/api";
import { requireAdmin } from "@/lib/auth";
import { getAdminStats } from "@/server/dashboard";

export const GET = handler(async () => {
  await requireAdmin();
  return ok(await getAdminStats());
});

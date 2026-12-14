import { handler, ok } from "@/lib/api";
import { clearAdminSession } from "@/lib/auth";

export const POST = handler(async () => {
  await clearAdminSession();
  return ok({ success: true });
});

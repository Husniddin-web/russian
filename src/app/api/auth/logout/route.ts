import { handler, ok } from "@/lib/api";
import { clearAdminSession } from "@/lib/auth";
import { clearLearnerSession } from "@/lib/learner";

export const POST = handler(async (request: Request) => {
  // ?who=user bo'lsa faqat o'quvchi sessiyasi yopiladi.
  if (new URL(request.url).searchParams.get("who") === "user") await clearLearnerSession();
  else await clearAdminSession();
  return ok({ success: true });
});

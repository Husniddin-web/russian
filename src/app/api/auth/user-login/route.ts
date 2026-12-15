import { handler, ok } from "@/lib/api";
import { createLearnerSession } from "@/lib/learner";
import { loginSchema } from "@/lib/validation/auth";
import { authenticate } from "@/server/users";

export const POST = handler(async (request: Request) => {
  const body = loginSchema.parse(await request.json().catch(() => ({})));
  const user = await authenticate(body.username, body.password);
  await createLearnerSession(user.id, user.version);
  return ok({ success: true });
});

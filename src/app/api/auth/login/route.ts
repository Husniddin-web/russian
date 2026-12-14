import { ApiError, handler, ok } from "@/lib/api";
import { checkAdminCredentials } from "@/lib/admin-session";
import { createAdminSession } from "@/lib/auth";
import { loginSchema } from "@/lib/validation/auth";

export const POST = handler(async (request: Request) => {
  const body = loginSchema.parse(await request.json().catch(() => ({})));
  if (!checkAdminCredentials(body.username, body.password)) {
    throw new ApiError(401, "Login yoki parol noto'g'ri");
  }
  await createAdminSession();
  return ok({ success: true });
});

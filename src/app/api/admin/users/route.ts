import { handler, ok } from "@/lib/api";
import { requireAdmin } from "@/lib/auth";
import { createUser, listUsers } from "@/server/users";

export const GET = handler(async () => {
  await requireAdmin();
  return ok(await listUsers());
});

export const POST = handler(async (request: Request) => {
  await requireAdmin();
  return ok(await createUser(await request.json().catch(() => null)), { status: 201 });
});

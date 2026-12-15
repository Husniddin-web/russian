import { handler, ok } from "@/lib/api";
import { requireAdmin } from "@/lib/auth";
import { deleteUser, updateUser } from "@/server/users";

type Ctx = { params: Promise<{ id: string }> };

export const PATCH = handler(async (request: Request, ctx: Ctx) => {
  await requireAdmin();
  const { id } = await ctx.params;
  return ok(await updateUser(id, await request.json().catch(() => null)));
});

export const DELETE = handler(async (_request: Request, ctx: Ctx) => {
  await requireAdmin();
  const { id } = await ctx.params;
  return ok(await deleteUser(id));
});

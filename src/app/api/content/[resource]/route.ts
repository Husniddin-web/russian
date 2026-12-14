import { ApiError, handler, ok } from "@/lib/api";
import { isAdmin, requireAdmin } from "@/lib/auth";
import { getLearner } from "@/lib/learner";
import { createResource, listResource } from "@/server/crud";
import { getConfig } from "@/server/registry";

type Ctx = { params: Promise<{ resource: string }> };

async function config(ctx: Ctx) {
  const c = getConfig((await ctx.params).resource);
  if (!c) throw new ApiError(404, "Bo'lim topilmadi");
  return c;
}

/** Kontentni o'quvchi (o'z holati bilan) yoki admin o'qiy oladi. */
async function reader() {
  const learner = await getLearner();
  if (learner) return learner.id;
  if (await isAdmin()) return null;
  throw new ApiError(401, "Avval tizimga kiring");
}

export const GET = handler(async (request: Request, ctx: Ctx) => {
  const userId = await reader();
  return ok(await listResource(await config(ctx), new URL(request.url).searchParams, userId));
});

export const POST = handler(async (request: Request, ctx: Ctx) => {
  await requireAdmin();
  const body = await request.json().catch(() => null);
  return ok(await createResource(await config(ctx), body), { status: 201 });
});

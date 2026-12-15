import { ApiError, handler, ok } from "@/lib/api";
import { isAdmin, requireAdmin } from "@/lib/auth";
import { getLearner } from "@/lib/learner";
import { deleteResource, getResource, updateResource } from "@/server/crud";
import { getConfig } from "@/server/registry";

type Ctx = { params: Promise<{ resource: string; id: string }> };

async function resolve(ctx: Ctx) {
  const { resource, id } = await ctx.params;
  const config = getConfig(resource);
  if (!config) throw new ApiError(404, "Bo'lim topilmadi");
  return { config, id };
}

export const GET = handler(async (request: Request, ctx: Ctx) => {
  const learner = await getLearner();
  if (!learner && !(await isAdmin())) throw new ApiError(401, "Avval tizimga kiring");
  const { config, id } = await resolve(ctx);
  const raw = new URL(request.url).searchParams.get("raw") === "1";
  return ok(await getResource(config, id, raw, learner?.id ?? null));
});

export const PUT = handler(async (request: Request, ctx: Ctx) => {
  await requireAdmin();
  const { config, id } = await resolve(ctx);
  return ok(await updateResource(config, id, await request.json().catch(() => null)));
});

export const DELETE = handler(async (_request: Request, ctx: Ctx) => {
  await requireAdmin();
  const { config, id } = await resolve(ctx);
  await deleteResource(config, id);
  return ok({ success: true });
});

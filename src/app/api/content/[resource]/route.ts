import { ApiError, handler, ok } from "@/lib/api";
import { requireAdmin } from "@/lib/auth";
import { createResource, listResource } from "@/server/crud";
import { getConfig } from "@/server/registry";

type Ctx = { params: Promise<{ resource: string }> };

async function config(ctx: Ctx) {
  const c = getConfig((await ctx.params).resource);
  if (!c) throw new ApiError(404, "Bo'lim topilmadi");
  return c;
}

export const GET = handler(async (request: Request, ctx: Ctx) => {
  return ok(await listResource(await config(ctx), new URL(request.url).searchParams));
});

export const POST = handler(async (request: Request, ctx: Ctx) => {
  await requireAdmin();
  const body = await request.json().catch(() => null);
  return ok(await createResource(await config(ctx), body), { status: 201 });
});

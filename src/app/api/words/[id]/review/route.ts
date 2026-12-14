import { handler, ok } from "@/lib/api";
import { reviewInput } from "@/lib/validation/learning";
import { reviewWord } from "@/server/learning";

type Ctx = { params: Promise<{ id: string }> };

export const POST = handler(async (request: Request, ctx: Ctx) => {
  const { id } = await ctx.params;
  const body = reviewInput.parse(await request.json().catch(() => null));
  return ok(await reviewWord(id, body.grade));
});

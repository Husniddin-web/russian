import { handler, ok } from "@/lib/api";
import { gameResultInput } from "@/lib/validation/learning";
import { saveGameResult } from "@/server/learning";

export const POST = handler(async (request: Request) => {
  return ok(await saveGameResult(gameResultInput.parse(await request.json().catch(() => null))));
});

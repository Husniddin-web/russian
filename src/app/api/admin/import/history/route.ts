import { handler, ok } from "@/lib/api";
import { requireAdmin } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { ImportHistory } from "@/models";
import { toPlain } from "@/server/crud";

export const GET = handler(async () => {
  await requireAdmin();
  await connectDB();
  const docs = await ImportHistory.find().sort({ createdAt: -1 }).limit(30).lean();
  return ok(docs.map((d) => toPlain(d as unknown as Record<string, unknown>)));
});

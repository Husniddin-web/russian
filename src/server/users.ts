import "server-only";
import { isValidObjectId } from "mongoose";
import { ApiError } from "@/lib/api";
import { connectDB } from "@/lib/db";
import { hashPassword, verifyPassword } from "@/lib/password";
import { userCreateInput, userUpdateInput } from "@/lib/validation/users";
import { Activity, User, UserProgress, WordProgress } from "@/models";

export type UserRow = {
  id: string;
  username: string;
  name: string;
  active: boolean;
  lastLoginAt: string | null;
  createdAt: string;
  learnedWords: number;
  sessions: number;
};

export async function listUsers(): Promise<UserRow[]> {
  await connectDB();
  const users = await User.find().sort({ createdAt: -1 }).lean();
  const [learned, sessions] = await Promise.all([
    WordProgress.aggregate<{ _id: unknown; n: number }>([
      { $match: { status: "learned" } },
      { $group: { _id: "$user", n: { $sum: 1 } } },
    ]),
    Activity.aggregate<{ _id: unknown; n: number }>([
      { $match: { type: "game_session" } },
      { $group: { _id: "$user", n: { $sum: 1 } } },
    ]),
  ]);
  const learnedBy = new Map(learned.map((x) => [String(x._id), x.n]));
  const sessionsBy = new Map(sessions.map((x) => [String(x._id), x.n]));
  return users.map((u) => ({
    id: String(u._id),
    username: u.username,
    name: u.name ?? "",
    active: u.active,
    lastLoginAt: u.lastLoginAt ? u.lastLoginAt.toISOString() : null,
    createdAt: (u as unknown as { createdAt: Date }).createdAt.toISOString(),
    learnedWords: learnedBy.get(String(u._id)) ?? 0,
    sessions: sessionsBy.get(String(u._id)) ?? 0,
  }));
}

export async function createUser(body: unknown) {
  await connectDB();
  const data = userCreateInput.parse(body);
  if (await User.exists({ username: data.username })) throw new ApiError(409, "Bunday login allaqachon mavjud");
  const user = await User.create({ username: data.username, name: data.name, passwordHash: await hashPassword(data.password) });
  return { id: String(user._id), username: user.username };
}

export async function updateUser(id: string, body: unknown) {
  await connectDB();
  if (!isValidObjectId(id)) throw new ApiError(404, "Foydalanuvchi topilmadi");
  const data = userUpdateInput.parse(body);
  const update: Record<string, unknown> = {};
  const inc: Record<string, number> = {};
  if (data.name !== undefined) update.name = data.name;
  if (data.active !== undefined) {
    update.active = data.active;
    if (!data.active) inc.sessionVersion = 1; // bloklanganda sessiyalar yopiladi
  }
  if (data.password) {
    update.passwordHash = await hashPassword(data.password);
    inc.sessionVersion = 1; // parol almashsa eski sessiyalar bekor bo'ladi
  }
  const res = await User.updateOne({ _id: id }, { $set: update, ...(Object.keys(inc).length ? { $inc: inc } : {}) });
  if (res.matchedCount === 0) throw new ApiError(404, "Foydalanuvchi topilmadi");
  return { success: true };
}

/** Foydalanuvchi va uning barcha o'rganish ma'lumotlarini o'chiradi. */
export async function deleteUser(id: string) {
  await connectDB();
  if (!isValidObjectId(id)) throw new ApiError(404, "Foydalanuvchi topilmadi");
  const res = await User.deleteOne({ _id: id });
  if (res.deletedCount === 0) throw new ApiError(404, "Foydalanuvchi topilmadi");
  await Promise.all([
    WordProgress.deleteMany({ user: id }),
    UserProgress.deleteMany({ user: id }),
    Activity.deleteMany({ user: id }),
  ]);
  return { success: true };
}

/** Login tekshiruvi: muvaffaqiyatli bo'lsa sessiya uchun id va versiyani qaytaradi. */
export async function authenticate(username: string, password: string) {
  await connectDB();
  const user = await User.findOne({ username: username.trim().toLowerCase() });
  // Foydalanuvchi bo'lmasa ham bir xil vaqt sarflash uchun xeshni tekshiramiz.
  const ok = await verifyPassword(password, user?.passwordHash ?? "scrypt$00$00");
  if (!user || !ok) throw new ApiError(401, "Login yoki parol noto'g'ri");
  if (!user.active) throw new ApiError(403, "Akkaunt bloklangan. Admin bilan bog'laning");
  user.lastLoginAt = new Date();
  await user.save();
  return { id: String(user._id), version: user.sessionVersion };
}

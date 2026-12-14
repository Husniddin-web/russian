import "server-only";
import { cookies } from "next/headers";
import { ApiError } from "./api";
import { connectDB } from "./db";
import { USER_COOKIE, USER_SESSION_MAX_AGE, parseUserSession, userSessionToken } from "./user-session";
import { User } from "@/models";

export type Learner = { id: string; username: string; name: string };

export async function createLearnerSession(userId: string, version: number) {
  const token = await userSessionToken(userId, version);
  if (!token) throw new ApiError(500, "ADMIN_PASSWORD .env faylida o'rnatilmagan");
  (await cookies()).set(USER_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: USER_SESSION_MAX_AGE,
  });
}

export async function clearLearnerSession() {
  (await cookies()).delete(USER_COOKIE);
}

/** Joriy o'quvchi: cookie imzosi, akkaunt faolligi va sessiya versiyasi tekshiriladi. */
export async function getLearner(): Promise<Learner | null> {
  const session = await parseUserSession((await cookies()).get(USER_COOKIE)?.value);
  if (!session) return null;
  await connectDB();
  const user = await User.findById(session.id).select("username name active sessionVersion").lean();
  if (!user || !user.active || user.sessionVersion !== session.version) return null;
  return { id: String(user._id), username: user.username, name: user.name ?? "" };
}

export async function requireLearner(): Promise<Learner> {
  const learner = await getLearner();
  if (!learner) throw new ApiError(401, "Avval tizimga kiring");
  return learner;
}

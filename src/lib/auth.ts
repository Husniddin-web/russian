import "server-only";
import { cookies } from "next/headers";
import { ApiError } from "./api";
import { SESSION_COOKIE, SESSION_MAX_AGE, adminSessionToken, isValidAdminSession } from "./admin-session";

export async function createAdminSession() {
  const token = await adminSessionToken();
  if (!token) throw new ApiError(500, "ADMIN_USERNAME va ADMIN_PASSWORD .env faylida o'rnatilmagan");
  (await cookies()).set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_MAX_AGE,
  });
}

export async function clearAdminSession() {
  (await cookies()).delete(SESSION_COOKIE);
}

export async function isAdmin() {
  return isValidAdminSession((await cookies()).get(SESSION_COOKIE)?.value);
}

/** Admin API'larida ishlatiladi: kirilmagan bo'lsa 401 qaytaradi. */
export async function requireAdmin() {
  if (!(await isAdmin())) throw new ApiError(401, "Avval tizimga kiring");
}

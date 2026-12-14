// Proxy va route handler'larda ishlaydi (faqat Web Crypto), shuning uchun "server-only" yo'q.

export const SESSION_COOKIE = "admin_session";
export const SESSION_MAX_AGE = 60 * 60 * 24 * 30; // 30 kun

/**
 * Admin .env dagi ADMIN_USERNAME / ADMIN_PASSWORD bilan kiradi.
 * Cookie'da parolning o'zi emas, undan olingan HMAC saqlanadi:
 * parol o'zgarsa, eski cookie avtomatik bekor bo'ladi.
 */
export async function adminSessionToken(): Promise<string | null> {
  const username = process.env.ADMIN_USERNAME;
  const password = process.env.ADMIN_PASSWORD;
  if (!username || !password) return null;

  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey("raw", enc.encode(password), { name: "HMAC", hash: "SHA-256" }, false, [
    "sign",
  ]);
  const signature = await crypto.subtle.sign("HMAC", key, enc.encode(`admin-session:${username}`));
  return Array.from(new Uint8Array(signature), (b) => b.toString(16).padStart(2, "0")).join("");
}

function safeEqual(a: string, b: string) {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

export async function isValidAdminSession(cookieValue: string | undefined) {
  if (!cookieValue) return false;
  const expected = await adminSessionToken();
  return expected !== null && safeEqual(cookieValue, expected);
}

export function checkAdminCredentials(username: string, password: string) {
  const expectedUser = process.env.ADMIN_USERNAME;
  const expectedPass = process.env.ADMIN_PASSWORD;
  if (!expectedUser || !expectedPass) return false;
  return safeEqual(username, expectedUser) && safeEqual(password, expectedPass);
}

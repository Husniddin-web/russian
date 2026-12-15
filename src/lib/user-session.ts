// Proxy va route handler'larda ishlaydi (faqat Web Crypto).

export const USER_COOKIE = "user_session";
export const USER_SESSION_MAX_AGE = 60 * 60 * 24 * 30; // 30 kun

/** O'quvchi sessiyasi ham admin paroli asosidagi kalit bilan imzolanadi (alohida .env kerak emas). */
async function sign(payload: string) {
  const secret = process.env.ADMIN_PASSWORD;
  if (!secret) return null;
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey(
    "raw",
    enc.encode(`user-session|${secret}`),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const sig = await crypto.subtle.sign("HMAC", key, enc.encode(payload));
  return Array.from(new Uint8Array(sig), (b) => b.toString(16).padStart(2, "0")).join("");
}

function safeEqual(a: string, b: string) {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

/** Cookie: `<userId>.<sessionVersion>.<imzo>`. Versiya oshsa (parol o'zgarsa) eski sessiyalar bekor bo'ladi. */
export async function userSessionToken(userId: string, version: number) {
  const sig = await sign(`${userId}.${version}`);
  return sig ? `${userId}.${version}.${sig}` : null;
}

export async function parseUserSession(value: string | undefined) {
  if (!value) return null;
  const [id, version, sig] = value.split(".");
  if (!id || !version || !sig || !/^[a-f0-9]{24}$/.test(id) || !/^\d+$/.test(version)) return null;
  const expected = await sign(`${id}.${version}`);
  if (!expected || !safeEqual(sig, expected)) return null;
  return { id, version: Number(version) };
}

import createMiddleware from "next-intl/middleware";
import { NextResponse, type NextRequest } from "next/server";
import { routing } from "@/i18n/routing";
import { SESSION_COOKIE, isValidAdminSession } from "@/lib/admin-session";
import { USER_COOKIE, parseUserSession } from "@/lib/user-session";

const intl = createMiddleware(routing);

const LEARNER_PAGES = ["/dashboard", "/vocabulary", "/grammar", "/exceptions", "/lessons", "/practice", "/resources", "/statistics"];

const startsWithAny = (pathname: string, prefixes: string[]) =>
  prefixes.some((p) => pathname === p || pathname.startsWith(`${p}/`));

/** "/ru/grammar/x" -> { locale: "ru", path: "/grammar/x" }. Prefikssiz manzil uchun locale = null. */
function splitLocale(pathname: string) {
  const [, first, ...rest] = pathname.split("/");
  if ((routing.locales as readonly string[]).includes(first)) return { locale: first, path: `/${rest.join("/")}` };
  return { locale: null, path: pathname };
}

async function adminGuard(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const session = await isValidAdminSession(request.cookies.get(SESSION_COOKIE)?.value);

  if (pathname === "/admin/login") {
    return session ? NextResponse.redirect(new URL("/admin", request.url)) : NextResponse.next();
  }
  if (!session) {
    if (pathname.startsWith("/api/")) {
      return NextResponse.json({ error: { message: "Avval tizimga kiring" } }, { status: 401 });
    }
    const url = new URL("/admin/login", request.url);
    url.searchParams.set("next", pathname);
    return NextResponse.redirect(url);
  }
  return NextResponse.next();
}

/**
 * Tezkor tekshiruv (faqat cookie imzosi). Asl himoya API'da (requireAdmin / requireLearner)
 * va layout'larda ham bor: bloklangan foydalanuvchi u yerda to'xtatiladi.
 * O'quvchi sahifalari /uz/... va /ru/... manzillarida; admin panel tilsiz (/admin).
 */
export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (pathname === "/admin" || pathname.startsWith("/admin/") || pathname.startsWith("/api/admin/")) {
    return adminGuard(request);
  }

  const { locale, path } = splitLocale(pathname);
  // Til prefiksi yo'q (masalan, eski /dashboard havolasi): next-intl uni /uz/... ga yo'naltiradi.
  if (locale && startsWithAny(path, LEARNER_PAGES)) {
    const learner = await parseUserSession(request.cookies.get(USER_COOKIE)?.value);
    if (!learner) {
      const url = new URL(`/${locale}/login`, request.url);
      url.searchParams.set("next", pathname);
      return NextResponse.redirect(url);
    }
  }
  return intl(request);
}

export const config = {
  // API, Next ichki fayllari va statik fayllardan tashqari hamma sahifa + admin API.
  matcher: ["/((?!api|_next|_vercel|.*\\..*).*)", "/api/admin/:path*"],
};

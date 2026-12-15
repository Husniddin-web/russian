import { NextResponse, type NextRequest } from "next/server";
import { SESSION_COOKIE, isValidAdminSession } from "@/lib/admin-session";
import { USER_COOKIE, parseUserSession } from "@/lib/user-session";

const LEARNER_PAGES = ["/dashboard", "/vocabulary", "/grammar", "/exceptions", "/lessons", "/practice", "/resources", "/statistics"];

const startsWithAny = (pathname: string, prefixes: string[]) =>
  prefixes.some((p) => pathname === p || pathname.startsWith(`${p}/`));

/**
 * Tezkor tekshiruv (faqat cookie imzosi). Asl himoya API'da (requireAdmin / requireLearner)
 * va layout'larda ham bor: bloklangan foydalanuvchi u yerda to'xtatiladi.
 */
export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // O'quvchi qismi
  if (pathname === "/login" || startsWithAny(pathname, LEARNER_PAGES)) {
    const learner = await parseUserSession(request.cookies.get(USER_COOKIE)?.value);
    if (pathname === "/login") return NextResponse.next();
    if (!learner) {
      const url = new URL("/login", request.url);
      url.searchParams.set("next", pathname);
      return NextResponse.redirect(url);
    }
    return NextResponse.next();
  }

  // Admin qismi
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

export const config = {
  matcher: [
    "/admin/:path*",
    "/api/admin/:path*",
    "/login",
    "/dashboard/:path*",
    "/vocabulary/:path*",
    "/grammar/:path*",
    "/exceptions/:path*",
    "/lessons/:path*",
    "/practice/:path*",
    "/resources/:path*",
    "/statistics/:path*",
  ],
};

import { NextResponse, type NextRequest } from "next/server";
import { SESSION_COOKIE, isValidAdminSession } from "@/lib/admin-session";

/**
 * Admin sahifalari uchun tezkor tekshiruv. Asl himoya API'da (requireAdmin)
 * va admin layout'ida ham bor.
 */
export async function proxy(request: NextRequest) {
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

export const config = {
  matcher: ["/admin/:path*", "/api/admin/:path*"],
};

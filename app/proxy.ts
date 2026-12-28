import { NextResponse, type NextRequest } from "next/server";
import { AUTH_COOKIE, safeEqual, sha256Hex } from "@/lib/auth";

// Single-user passphrase gate. Set BOTBOX_PASSPHRASE. Unset is open in dev, closed in production.
export async function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl;
  if (pathname === "/login" || pathname === "/api/login") return NextResponse.next();

  // Vercel Cron calls POST /api/sync with the CRON_SECRET bearer token.
  const cron = process.env.CRON_SECRET;
  if (pathname === "/api/sync" && cron && safeEqual(req.headers.get("authorization") ?? "", `Bearer ${cron}`)) return NextResponse.next();

  const pass = process.env.BOTBOX_PASSPHRASE;
  if (!pass) {
    if (process.env.NODE_ENV !== "production") return NextResponse.next();
    return new NextResponse("BOTBOX_PASSPHRASE is not set. The app is locked until it is.", { status: 503 });
  }
  const cookie = req.cookies.get(AUTH_COOKIE)?.value ?? "";
  if (safeEqual(cookie, await sha256Hex(pass))) return NextResponse.next();

  if (pathname.startsWith("/api/")) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  return NextResponse.redirect(new URL("/login", req.url));
}

export const config = { matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"] };

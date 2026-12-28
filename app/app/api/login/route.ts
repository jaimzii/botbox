import { NextResponse } from "next/server";
import { AUTH_COOKIE, safeEqual, sha256Hex } from "@/lib/auth";

export async function POST(req: Request) {
  const pass = process.env.BOTBOX_PASSPHRASE;
  const { passphrase } = (await req.json().catch(() => ({}))) as { passphrase?: string };
  if (!pass || !passphrase || !safeEqual(await sha256Hex(passphrase), await sha256Hex(pass))) {
    return NextResponse.json({ error: "wrong passphrase" }, { status: 401 });
  }
  const res = NextResponse.json({ ok: true });
  res.cookies.set(AUTH_COOKIE, await sha256Hex(pass), {
    httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/", maxAge: 60 * 60 * 24 * 30,
  });
  return res;
}

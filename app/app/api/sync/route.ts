import { NextResponse } from "next/server";
import { runSync } from "@/lib/sync";

// POST from the app on open; GET from Vercel Cron (cron requests are GET). Both gated by proxy.ts.
async function handle() {
  try {
    const out = await runSync();
    return NextResponse.json(out, { status: out.ok ? 200 : 502 });
  } catch (e) {
    return NextResponse.json({ ok: false, error: e instanceof Error ? e.message : "failed" }, { status: 500 });
  }
}
export const POST = handle;
export const GET = handle;

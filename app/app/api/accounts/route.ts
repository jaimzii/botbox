import { NextResponse } from "next/server";
import { listAccounts } from "@/lib/store";
import { isMock } from "@/lib/accounts";

export async function GET() {
  try {
    return NextResponse.json({ accounts: await listAccounts(), mock: isMock() });
  } catch (e) {
    return NextResponse.json({ error: e instanceof Error ? e.message : "failed" }, { status: 500 });
  }
}

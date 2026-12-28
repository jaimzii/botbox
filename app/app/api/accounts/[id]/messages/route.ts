import { NextResponse, type NextRequest } from "next/server";
import { countArchived, listMessages } from "@/lib/store";

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const sp = req.nextUrl.searchParams;
  try {
    const archived = sp.get("archived") === "true";
    const [messages, archivedCount] = await Promise.all([
      listMessages({
        accountId: id,
        folder: sp.get("folder") || undefined,
        category: sp.get("category") || undefined,
        triage: sp.get("triage") || undefined,
        archived,
        limit: Number(sp.get("limit")) || undefined,
      }),
      countArchived(id),
    ]);
    return NextResponse.json({ messages, archivedCount });
  } catch (e) {
    return NextResponse.json({ error: e instanceof Error ? e.message : "failed" }, { status: 500 });
  }
}

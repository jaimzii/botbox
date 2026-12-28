import { NextResponse } from "next/server";
import { getMessage } from "@/lib/store";

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  try {
    const found = await getMessage(id);
    if (!found) return NextResponse.json({ error: "not found" }, { status: 404 });
    return NextResponse.json(found);
  } catch (e) {
    return NextResponse.json({ error: e instanceof Error ? e.message : "failed" }, { status: 500 });
  }
}

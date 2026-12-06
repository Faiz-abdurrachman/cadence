import { NextRequest, NextResponse } from "next/server";
import { getDispatch, listDispatches } from "@/lib/orchestrator";

export const dynamic = "force-dynamic";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  if (id === "latest") {
    const all = listDispatches();
    if (all.length === 0) {
      return NextResponse.json({ error: "No dispatches generated yet" }, { status: 404 });
    }
    return NextResponse.json(all[0]);
  }
  const found = getDispatch(id);
  if (!found) {
    return NextResponse.json({ error: `Dispatch ${id} not found` }, { status: 404 });
  }
  return NextResponse.json(found);
}

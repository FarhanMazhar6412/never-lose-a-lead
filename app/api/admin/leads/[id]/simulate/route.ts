import { NextResponse } from "next/server";
import { isAdmin } from "@/lib/auth";
import { runSimulation } from "@/lib/store";
export const dynamic = "force-dynamic";
export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!(await isAdmin())) return NextResponse.json({ error: "Not signed in." }, { status: 401 });
  const { id } = await params;
  const body = await req.json().catch(() => ({}));
  try {
    const preview = await runSimulation(Number(id), body?.type);
    if (!preview) return NextResponse.json({ error: "Lead not found." }, { status: 404 });
    return NextResponse.json({ ok: true, preview });
  } catch (e) {
    return NextResponse.json({ error: e instanceof Error ? e.message : "Could not run simulation." }, { status: 422 });
  }
}

import { NextResponse } from "next/server";
import { createLead, validateLeadInput } from "@/lib/store";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  let raw: unknown;
  try { raw = await req.json(); } catch { return NextResponse.json({ error: "Invalid request." }, { status: 400 }); }
  const result = validateLeadInput(raw);
  if (!result.ok) return NextResponse.json({ errors: result.errors }, { status: 422 });
  const lead = await createLead(result.value);
  return NextResponse.json({
    ok: true,
    leadId: lead.id,
    name: lead.name,
    service: lead.service,
    autoReplyStatus: lead.autoReplyStatus,
  }, { status: 201 });
}

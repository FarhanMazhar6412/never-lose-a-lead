import { NextResponse } from "next/server";
import { isAdmin } from "@/lib/auth";
import { listLeads } from "@/lib/store";
export const dynamic = "force-dynamic";
export async function GET() {
  if (!(await isAdmin())) return NextResponse.json({ error: "Not signed in." }, { status: 401 });
  return NextResponse.json({ leads: await listLeads(), storage: process.env.DATABASE_URL ? "postgres" : "memory-local-only" });
}

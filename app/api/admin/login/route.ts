import { NextResponse } from "next/server";
import { SESSION_COOKIE, checkCredentials, createSessionToken, adminCredentials } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  const body = await req.json().catch(() => ({}));
  if (!checkCredentials(body?.email, body?.password)) {
    return NextResponse.json({ error: "Incorrect email or password. Use the demo login shown on this page." }, { status: 401 });
  }
  const res = NextResponse.json({ ok: true });
  res.cookies.set(SESSION_COOKIE, createSessionToken(adminCredentials().email), {
    httpOnly: true, sameSite: "lax", path: "/", maxAge: 60 * 60 * 12,
    secure: process.env.NODE_ENV === "production",
  });
  return res;
}

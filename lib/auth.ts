import crypto from "node:crypto";
import { cookies } from "next/headers";

export const SESSION_COOKIE = "summit_session";

export function adminCredentials() {
  return {
    email: process.env.ADMIN_EMAIL?.trim() || "demo@summitair.example",
    password: process.env.ADMIN_PASSWORD || "summit-demo",
  };
}

function secret(): string {
  return process.env.SESSION_SECRET || "summit-dev-only-secret-change-in-production";
}
function sign(payload: string): string {
  return crypto.createHmac("sha256", secret()).update(payload).digest("base64url");
}
export function createSessionToken(email: string): string {
  const payload = Buffer.from(
    JSON.stringify({ email, exp: Date.now() + 1000 * 60 * 60 * 12 }),
  ).toString("base64url");
  return `${payload}.${sign(payload)}`;
}
export function verifySessionToken(token: string | undefined): boolean {
  if (!token) return false;
  const [payload, signature] = token.split(".");
  if (!payload || !signature) return false;
  const expected = sign(payload);
  const a = Buffer.from(signature);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return false;
  try {
    const data = JSON.parse(Buffer.from(payload, "base64url").toString());
    return typeof data.exp === "number" && data.exp > Date.now();
  } catch {
    return false;
  }
}
export function checkCredentials(email: unknown, password: unknown): boolean {
  const creds = adminCredentials();
  if (typeof email !== "string" || typeof password !== "string") return false;
  const eq = (x: string, y: string) => {
    const a = Buffer.from(x);
    const b = Buffer.from(y);
    return a.length === b.length && crypto.timingSafeEqual(a, b);
  };
  return eq(email.trim().toLowerCase(), creds.email.toLowerCase()) && eq(password, creds.password);
}
export async function isAdmin(): Promise<boolean> {
  const store = await cookies();
  return verifySessionToken(store.get(SESSION_COOKIE)?.value);
}

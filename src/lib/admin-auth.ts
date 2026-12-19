import "server-only";
import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import { cookies, headers } from "next/headers";
import { getDb } from "@/lib/db";

/*
 * The review page (/admin) has one user: Hozaifa. The password lives only in Vercel as ADMIN_PASSWORD.
 * Logging in sets an httpOnly cookie holding an expiry time signed with a key derived from that password,
 * so changing the password in Vercel logs every session out.
 */

const COOKIE = "admin_session";
const SESSION_DAYS = 14;

export function adminEnabled(): boolean {
  return Boolean(process.env.ADMIN_PASSWORD);
}

function key(): Buffer {
  return createHash("sha256").update(`admin-session:${process.env.ADMIN_PASSWORD ?? ""}`).digest();
}

function sign(value: string): string {
  return createHmac("sha256", key()).update(value).digest("base64url");
}

function safeEqual(a: string, b: string): boolean {
  const ha = createHash("sha256").update(a).digest();
  const hb = createHash("sha256").update(b).digest();
  return timingSafeEqual(ha, hb);
}

export function passwordMatches(input: string): boolean {
  const real = process.env.ADMIN_PASSWORD;
  return Boolean(real) && safeEqual(input, real!);
}

export async function startSession() {
  const exp = Date.now() + SESSION_DAYS * 864e5;
  (await cookies()).set(COOKIE, `${exp}.${sign(String(exp))}`, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_DAYS * 86400,
  });
}

export async function endSession() {
  (await cookies()).delete(COOKIE);
}

export async function isAdmin(): Promise<boolean> {
  if (!adminEnabled()) return false;
  const raw = (await cookies()).get(COOKIE)?.value;
  if (!raw) return false;
  const [exp, sig] = raw.split(".");
  if (!exp || !sig || !safeEqual(sig, sign(exp))) return false;
  return Number(exp) > Date.now();
}

/** A one-way hash of the visitor's IP, used only for rate limits (never stored in clear). */
export async function visitorHash(): Promise<string> {
  const h = await headers();
  const ip = h.get("x-forwarded-for")?.split(",")[0]?.trim() || h.get("x-real-ip") || "unknown";
  return createHash("sha256").update(`ip:${ip}:${process.env.ADMIN_PASSWORD ?? "salt"}`).digest("hex").slice(0, 32);
}

/** True if this visitor is still under `max` attempts of `kind` in the last hour (and counts this one). */
export async function underLimit(kind: string, max: number): Promise<boolean> {
  const db = await getDb();
  if (!db) return true;
  const who = await visitorHash();
  const col = db.collection("ratelimits");
  const since = new Date(Date.now() - 3600_000);
  const count = await col.countDocuments({ kind, who, at: { $gte: since } });
  if (count >= max) return false;
  await col.insertOne({ kind, who, at: new Date() });
  return true;
}

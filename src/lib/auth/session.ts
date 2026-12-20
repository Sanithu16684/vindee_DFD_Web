import crypto from "crypto";
import { cookies } from "next/headers";

const ADMIN_COOKIE = "vnd_admin_session";
const CUSTOMER_COOKIE = "vnd_customer_ref";

function getSessionSecret(): string {
  return process.env.SESSION_SECRET || "vnd-studio-dev-secret-change-in-production";
}

export function getAdminPassword(): string {
  return process.env.ADMIN_PASSWORD || "veendee-admin-dev";
}

export function isUsingDefaultAdminPassword(): boolean {
  return !process.env.ADMIN_PASSWORD;
}

function signToken(payload: string): string {
  const sig = crypto
    .createHmac("sha256", getSessionSecret())
    .update(payload)
    .digest("hex");
  return `${payload}.${sig}`;
}

function verifyToken(token: string | undefined): string | null {
  if (!token) return null;
  const lastDot = token.lastIndexOf(".");
  if (lastDot <= 0) return null;
  const payload = token.slice(0, lastDot);
  const sig = token.slice(lastDot + 1);
  const expected = crypto
    .createHmac("sha256", getSessionSecret())
    .update(payload)
    .digest("hex");
  try {
    if (crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expected))) {
      return payload;
    }
  } catch {
    return null;
  }
  return null;
}

export async function isAdminAuthenticated(): Promise<boolean> {
  const store = await cookies();
  const token = store.get(ADMIN_COOKIE)?.value;
  const payload = verifyToken(token);
  if (!payload) return false;
  return payload.startsWith("admin:");
}

export async function createAdminSessionCookie(): Promise<void> {
  const store = await cookies();
  const payload = `admin:${Date.now()}`;
  const signed = signToken(payload);
  store.set(ADMIN_COOKIE, signed, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 12, // 12 hours
  });
}

export async function clearAdminSessionCookie(): Promise<void> {
  const store = await cookies();
  store.delete(ADMIN_COOKIE);
}

/**
 * Returns a signed, private customer session reference so customers can save/reopen
 * their own designs and view their own orders without exposing other customers' data.
 */
export async function getOrCreateCustomerRef(): Promise<string> {
  const store = await cookies();
  const existing = verifyToken(store.get(CUSTOMER_COOKIE)?.value);
  if (existing && existing.startsWith("cust_")) {
    return existing;
  }
  const newRef = `cust_${crypto.randomBytes(10).toString("hex")}`;
  const signed = signToken(newRef);
  store.set(CUSTOMER_COOKIE, signed, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 180, // 180 days
  });
  return newRef;
}

export async function getCustomerRefReadOnly(): Promise<string | null> {
  const store = await cookies();
  const existing = verifyToken(store.get(CUSTOMER_COOKIE)?.value);
  if (existing && existing.startsWith("cust_")) {
    return existing;
  }
  return null;
}

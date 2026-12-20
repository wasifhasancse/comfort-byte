import crypto from "node:crypto";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { isDatabaseConfigured } from "@/lib/db";
import { findUserByIdDb, toPublicUser } from "@/lib/db-repo";
import type { PublicUser } from "@/types";

export const SESSION_COOKIE_NAME = "ai_auto_session";
export const GUEST_ORDERS_COOKIE_NAME = "ai_auto_guest_orders";

function getSecret(): string {
  return process.env.BETTER_AUTH_SECRET || "ai-automotive-dev-session-secret";
}

function signPayload(payload: string): string {
  return crypto.createHmac("sha256", getSecret()).update(payload).digest("base64url");
}

function verifySignedPayload(token: string | undefined): string | null {
  if (!token) return null;
  const [payload, signature] = token.split(".");
  if (!payload || !signature) return null;
  const expected = signPayload(payload);
  const sigBuf = Buffer.from(signature);
  const expBuf = Buffer.from(expected);
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return null;
  }
  return payload;
}

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const hash = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${hash}`;
}

export function verifyPassword(password: string, stored: string): boolean {
  const [salt, keyHex] = stored.split(":");
  if (!salt || !keyHex) return false;
  const derived = crypto.scryptSync(password, salt, 64);
  const keyBuf = Buffer.from(keyHex, "hex");
  if (derived.length !== keyBuf.length) return false;
  return crypto.timingSafeEqual(derived, keyBuf);
}

export function signSessionToken(userId: string): string {
  const payload = Buffer.from(JSON.stringify({ uid: userId })).toString("base64url");
  return `${payload}.${signPayload(payload)}`;
}

export function verifySessionToken(token: string | undefined): string | null {
  const payload = verifySignedPayload(token);
  if (!payload) return null;
  try {
    const parsed = JSON.parse(Buffer.from(payload, "base64url").toString("utf8")) as {
      uid?: string;
    };
    return parsed.uid ?? null;
  } catch {
    return null;
  }
}

export function signGuestOrdersToken(orderNumbers: string[]): string {
  const unique = Array.from(
    new Set(orderNumbers.map((o) => o.trim().toUpperCase()).filter(Boolean))
  ).slice(-10);
  const payload = Buffer.from(JSON.stringify({ orders: unique })).toString("base64url");
  return `${payload}.${signPayload(payload)}`;
}

export function verifyGuestOrdersToken(token: string | undefined): string[] {
  const payload = verifySignedPayload(token);
  if (!payload) return [];
  try {
    const parsed = JSON.parse(Buffer.from(payload, "base64url").toString("utf8")) as {
      orders?: unknown;
    };
    if (!Array.isArray(parsed.orders)) return [];
    return parsed.orders
      .filter((o): o is string => typeof o === "string")
      .map((o) => o.trim().toUpperCase())
      .filter(Boolean);
  } catch {
    return [];
  }
}

export async function getGuestOrderNumbers(): Promise<string[]> {
  const store = await cookies();
  return verifyGuestOrdersToken(store.get(GUEST_ORDERS_COOKIE_NAME)?.value);
}

export async function getSessionUser(): Promise<PublicUser | null> {
  const store = await cookies();
  if (!isDatabaseConfigured()) return null;
  const token = store.get(SESSION_COOKIE_NAME)?.value;
  const userId = verifySessionToken(token);
  if (!userId) return null;
  const user = await findUserByIdDb(userId);
  return user ? toPublicUser(user) : null;
}

export async function requireAdmin(): Promise<
  | { user: PublicUser; errorResponse: null }
  | { user: null; errorResponse: NextResponse }
> {
  const user = await getSessionUser();
  if (!user) {
    return {
      user: null,
      errorResponse: NextResponse.json(
        { error: "Admin authentication required." },
        { status: 401 }
      ),
    };
  }
  if (user.role !== "admin") {
    return {
      user: null,
      errorResponse: NextResponse.json(
        { error: "Admin access required." },
        { status: 403 }
      ),
    };
  }
  return { user, errorResponse: null };
}

export const sessionCookieOptions = {
  httpOnly: true,
  sameSite: "lax" as const,
  path: "/",
  maxAge: 60 * 60 * 24 * 7,
  secure: process.env.NODE_ENV === "production",
};

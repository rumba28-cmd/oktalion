import crypto from "node:crypto";
import { cookies } from "next/headers";

const COOKIE_NAME = "oktalion_admin";
const SESSION_TTL_SEC = 60 * 60 * 24 * 7; // 7 days

type SessionPayload = {
  v: 1;
  exp: number; // unix seconds
};

function base64urlEncode(buf: Buffer) {
  return buf
    .toString("base64")
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/g, "");
}

function base64urlDecode(str: string) {
  const pad = 4 - (str.length % 4 || 4);
  const s = str.replace(/-/g, "+").replace(/_/g, "/") + "=".repeat(pad === 4 ? 0 : pad);
  return Buffer.from(s, "base64");
}

function getSecret() {
  const secret = process.env.ADMIN_COOKIE_SECRET;
  if (!secret || secret.length < 32) {
    throw new Error("Missing/weak ADMIN_COOKIE_SECRET (need 32+ chars)");
  }
  return secret;
}

function sign(data: string) {
  const secret = getSecret();
  const mac = crypto.createHmac("sha256", secret).update(data).digest();
  return base64urlEncode(mac);
}

function timingSafeEqualStr(a: string, b: string) {
  const ab = Buffer.from(a);
  const bb = Buffer.from(b);
  if (ab.length !== bb.length) return false;
  return crypto.timingSafeEqual(ab, bb);
}

export function createAdminSessionCookieValue(now = new Date()) {
  const exp = Math.floor(now.getTime() / 1000) + SESSION_TTL_SEC;
  const payload: SessionPayload = { v: 1, exp };
  const payloadB64 = base64urlEncode(Buffer.from(JSON.stringify(payload), "utf8"));
  const sig = sign(payloadB64);
  return `${payloadB64}.${sig}`;
}

export function verifyAdminSessionCookieValue(value: string | undefined) {
  if (!value) return false;
  const [payloadB64, sig] = value.split(".");
  if (!payloadB64 || !sig) return false;

  const expected = sign(payloadB64);
  if (!timingSafeEqualStr(sig, expected)) return false;

  let payload: SessionPayload;
  try {
    payload = JSON.parse(base64urlDecode(payloadB64).toString("utf8"));
  } catch {
    return false;
  }

  if (payload?.v !== 1) return false;

  const now = Math.floor(Date.now() / 1000);
  if (payload.exp <= now) return false;

  return true;
}

export async function isAdminRequest() {
  // Next.js 15: cookies() is async dynamic API
  const c = await cookies();
  const v = c.get(COOKIE_NAME)?.value;
  return verifyAdminSessionCookieValue(v);
}

export async function setAdminCookie() {
  const c = await cookies();
  const value = createAdminSessionCookieValue();
  c.set(COOKIE_NAME, value, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_TTL_SEC
  });
}

export async function clearAdminCookie() {
  const c = await cookies();
  c.set(COOKIE_NAME, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 0
  });
}

export async function assertAdmin() {
  if (!(await isAdminRequest())) {
    throw new Error("UNAUTHORIZED_ADMIN");
  }
}

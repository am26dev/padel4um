import crypto from "crypto";
import { cookies } from "next/headers";

export const ADMIN_COOKIE = "p4um_admin";
const SECRET = process.env.ADMIN_SESSION_SECRET || "";
const PASSWORD = process.env.ADMIN_PASSWORD || "";
const MAX_AGE = 60 * 60 * 12; // 12h

export function adminConfigured() {
  return Boolean(SECRET && PASSWORD);
}

/** Confirma a password do painel em tempo constante. */
export function checkPassword(input: string) {
  if (!PASSWORD) return false;
  const a = Buffer.from(input);
  const b = Buffer.from(PASSWORD);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

function sign(value: string) {
  return crypto.createHmac("sha256", SECRET).update(value).digest("hex");
}

/** Token = expiry.assinatura — sem dados sensíveis, só prova de login válido. */
export function createSession() {
  const exp = Date.now() + MAX_AGE * 1000;
  const payload = String(exp);
  return `${payload}.${sign(payload)}`;
}

export function verifySession(token: string | undefined | null): boolean {
  if (!token || !SECRET) return false;
  const dot = token.lastIndexOf(".");
  if (dot < 0) return false;
  const payload = token.slice(0, dot);
  const sig = token.slice(dot + 1);
  const expected = sign(payload);
  if (sig.length !== expected.length) return false;
  if (!crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expected))) return false;
  const exp = Number(payload);
  return Number.isFinite(exp) && exp > Date.now();
}

export const cookieOptions = {
  httpOnly: true,
  sameSite: "lax" as const,
  secure: true,
  path: "/",
  maxAge: MAX_AGE,
};

/** Lê o cookie de sessão e confirma se há um admin autenticado. */
export async function isAdmin(): Promise<boolean> {
  const store = await cookies();
  return verifySession(store.get(ADMIN_COOKIE)?.value);
}


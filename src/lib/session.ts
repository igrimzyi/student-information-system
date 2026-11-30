// Login session stored in a signed, HttpOnly cookie. No sessions table needed.
import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

export type Role = "teacher" | "student";
export type Session = { id: number; role: Role; exp: number };

const COOKIE = "session";
const MAX_AGE = 60 * 60 * 8; // 8 hours

function sign(data: string) {
  const secret = process.env.SESSION_SECRET;
  if (!secret || secret.length < 32) {
    throw new Error("Set SESSION_SECRET in .env.local (at least 32 characters)");
  }
  return createHmac("sha256", secret).update(data).digest("base64url");
}

export async function createSession(id: number, role: Role) {
  const exp = Math.floor(Date.now() / 1000) + MAX_AGE;
  const data = Buffer.from(JSON.stringify({ id, role, exp })).toString("base64url");
  (await cookies()).set(COOKIE, `${data}.${sign(data)}`, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: MAX_AGE,
  });
}

/** The logged-in user, or null if the cookie is missing, altered or expired. */
export async function getSession(): Promise<Session | null> {
  const token = (await cookies()).get(COOKIE)?.value;
  if (!token) return null;

  const [data, signature] = token.split(".");
  if (!data || !signature) return null;

  const given = Buffer.from(signature);
  const expected = Buffer.from(sign(data));
  if (given.length !== expected.length || !timingSafeEqual(given, expected)) return null;

  const session = JSON.parse(Buffer.from(data, "base64url").toString()) as Session;
  return session.exp > Date.now() / 1000 ? session : null;
}

export async function destroySession() {
  (await cookies()).delete(COOKIE);
}

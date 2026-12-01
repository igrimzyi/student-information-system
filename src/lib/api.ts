import "server-only";
import { getSession, type Role, type Session } from "./session";

export function error(message: string, status: number) {
  return Response.json({ error: message }, { status });
}

/** The request's JSON body as a plain object, or an empty object if it isn't one. */
export async function readBody(request: Request): Promise<Record<string, unknown>> {
  const body = await request.json().catch(() => null);
  return body && typeof body === "object" && !Array.isArray(body) ? body : {};
}

/** The session if it belongs to `role`, otherwise an error Response to return. */
export async function requireRole(role: Role): Promise<Session | Response> {
  const session = await getSession();
  if (!session) return error("Not logged in", 401);
  if (session.role !== role) return error(`Only ${role}s can do this`, 403);
  return session;
}

/** Parses a positive integer id from a URL segment or JSON value. */
export function parseId(value: unknown): number | null {
  const text = typeof value === "number" ? String(value) : value;
  return typeof text === "string" && /^[1-9]\d{0,9}$/.test(text) ? Number(text) : null;
}

/** True for MySQL's duplicate-key error (a UNIQUE constraint was hit). */
export function isDuplicate(err: unknown) {
  return (err as { code?: string })?.code === "ER_DUP_ENTRY";
}

/**
 * Converts UNIX_TIMESTAMP(column) to an ISO string. Selecting timestamps this way
 * keeps them correct whatever time zone the MySQL server runs in.
 */
export function isoFromUnix(seconds: number | string | null): string | null {
  return seconds === null ? null : new Date(Number(seconds) * 1000).toISOString();
}

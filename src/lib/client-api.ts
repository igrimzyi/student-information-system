"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import type { CurrentUser } from "./user";

export class ApiError extends Error {
  constructor(message: string, readonly status: number) {
    super(message);
  }
}

/**
 * Calls one of this app's JSON API routes. The session cookie is sent automatically.
 * Throws ApiError with a message that is safe to show the user.
 */
export async function api<T>(path: string, options: { method?: string; body?: unknown } = {}): Promise<T> {
  let response: Response;
  try {
    response = await fetch(path, {
      method: options.method ?? "GET",
      headers: options.body === undefined ? undefined : { "Content-Type": "application/json" },
      body: options.body === undefined ? undefined : JSON.stringify(options.body),
      cache: "no-store",
      signal: AbortSignal.timeout(15_000),
    });
  } catch {
    throw new ApiError("Could not reach the server. Check your connection and try again.", 0);
  }
  if (response.status === 204) return undefined as T;

  const data = await response.json().catch(() => null);
  if (!response.ok) {
    throw new ApiError(
      typeof data?.error === "string" ? data.error : "Something went wrong on the server. Please try again.",
      response.status,
    );
  }
  return data as T;
}

/**
 * Loads `path` (skipped when null). `reload()` fetches again and keeps showing the
 * previous data until the new data arrives. `error` is from the latest request only.
 */
export function useApiData<T>(path: string | null) {
  const [version, setVersion] = useState(0);
  const key = path && `${path}#${version}`;
  const [result, setResult] = useState<{ key: string; data: T | null; error?: ApiError } | null>(null);

  useEffect(() => {
    if (!path || !key) return;
    let active = true;
    api<T>(path).then(
      data => { if (active) setResult({ key, data }); },
      (error: ApiError) => { if (active) setResult(current => ({ key, data: current?.data ?? null, error })); },
    );
    return () => { active = false; };
  }, [path, key]);

  return {
    data: result?.data ?? null,
    error: result?.key === key ? result.error : undefined,
    reload: () => setVersion(v => v + 1),
  };
}

export function homeFor(role: CurrentUser["role"]) {
  return role === "teacher" ? "/teacher" : "/student";
}

/**
 * The logged-in user for a page that requires `role`. Sends visitors who aren't
 * logged in to /login, and users of the other role to their own home page.
 * Returns null while loading or redirecting. The API checks permissions again on
 * every request, so this is for navigation, not security.
 */
export function useCurrentUser(role: CurrentUser["role"]) {
  const router = useRouter();
  const [user, setUser] = useState<CurrentUser | null>(null);
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    api<{ user: CurrentUser }>("/api/auth/me").then(
      ({ user }) => {
        if (!active) return;
        if (user.role !== role) router.replace(homeFor(user.role));
        else setUser(user);
      },
      (err: ApiError) => {
        if (!active) return;
        if (err.status === 401) router.replace("/login");
        else setError(err.message);
      },
    );
    return () => { active = false; };
  }, [role, router, attempt]);

  return { user, error, retry: () => { setError(""); setAttempt(a => a + 1); } };
}

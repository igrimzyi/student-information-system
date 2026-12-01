"use client";

import Link from "next/link";
import LogoutButton from "./logout-button";

export function TeacherBanner({ name }: { name?: string }) {
  return <nav className="teacher-nav" aria-label="Teacher navigation">
    <Link href="/teacher" className="teacher-nav-home">Teacher workspace</Link>
    <div className="teacher-nav-right">{name && <span>{name}</span>}<LogoutButton /></div>
  </nav>;
}

export function TeacherLoading({ label = "Loading…" }: { label?: string }) {
  return <p className="card teacher-empty" role="status">{label}</p>;
}

export function TeacherLoadError({ message, onRetry }: { message: string; onRetry: () => void }) {
  return <div className="card teacher-empty" role="alert">
    <h2>Something went wrong</h2><p>{message}</p>
    <button className="btn-secondary" type="button" onClick={onRetry}>Try again</button>
  </div>;
}

export function TeacherMessage({ message, error = false }: { message: string; error?: boolean }) {
  return <div role={error ? "alert" : "status"} aria-live={error ? "assertive" : "polite"} aria-atomic="true">
    {message && <p className={error ? "teacher-error" : "teacher-feedback"}>{message}</p>}
  </div>;
}

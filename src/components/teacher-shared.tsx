"use client";

import Link from "next/link";
import { PREVIEW_TEACHER } from "@/lib/teacher-model";

export function TeacherBanner({ warning }: { warning: string }) {
  return <>
    <nav className="teacher-nav" aria-label="Teacher navigation">
      <Link href="/teacher" className="teacher-nav-home">Teacher workspace</Link>
      <div className="teacher-nav-right"><span>{PREVIEW_TEACHER.name}</span><Link className="link" href="/student">Student preview</Link><Link className="link" href="/login">Exit preview</Link></div>
    </nav>
    <p className="teacher-preview"><strong>Teacher preview</strong> · Fictional data. {warning ? "Changes are not saved to MySQL." : "Changes are saved in this browser tab, not to MySQL."}</p>
    {warning && <p className="teacher-warning" role="alert">{warning}</p>}
  </>;
}

export function TeacherLoading() {
  return <p className="card teacher-empty" role="status">Loading teacher preview…</p>;
}

export function TeacherMessage({ message, error = false }: { message: string; error?: boolean }) {
  return <div role={error ? "alert" : "status"} aria-live={error ? "assertive" : "polite"} aria-atomic="true">
    {message && <p className={error ? "teacher-error" : "teacher-feedback"}>{message}</p>}
  </div>;
}

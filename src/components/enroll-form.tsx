"use client";

import { useActionState } from "react";
import { enrollStudent } from "@/lib/actions";
import type { Course } from "@/lib/types";

export function EnrollForm({ studentId, courses }: { studentId: number; courses: Course[] }) {
  const [state, formAction, pending] = useActionState(enrollStudent.bind(null, studentId), {});
  const error = state.ok ? undefined : state.message;

  return (
    <form action={formAction} className="flex flex-wrap items-end gap-3 border-t border-slate-100 pt-4">
      <div>
        <label className="label" htmlFor="course_id">Enroll in course</label>
        <select id="course_id" name="course_id" className="input" defaultValue={state.values?.course_id ?? ""}>
          <option value="" disabled>
            Select a course…
          </option>
          {courses.map((c) => (
            <option key={c.id} value={c.id}>
              {c.code} — {c.title}
            </option>
          ))}
        </select>
      </div>
      <div>
        <label className="label" htmlFor="term">Term</label>
        <input id="term" name="term" className="input w-32" defaultValue={state.values?.term ?? "2026-FA"} />
      </div>
      <button className="btn" disabled={pending}>
        {pending ? "Enrolling…" : "Enroll"}
      </button>
      {(error || state.errors) && (
        <p className="w-full text-sm text-red-600">{error ?? Object.values(state.errors ?? {})[0]}</p>
      )}
    </form>
  );
}

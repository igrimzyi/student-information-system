"use client";

import Link from "next/link";
import { useActionState } from "react";
import { STUDENT_STATUSES, type FormState, type Student } from "@/lib/types";

type Props = {
  action: (prev: FormState, formData: FormData) => Promise<FormState>;
  student?: Student;
  submitLabel: string;
  cancelHref: string;
};

const GRADES = Array.from({ length: 13 }, (_, i) => i);

export function StudentForm({ action, student, submitLabel, cancelHref }: Props) {
  const [state, formAction, pending] = useActionState(action, {});

  // After a failed submit, show what the user typed; otherwise the saved record.
  const v = (key: keyof Student) => state.values?.[key] ?? (student?.[key] != null ? String(student[key]) : "");
  const err = (key: string) =>
    state.errors?.[key] && <p className="mt-1 text-xs text-red-600">{state.errors[key]}</p>;

  return (
    <form action={formAction} className="card max-w-2xl space-y-4">
      {state.message && (
        <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{state.message}</p>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="label" htmlFor="first_name">First name</label>
          <input id="first_name" name="first_name" className="input" defaultValue={v("first_name")} required />
          {err("first_name")}
        </div>
        <div>
          <label className="label" htmlFor="last_name">Last name</label>
          <input id="last_name" name="last_name" className="input" defaultValue={v("last_name")} required />
          {err("last_name")}
        </div>
        <div>
          <label className="label" htmlFor="student_number">Student number</label>
          <input id="student_number" name="student_number" className="input" defaultValue={v("student_number")} required />
          {err("student_number")}
        </div>
        <div>
          <label className="label" htmlFor="email">Email</label>
          <input id="email" name="email" type="email" className="input" defaultValue={v("email")} />
          {err("email")}
        </div>
        <div>
          <label className="label" htmlFor="date_of_birth">Date of birth</label>
          <input id="date_of_birth" name="date_of_birth" type="date" className="input" defaultValue={v("date_of_birth")} />
          {err("date_of_birth")}
        </div>
        <div>
          <label className="label" htmlFor="grade_level">Grade</label>
          <select id="grade_level" name="grade_level" className="input" defaultValue={v("grade_level") || "9"}>
            {GRADES.map((g) => (
              <option key={g} value={g}>
                {g === 0 ? "Kindergarten" : `Grade ${g}`}
              </option>
            ))}
          </select>
          {err("grade_level")}
        </div>
        <div>
          <label className="label" htmlFor="status">Status</label>
          <select id="status" name="status" className="input capitalize" defaultValue={v("status") || "active"}>
            {STUDENT_STATUSES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
          {err("status")}
        </div>
      </div>

      <div className="flex gap-2 pt-2">
        <button className="btn" disabled={pending}>
          {pending ? "Saving…" : submitLabel}
        </button>
        <Link href={cancelHref} className="btn-secondary">
          Cancel
        </Link>
      </div>
    </form>
  );
}

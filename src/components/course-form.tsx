"use client";

import { useActionState } from "react";
import { createCourse } from "@/lib/actions";

export function CourseForm() {
  const [state, formAction, pending] = useActionState(createCourse, {});
  const v = (key: string) => state.values?.[key] ?? "";
  const err = (key: string) =>
    state.errors?.[key] && <p className="mt-1 text-xs text-red-600">{state.errors[key]}</p>;

  return (
    // `key` resets the inputs after each successful add.
    <form key={state.ok ? state.message : "form"} action={formAction} className="card space-y-4">
      <h2 className="font-semibold">Add course</h2>
      <div className="grid gap-4 sm:grid-cols-4">
        <div>
          <label className="label" htmlFor="code">Code</label>
          <input id="code" name="code" className="input" placeholder="MATH101" defaultValue={v("code")} required />
          {err("code")}
        </div>
        <div className="sm:col-span-2">
          <label className="label" htmlFor="title">Title</label>
          <input id="title" name="title" className="input" defaultValue={v("title")} required />
          {err("title")}
        </div>
        <div>
          <label className="label" htmlFor="credits">Credits</label>
          <input id="credits" name="credits" type="number" step="0.5" min="0" className="input" defaultValue={v("credits") || "1"} />
          {err("credits")}
        </div>
        <div>
          <label className="label" htmlFor="room">Room</label>
          <input id="room" name="room" className="input" defaultValue={v("room")} />
        </div>
      </div>
      <div className="flex items-center gap-3">
        <button className="btn" disabled={pending}>
          {pending ? "Adding…" : "Add course"}
        </button>
        {state.message && (
          <p className={`text-sm ${state.ok ? "text-emerald-700" : "text-red-600"}`}>{state.message}</p>
        )}
      </div>
    </form>
  );
}

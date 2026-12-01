"use client";

import Link from "next/link";
import { useRef, useState, type FormEvent } from "react";
import { api, ApiError, useApiData, useCurrentUser } from "@/lib/client-api";
import { validateClass, type ClassInput, type TeacherCourse } from "@/lib/teacher-model";
import { TeacherBanner, TeacherLoadError, TeacherLoading, TeacherMessage } from "./teacher-shared";

type CourseList = { courses: TeacherCourse[]; unique_students: number };

function CreateClassForm({ onDone, onCancel }: { onDone: () => void; onCancel: () => void }) {
  const [errors, setErrors] = useState<Partial<Record<keyof ClassInput, string>>>({});
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  const ref = useRef<HTMLFormElement>(null);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;
    const form = new FormData(event.currentTarget);
    const values: ClassInput = { code: String(form.get("code") ?? ""), title: String(form.get("title") ?? ""),
      term: String(form.get("term") ?? ""), room: String(form.get("room") ?? "") };
    const nextErrors = validateClass(values);
    setErrors(nextErrors); setError("");
    const firstError = Object.keys(nextErrors)[0];
    if (firstError) {
      requestAnimationFrame(() => ref.current?.querySelector<HTMLInputElement>(`[name="${firstError}"]`)?.focus());
      return;
    }
    setPending(true);
    try {
      await api("/api/courses", { method: "POST", body: values });
      onDone();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not create the class.");
      setPending(false);
    }
  }

  return <section className="card teacher-create" id="create-class" aria-labelledby="create-class-title">
    <h2 id="create-class-title">Create a class</h2>
    <p className="teacher-muted">Enter the course details. Room is optional.</p>
    <form ref={ref} onSubmit={submit} noValidate onInput={() => { setErrors({}); setError(""); }}>
      <div className="teacher-form-grid">
        {([
          { key: "code", label: "Class code", placeholder: "CSE 4050", max: 20 },
          { key: "title", label: "Class title", placeholder: "Web Application Development", max: 150 },
          { key: "term", label: "Term", placeholder: "2026-FA", max: 20 },
          { key: "room", label: "Room (optional)", placeholder: "JB 359", max: 50 },
        ] as const).map(field => <div key={field.key}>
          <label className="label" htmlFor={`class-${field.key}`}>{field.label}</label>
          <input className="input" id={`class-${field.key}`} name={field.key} placeholder={field.placeholder}
            defaultValue={field.key === "term" ? "2026-FA" : undefined} maxLength={field.max} required={field.key !== "room"}
            aria-invalid={!!errors[field.key]} aria-describedby={errors[field.key] ? `class-${field.key}-error` : undefined} />
          {errors[field.key] && <p className="teacher-field-error" id={`class-${field.key}-error`}>{errors[field.key]}</p>}
        </div>)}
      </div>
      {Object.keys(errors).length > 0 && <p role="alert" className="teacher-field-error">Please check the highlighted fields.</p>}
      <TeacherMessage message={error} error />
      <div className="teacher-actions"><button type="submit" className="btn" disabled={pending} aria-busy={pending}>{pending ? "Creating…" : "Create class"}</button>
        <button type="button" className="btn-secondary" onClick={onCancel}>Cancel</button></div>
    </form>
  </section>;
}

function Dashboard({ name }: { name: string }) {
  const { data, error: loadError, reload } = useApiData<CourseList>("/api/courses");
  const [query, setQuery] = useState("");
  const [term, setTerm] = useState("");
  const [creating, setCreating] = useState(false);
  const [message, setMessage] = useState("");
  const createButton = useRef<HTMLButtonElement>(null);

  function closeForm() { setCreating(false); requestAnimationFrame(() => createButton.current?.focus()); }

  const classes = data?.courses ?? [];
  const terms = [...new Set(classes.map(c => c.term))].sort().reverse();
  const search = query.trim().toLowerCase();
  const visible = classes.filter(c => (!term || c.term === term) && `${c.code} ${c.title}`.toLowerCase().includes(search));

  return <div className="teacher-workspace">
    <TeacherBanner name={name} />
    <div className="teacher-heading">
      <div><p className="teacher-eyebrow">TEACHER DASHBOARD</p><h1>My classes</h1><p className="teacher-muted">Manage your courses, students, and grades.</p></div>
      <button ref={createButton} type="button" className="btn" aria-expanded={creating} aria-controls="create-class"
        onClick={() => { setCreating(!creating); setMessage(""); }}> {creating ? "Close form" : "+ Create class"}</button>
    </div>
    <TeacherMessage message={message} />
    {creating && <CreateClassForm onCancel={closeForm} onDone={() => {
      closeForm(); setQuery(""); setTerm(""); setMessage("Class created. Open it below to add students."); reload();
    }} />}
    {loadError ? <TeacherLoadError message={loadError.message} onRetry={reload} /> : !data ? <TeacherLoading label="Loading your classes…" /> : <>
      <div className="teacher-stats" aria-label="Teaching overview">
        <div className="card"><span>My classes</span><strong>{classes.length}</strong></div>
        <div className="card"><span>Unique students</span><strong>{data.unique_students}</strong></div>
        <div className="card"><span>Grades to enter</span><strong>{classes.reduce((sum, c) => sum + c.ungraded_count, 0)}</strong></div>
      </div>
      <section aria-labelledby="classes-heading">
        <div className="teacher-section-heading"><h2 id="classes-heading">Class list</h2><span className="teacher-muted">{visible.length} of {classes.length} classes</span></div>
        <div className="teacher-filters">
          <div><label className="label" htmlFor="class-search">Search classes</label><input className="input" id="class-search" type="search"
            placeholder="Search by code or title" value={query} onChange={e => setQuery(e.target.value)} /></div>
          <div><label className="label" htmlFor="term-filter">Term</label><select className="input" id="term-filter" value={term} onChange={e => setTerm(e.target.value)}>
            <option value="">All terms</option>{terms.map(t => <option key={t} value={t}>{t}</option>)}
          </select></div>
        </div>
        <div className="teacher-course-grid">
          {visible.map(c => <article className="card card-accent teacher-course" key={c.class_id}>
            <div className="teacher-section-heading"><span className="teacher-code">{c.code}</span><span className="teacher-badge">{c.term}</span></div>
            <h3>{c.title}</h3><p className="teacher-muted">{c.room ? `Room ${c.room}` : "Room not assigned"}</p>
            <div className="teacher-course-counts"><span><strong>{c.student_count}</strong> students</span><span><strong>{c.ungraded_count}</strong> ungraded</span></div>
            <Link className="btn-secondary teacher-open" href={`/teacher/classes/${c.class_id}`} aria-label={`Open ${c.code}: ${c.title}`}>Open class <span aria-hidden="true">→</span></Link>
          </article>)}
        </div>
        {!visible.length && <div className="card teacher-empty"><h3>{classes.length ? "No matching classes" : "No classes yet"}</h3>
          <p>{classes.length ? "Try another search or select All terms." : "Create your first class using the button above."}</p>
          {classes.length > 0 && <button className="btn-secondary" onClick={() => { setQuery(""); setTerm(""); }}>Clear filters</button>}
        </div>}
      </section>
    </>}
  </div>;
}

export default function TeacherDashboard() {
  const { user, error, retry } = useCurrentUser("teacher");
  if (error) return <div className="teacher-workspace"><TeacherBanner /><TeacherLoadError message={error} onRetry={retry} /></div>;
  if (!user) return <TeacherLoading />;
  return <Dashboard name={`${user.first_name} ${user.last_name}`.trim()} />;
}

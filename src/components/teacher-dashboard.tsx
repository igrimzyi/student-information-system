"use client";

import Link from "next/link";
import { useRef, useState, type FormEvent } from "react";
import { createClass, PREVIEW_TEACHER, validateClass, type ClassInput } from "@/lib/teacher-model";
import { resetTeacherPreview, updateTeacherPreview, useTeacherPreview } from "@/lib/teacher-preview-store";
import { TeacherBanner, TeacherLoading, TeacherMessage } from "./teacher-shared";

function CreateClassForm({ onDone, onCancel }: { onDone: () => void; onCancel: () => void }) {
  const [errors, setErrors] = useState<Partial<Record<keyof ClassInput, string>>>({});
  const [error, setError] = useState("");
  const ref = useRef<HTMLFormElement>(null);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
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
    try {
      updateTeacherPreview(data => createClass(data, values));
      onDone();
    } catch (error) { setError(error instanceof Error ? error.message : "Could not create the class."); }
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
      <div className="teacher-actions"><button type="submit" className="btn">Create class</button>
        <button type="button" className="btn-secondary" onClick={onCancel}>Cancel</button></div>
    </form>
  </section>;
}

export default function TeacherDashboard() {
  const snapshot = useTeacherPreview();
  const [query, setQuery] = useState("");
  const [term, setTerm] = useState("");
  const [creating, setCreating] = useState(false);
  const [message, setMessage] = useState("");
  const createButton = useRef<HTMLButtonElement>(null);
  if (!snapshot) return <TeacherLoading />;
  const { data, warning } = snapshot;
  const classes = data.classes.filter(c => c.teacher_id === PREVIEW_TEACHER.id);
  const terms = [...new Set(classes.map(c => c.term))].sort().reverse();
  const enrolled = data.enrollments.filter(e => classes.some(c => c.id === e.class_id));
  const search = query.trim().toLowerCase();
  const visible = classes.filter(c => (!term || c.term === term) && `${c.code} ${c.title}`.toLowerCase().includes(search));

  function closeForm() { setCreating(false); requestAnimationFrame(() => createButton.current?.focus()); }

  return <div className="teacher-workspace">
    <TeacherBanner warning={warning} />
    <div className="teacher-heading">
      <div><p className="teacher-eyebrow">TEACHER DASHBOARD</p><h1>My classes</h1><p className="teacher-muted">Manage your courses, students, and grades.</p></div>
      <button ref={createButton} type="button" className="btn" aria-expanded={creating} aria-controls="create-class"
        onClick={() => { setCreating(!creating); setMessage(""); }}> {creating ? "Close form" : "+ Create class"}</button>
    </div>
    <div className="teacher-stats" aria-label="Teaching overview">
      <div className="card"><span>My classes</span><strong>{classes.length}</strong></div>
      <div className="card"><span>Unique students</span><strong>{new Set(enrolled.map(e => e.student_id)).size}</strong></div>
      <div className="card"><span>Grades to enter</span><strong>{enrolled.filter(e => e.grade === null).length}</strong></div>
    </div>
    <TeacherMessage message={message} />
    {creating && <CreateClassForm onCancel={closeForm} onDone={() => {
      closeForm(); setQuery(""); setTerm(""); setMessage("Class created in this preview. Open it below to add students.");
    }} />}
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
        {visible.map(c => {
          const roster = enrolled.filter(e => e.class_id === c.id);
          return <article className="card card-accent teacher-course" key={c.id}>
            <div className="teacher-section-heading"><span className="teacher-code">{c.code}</span><span className="teacher-badge">{c.term}</span></div>
            <h3>{c.title}</h3><p className="teacher-muted">{c.room ? `Room ${c.room}` : "Room not assigned"}</p>
            <div className="teacher-course-counts"><span><strong>{roster.length}</strong> students</span><span><strong>{roster.filter(e => e.grade === null).length}</strong> ungraded</span></div>
            <Link className="btn-secondary teacher-open" href={`/teacher/classes/${c.id}`} aria-label={`Open ${c.code}: ${c.title}`}>Open class <span aria-hidden="true">→</span></Link>
          </article>;
        })}
      </div>
      {!visible.length && <div className="card teacher-empty"><h3>{classes.length ? "No matching classes" : "No classes yet"}</h3>
        <p>{classes.length ? "Try another search or select All terms." : "Create your first class using the button above."}</p>
        {classes.length > 0 && <button className="btn-secondary" onClick={() => { setQuery(""); setTerm(""); }}>Clear filters</button>}
      </div>}
    </section>
    <div className="teacher-demo-tools"><span>Want to start over?</span><button className="link" type="button" onClick={() => {
      if (window.confirm("Reset all teacher preview changes and restore the sample classes and grades?")) {
        resetTeacherPreview(); setQuery(""); setTerm(""); setCreating(false); setMessage("Sample data restored.");
      }
    }}>Reset demo data</button></div>
  </div>;
}

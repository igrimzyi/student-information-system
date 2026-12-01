"use client";

import Link from "next/link";
import { useRef, useState, type FormEvent } from "react";
import { api, ApiError, useApiData, useCurrentUser } from "@/lib/client-api";
import { GRADES, type ClassDetail, type RosterEntry } from "@/lib/teacher-model";
import { TeacherBanner, TeacherLoadError, TeacherLoading, TeacherMessage } from "./teacher-shared";

type SavedGrade = Pick<RosterEntry, "enrollment_id" | "grade" | "grade_updated_at">;

function GradeEditor({ entry, studentName, onSaved }: { entry: RosterEntry; studentName: string; onSaved: (saved: SavedGrade, message: string) => void }) {
  const [value, setValue] = useState<string>(entry.grade ?? "");
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  const changed = value !== (entry.grade ?? "");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;
    setError(""); setPending(true);
    try {
      const saved = await api<SavedGrade>(`/api/enrollments/${entry.enrollment_id}`, { method: "PATCH", body: { grade: value || null } });
      onSaved(saved, `${studentName}: ${saved.grade ?? "Not graded"} saved.`);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not save the grade.");
    }
    setPending(false);
  }

  return <form onSubmit={submit} className="teacher-grade-form">
    <div className="teacher-grade-controls">
      <label className="teacher-sr-only" htmlFor={`grade-${entry.enrollment_id}`}>Grade for {studentName}</label>
      <select className="input" id={`grade-${entry.enrollment_id}`} value={value} onChange={e => { setValue(e.target.value); setError(""); }}>
        <option value="">Not graded</option>{GRADES.map(g => <option key={g} value={g}>{g}</option>)}
      </select>
      <button className="btn" type="submit" disabled={!changed || pending} aria-busy={pending} aria-label={`Save grade for ${studentName}`}>{pending ? "Saving…" : "Save"}</button>
    </div>
    {changed && !pending && <span className="teacher-unsaved">Unsaved change</span>}
    {error && <p className="teacher-field-error" role="alert">{error}</p>}
  </form>;
}

function ClassView({ classId, teacherName }: { classId: number; teacherName: string }) {
  const { data: loaded, error: loadError, reload } = useApiData<ClassDetail>(classId > 0 ? `/api/courses/${classId}` : null);
  // Grades saved on this page, applied over the loaded roster until the next reload.
  const [savedGrades, setSavedGrades] = useState<Record<number, SavedGrade>>({});
  const [query, setQuery] = useState("");
  const [adding, setAdding] = useState(false);
  const [studentId, setStudentId] = useState("");
  const [addPending, setAddPending] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const addButton = useRef<HTMLButtonElement>(null);

  if (classId < 1 || loadError?.status === 404) return <div className="teacher-workspace"><TeacherBanner name={teacherName} /><div className="card teacher-empty">
    <h1>Class not found</h1><p>This class doesn&apos;t exist or isn&apos;t one of yours.</p><Link className="btn-secondary" href="/teacher">Back to my classes</Link>
  </div></div>;
  if (loadError) return <div className="teacher-workspace"><TeacherBanner name={teacherName} /><TeacherLoadError message={loadError.message} onRetry={reload} /></div>;
  if (!loaded) return <div className="teacher-workspace"><TeacherBanner name={teacherName} /><TeacherLoading label="Loading class…" /></div>;

  const { course, available_students: available } = loaded;
  const roster = loaded.roster.map(r => ({ ...r, ...savedGrades[r.enrollment_id] }));
  const search = query.trim().toLowerCase();
  const rows = roster.filter(s => `${s.first_name} ${s.last_name} ${s.student_number} ${s.email}`.toLowerCase().includes(search));

  function closeAddForm() {
    setAdding(false); setStudentId(""); setError("");
    requestAnimationFrame(() => addButton.current?.focus());
  }
  async function addStudent(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setError(""); setMessage("");
    if (addPending) return;
    if (!studentId) { setError("Select a student to add."); return; }
    setAddPending(true);
    try {
      await api("/api/enrollments", { method: "POST", body: { classId, studentId: Number(studentId) } });
      const student = available.find(s => s.id === Number(studentId));
      closeAddForm(); setQuery("");
      setMessage(student ? `${student.first_name} ${student.last_name} added to this class.` : "Student added to this class.");
      reload();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not add the student.");
    }
    setAddPending(false);
  }
  function gradeSaved(saved: SavedGrade, text: string) {
    setMessage(text);
    setSavedGrades(current => ({ ...current, [saved.enrollment_id]: saved }));
  }

  return <div className="teacher-workspace">
    <TeacherBanner name={teacherName} />
    <Link className="link teacher-back" href="/teacher">← Back to my classes</Link>
    <div className="teacher-heading">
      <div><p className="teacher-eyebrow">{course.code}</p><h1>{course.title}</h1>
        <div className="teacher-course-meta"><span className="teacher-badge">{course.term}</span><span>{course.room ? `Room ${course.room}` : "Room not assigned"}</span></div>
      </div>
    </div>
    <div className="teacher-stats" aria-label="Class overview">
      <div className="card"><span>Enrolled students</span><strong>{roster.length}</strong></div>
      <div className="card"><span>Graded</span><strong>{roster.filter(e => e.grade !== null).length}</strong></div>
      <div className="card"><span>Not graded</span><strong>{roster.filter(e => e.grade === null).length}</strong></div>
    </div>
    <TeacherMessage message={message} />
    <section className="card teacher-roster" aria-labelledby="roster-title">
      <div className="teacher-section-heading">
        <div><h2 id="roster-title">Student roster</h2><p className="teacher-muted">Choose a grade, then click Save. Save before leaving this page.</p></div>
        <button ref={addButton} className="btn" type="button" aria-expanded={adding} aria-controls="add-student"
          onClick={() => { setAdding(!adding); setStudentId(""); setError(""); setMessage(""); }}>{adding ? "Close form" : "+ Add student"}</button>
      </div>
      {adding && <form id="add-student" onSubmit={addStudent} className="teacher-add-student" noValidate>
        {available.length > 0 && <label className="label" htmlFor="student-select">Add an existing student</label>}
        <p className="teacher-muted">Only students who are not already in this class are listed.</p>
        {available.length ? <>
          <select className="input" id="student-select" value={studentId} required aria-invalid={!!error}
            aria-describedby={error ? "student-add-error" : undefined} onChange={e => { setStudentId(e.target.value); setError(""); }}>
            <option value="">Select a student</option>{available.map(s => <option key={s.id} value={s.id}>{s.first_name} {s.last_name} — {s.student_number}</option>)}
          </select>
          {error && <p className="teacher-field-error" id="student-add-error" role="alert">{error}</p>}
          <div className="teacher-actions"><button className="btn" type="submit" disabled={addPending} aria-busy={addPending}>{addPending ? "Adding…" : "Add to class"}</button>
            <button className="btn-secondary" type="button" onClick={closeAddForm}>Cancel</button></div>
        </> : <><p>Every student is already enrolled in this class.</p><button className="btn-secondary" type="button" onClick={closeAddForm}>Close</button></>}
      </form>}
      <div className="teacher-roster-search"><label className="label" htmlFor="student-search">Search students</label>
        <input className="input" type="search" id="student-search" placeholder="Name, student ID, or email" value={query} onChange={e => setQuery(e.target.value)} />
      </div>
      <div className="teacher-table-scroll" tabIndex={0} role="region" aria-label="Student roster table">
        <table className="table teacher-table">
          <caption className="teacher-sr-only">Students and grades for {course.code}</caption>
          <thead><tr><th scope="col">Student</th><th scope="col">Student ID</th><th scope="col">Grade</th><th scope="col">Last saved</th></tr></thead>
          <tbody>{rows.map(entry => <tr key={entry.enrollment_id}>
            <th scope="row"><span className="teacher-student-name">{entry.first_name} {entry.last_name}</span><span className="teacher-student-email">{entry.email}</span></th>
            <td>{entry.student_number}</td>
            <td><GradeEditor key={`${entry.enrollment_id}:${entry.grade}:${entry.grade_updated_at}`} entry={entry}
              studentName={`${entry.first_name} ${entry.last_name}`} onSaved={gradeSaved} /></td>
            <td className="teacher-last-saved">{entry.grade_updated_at
              ? new Date(entry.grade_updated_at).toLocaleString()
              : entry.grade === null ? "Not graded" : "Before change tracking"}</td>
          </tr>)}</tbody>
        </table>
      </div>
      {!rows.length && <div className="teacher-empty"><h3>{roster.length ? "No matching students" : "No students enrolled yet"}</h3>
        <p>{roster.length ? "Try another name or student ID." : "Use Add student to build your class roster."}</p>
        {!!query && <button className="btn-secondary" type="button" onClick={() => setQuery("")}>Clear search</button>}
      </div>}
      <p className="teacher-table-count">Showing {rows.length} of {roster.length} students</p>
    </section>
  </div>;
}

export default function TeacherClass({ classId }: { classId: number }) {
  const { user, error, retry } = useCurrentUser("teacher");
  if (error) return <div className="teacher-workspace"><TeacherBanner /><TeacherLoadError message={error} onRetry={retry} /></div>;
  if (!user) return <TeacherLoading />;
  return <ClassView classId={classId} teacherName={`${user.first_name} ${user.last_name}`.trim()} />;
}

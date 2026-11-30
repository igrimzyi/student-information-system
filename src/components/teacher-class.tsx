"use client";

import Link from "next/link";
import { useRef, useState, type FormEvent } from "react";
import { DEMO_STUDENTS, GRADES, enrollStudent, ownClass, saveGrade, type Enrollment } from "@/lib/teacher-model";
import { updateTeacherPreview, useTeacherPreview } from "@/lib/teacher-preview-store";
import { TeacherBanner, TeacherLoading, TeacherMessage } from "./teacher-shared";

function GradeEditor({ enrollment, studentName, onSaved }: { enrollment: Enrollment; studentName: string; onSaved: (message: string) => void }) {
  const [value, setValue] = useState<string>(enrollment.grade ?? "");
  const [error, setError] = useState("");
  const changed = value !== (enrollment.grade ?? "");
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setError("");
    try {
      updateTeacherPreview(data => saveGrade(data, enrollment.id, value, new Date().toISOString()));
      onSaved(`${studentName}: ${value || "Not graded"} saved in this preview.`);
    } catch (error) { setError(error instanceof Error ? error.message : "Could not save the grade."); }
  }
  return <form onSubmit={submit} className="teacher-grade-form">
    <div className="teacher-grade-controls">
      <label className="teacher-sr-only" htmlFor={`grade-${enrollment.id}`}>Grade for {studentName}</label>
      <select className="input" id={`grade-${enrollment.id}`} value={value} onChange={e => { setValue(e.target.value); setError(""); }}>
        <option value="">Not graded</option>{GRADES.map(g => <option key={g} value={g}>{g}</option>)}
      </select>
      <button className="btn" type="submit" disabled={!changed} aria-label={`Save grade for ${studentName}`}>Save</button>
    </div>
    {changed && <span className="teacher-unsaved">Unsaved change</span>}
    {error && <p className="teacher-field-error" role="alert">{error}</p>}
  </form>;
}

export default function TeacherClass({ classId }: { classId: number }) {
  const snapshot = useTeacherPreview();
  const [query, setQuery] = useState("");
  const [adding, setAdding] = useState(false);
  const [studentId, setStudentId] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const addButton = useRef<HTMLButtonElement>(null);
  if (!snapshot) return <TeacherLoading />;
  const { data, warning } = snapshot;
  const course = ownClass(data, classId);
  if (!course) return <div className="teacher-workspace"><TeacherBanner warning={warning} /><div className="card teacher-empty">
    <h1>Class not found</h1><p>This class is not available in the current teacher preview.</p><Link className="btn-secondary" href="/teacher">Back to my classes</Link>
  </div></div>;

  const roster = data.enrollments.filter(e => e.class_id === classId);
  const available = DEMO_STUDENTS.filter(s => !roster.some(e => e.student_id === s.id));
  const search = query.trim().toLowerCase();
  const rows = roster.map(enrollment => ({ enrollment, student: DEMO_STUDENTS.find(s => s.id === enrollment.student_id)! }))
    .filter(({ student: s }) => `${s.first_name} ${s.last_name} ${s.student_number} ${s.email}`.toLowerCase().includes(search));

  function closeAddForm() {
    setAdding(false); setStudentId(""); setError("");
    requestAnimationFrame(() => addButton.current?.focus());
  }
  function addStudent(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setError(""); setMessage("");
    if (!studentId) { setError("Select a student to add."); return; }
    try {
      updateTeacherPreview(current => enrollStudent(current, classId, Number(studentId)));
      const student = DEMO_STUDENTS.find(s => s.id === Number(studentId))!;
      closeAddForm(); setQuery(""); setMessage(`${student.first_name} ${student.last_name} added to this class in the preview.`);
    } catch (error) { setError(error instanceof Error ? error.message : "Could not add the student."); }
  }

  return <div className="teacher-workspace">
    <TeacherBanner warning={warning} />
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
          <div className="teacher-actions"><button className="btn" type="submit">Add to class</button><button className="btn-secondary" type="button" onClick={closeAddForm}>Cancel</button></div>
        </> : <><p>All sample students are already enrolled.</p><button className="btn-secondary" type="button" onClick={closeAddForm}>Close</button></>}
      </form>}
      <div className="teacher-roster-search"><label className="label" htmlFor="student-search">Search students</label>
        <input className="input" type="search" id="student-search" placeholder="Name, student ID, or email" value={query} onChange={e => setQuery(e.target.value)} />
      </div>
      <div className="teacher-table-scroll" tabIndex={0} role="region" aria-label="Student roster table">
        <table className="table teacher-table">
          <caption className="teacher-sr-only">Students and grades for {course.code}</caption>
          <thead><tr><th scope="col">Student</th><th scope="col">Student ID</th><th scope="col">Grade</th><th scope="col">Last saved</th></tr></thead>
          <tbody>{rows.map(({ enrollment, student }) => <tr key={enrollment.id}>
            <th scope="row"><span className="teacher-student-name">{student.first_name} {student.last_name}</span><span className="teacher-student-email">{student.email}</span></th>
            <td>{student.student_number}</td>
            <td><GradeEditor key={`${enrollment.id}:${enrollment.grade}:${enrollment.grade_updated_at}`} enrollment={enrollment}
              studentName={`${student.first_name} ${student.last_name}`} onSaved={setMessage} /></td>
            <td className="teacher-last-saved">{enrollment.grade_updated_at
              ? new Date(enrollment.grade_updated_at).toLocaleString()
              : enrollment.grade === null ? "Not graded" : "Sample grade"}</td>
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

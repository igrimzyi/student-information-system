"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { DEMO_STUDENTS, type TeacherData } from "@/lib/teacher-model";
import { useTeacherPreview } from "@/lib/teacher-preview-store";
import { filterStudentSchedule, getStudentSchedule } from "@/lib/student-model";

type DemoStudent = typeof DEMO_STUDENTS[number];

function StudentNavigation({ name }: { name: string }) {
  return <nav className="student-nav" aria-label="Student navigation">
    <span className="student-nav-title">Student workspace</span>
    <div className="student-nav-links"><span>{name}</span><Link className="link" href="/teacher">Teacher preview</Link><Link className="link" href="/login">Exit preview</Link></div>
  </nav>;
}

function StudentView({ student, data, warning }: { student: DemoStudent; data: TeacherData; warning: string }) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [term, setTerm] = useState("");
  const name = `${student.first_name} ${student.last_name}`;
  const courses = getStudentSchedule(data, student.id);
  const terms = [...new Set(courses.map(c => c.term))].sort().reverse();
  const visible = filterStudentSchedule(courses, query, term);
  const graded = courses.filter(c => c.grade !== null).length;

  return <div className="student-workspace">
    <StudentNavigation name={name} />
    <div className="student-preview-bar">
      <p><strong>Student preview</strong> · Fictional data. Switch sample students to explore their views.</p>
      <div className="student-preview-picker"><label className="label" htmlFor="preview-student">Preview student</label>
        <select className="input" id="preview-student" value={student.id} onChange={e => {
          const id = Number(e.target.value);
          if (DEMO_STUDENTS.some(s => s.id === id)) router.replace(`/student?student=${id}`, { scroll: false });
        }}>{DEMO_STUDENTS.map(s => <option key={s.id} value={s.id}>{s.first_name} {s.last_name} — {s.student_number}</option>)}</select>
      </div>
    </div>
    {warning && <p className="student-warning" role="alert">{warning}</p>}
    <div className="student-heading"><p className="student-eyebrow">STUDENT DASHBOARD</p><h1>My classes &amp; grades</h1>
      <p className="student-muted">Your enrolled classes and the latest grades from your teachers.</p>
    </div>
    <section className="card student-profile" aria-label="Student profile">
      <span className="student-avatar" aria-hidden="true">{student.first_name[0]}{student.last_name[0]}</span>
      <div><h2>{name}</h2><p>{student.student_number} <span aria-hidden="true">·</span> {student.email}</p></div>
      <span className="student-profile-tag">Student</span>
    </section>
    <div className="student-stats" aria-label="All enrolled classes overview">
      <div className="card"><span>Enrolled classes</span><strong>{courses.length}</strong></div>
      <div className="card"><span>Grades available</span><strong>{graded}</strong></div>
      <div className="card"><span>Awaiting grades</span><strong>{courses.length - graded}</strong></div>
    </div>
    <section aria-labelledby="student-classes-title">
      <div className="student-section-heading"><h2 id="student-classes-title">My courses</h2>
        <span className="student-muted" role="status" aria-live="polite">{visible.length} of {courses.length} classes</span>
      </div>
      <div className="student-filters">
        <div><label className="label" htmlFor="student-course-search">Search classes</label>
          <input className="input" id="student-course-search" type="search" placeholder="Class code, title, or teacher" value={query} onChange={e => setQuery(e.target.value)} /></div>
        <div><label className="label" htmlFor="student-term">Term</label><select className="input" id="student-term" value={term} onChange={e => setTerm(e.target.value)}>
          <option value="">All terms</option>{terms.map(t => <option key={t} value={t}>{t}</option>)}
        </select></div>
      </div>
      <div className="student-course-grid">
        {visible.map(course => <article className="card card-accent student-course" key={course.class_id}>
          <div className="student-course-top"><span className="student-code">{course.code}</span><span className="student-term-badge">{course.term}</span></div>
          <h3>{course.title}</h3>
          <dl className="student-course-details"><div><dt>Teacher</dt><dd>{course.teacher_name}</dd></div>
            <div><dt>Room</dt><dd>{course.room || "Not assigned"}</dd></div></dl>
          <div className="student-grade-row"><span>Your grade</span>
            <strong className={course.grade === null ? "student-grade student-grade-pending" : "student-grade"}>{course.grade ?? "Not graded"}</strong>
          </div>
          <p className="student-grade-note">{course.grade_updated_at
            ? `Last updated: ${new Date(course.grade_updated_at).toLocaleString()}`
            : course.grade === null ? "Your teacher has not entered a grade yet." : "Sample grade"}</p>
        </article>)}
      </div>
      {!visible.length && <div className="card student-empty">
        <h3>{courses.length ? "No matching classes" : "No classes yet"}</h3>
        <p>{courses.length ? "Try another search or select All terms." : "Your classes will appear here once you are enrolled."}</p>
        {courses.length > 0 && <button className="btn-secondary" type="button" onClick={() => { setQuery(""); setTerm(""); }}>Clear filters</button>}
      </div>}
    </section>
    <p className="student-footer-note">Grades are view-only. Contact your teacher if a grade looks incorrect.</p>
  </div>;
}

export default function StudentDashboard() {
  const searchParams = useSearchParams();
  const snapshot = useTeacherPreview();
  const id = searchParams.get("student") ?? "1";
  const student = /^[1-9]\d*$/.test(id) ? DEMO_STUDENTS.find(s => s.id === Number(id)) : undefined;
  if (!snapshot) return <p className="card student-empty" role="status">Loading student preview…</p>;
  if (!student) return <div className="student-workspace"><StudentNavigation name="Student preview" />
    <section className="card student-empty"><h1>Student not found</h1><p>Choose one of the sample students to continue.</p>
      <Link className="btn-secondary" href="/student">Open student preview</Link></section>
  </div>;
  // Changing the selected student also clears the previous student's search filters.
  return <StudentView key={student.id} student={student} data={snapshot.data} warning={snapshot.warning} />;
}

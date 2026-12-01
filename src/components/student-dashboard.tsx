"use client";

import { useState } from "react";
import LogoutButton from "./logout-button";
import { useApiData, useCurrentUser } from "@/lib/client-api";
import { filterStudentSchedule, type StudentCourse } from "@/lib/student-model";
import type { CurrentUser } from "@/lib/user";

function StudentNavigation({ name }: { name?: string }) {
  return <nav className="student-nav" aria-label="Student navigation">
    <span className="student-nav-title">Student workspace</span>
    <div className="student-nav-links">{name && <span>{name}</span>}<LogoutButton /></div>
  </nav>;
}

function LoadError({ message, onRetry }: { message: string; onRetry: () => void }) {
  return <section className="card student-empty" role="alert">
    <h1>Could not load your classes</h1><p>{message}</p>
    <button className="btn-secondary" type="button" onClick={onRetry}>Try again</button>
  </section>;
}

function StudentView({ student }: { student: CurrentUser }) {
  const { data, error, reload } = useApiData<{ enrollments: StudentCourse[] }>("/api/enrollments");
  const courses = data?.enrollments ?? null;
  const [query, setQuery] = useState("");
  const [term, setTerm] = useState("");

  const name = `${student.first_name} ${student.last_name}`.trim();
  const initials = `${student.first_name[0] ?? ""}${student.last_name[0] ?? ""}`;
  const list = courses ?? [];
  const terms = [...new Set(list.map(c => c.term))].sort().reverse();
  const visible = filterStudentSchedule(list, query, term);
  const graded = list.filter(c => c.grade !== null).length;

  return <div className="student-workspace">
    <StudentNavigation name={name} />
    <div className="student-heading"><p className="student-eyebrow">STUDENT DASHBOARD</p><h1>My classes &amp; grades</h1>
      <p className="student-muted">Your enrolled classes and the latest grades from your teachers.</p>
    </div>
    <section className="card student-profile" aria-label="Student profile">
      <span className="student-avatar" aria-hidden="true">{initials}</span>
      <div><h2>{name}</h2><p>{student.student_number} <span aria-hidden="true">·</span> {student.email}</p></div>
      <span className="student-profile-tag">Student</span>
    </section>
    {error ? <LoadError message={error.message} onRetry={reload} /> : !courses
      ? <p className="card student-empty" role="status">Loading your classes…</p>
      : <>
        <div className="student-stats" aria-label="All enrolled classes overview">
          <div className="card"><span>Enrolled classes</span><strong>{list.length}</strong></div>
          <div className="card"><span>Grades available</span><strong>{graded}</strong></div>
          <div className="card"><span>Awaiting grades</span><strong>{list.length - graded}</strong></div>
        </div>
        <section aria-labelledby="student-classes-title">
          <div className="student-section-heading"><h2 id="student-classes-title">My courses</h2>
            <span className="student-muted" role="status" aria-live="polite">{visible.length} of {list.length} classes</span>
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
                : course.grade === null ? "Your teacher has not entered a grade yet." : "Grade entered before change tracking"}</p>
            </article>)}
          </div>
          {!visible.length && <div className="card student-empty">
            <h3>{list.length ? "No matching classes" : "No classes yet"}</h3>
            <p>{list.length ? "Try another search or select All terms." : "Your classes will appear here once a teacher enrolls you."}</p>
            {list.length > 0 && <button className="btn-secondary" type="button" onClick={() => { setQuery(""); setTerm(""); }}>Clear filters</button>}
          </div>}
        </section>
        <p className="student-footer-note">Grades are view-only. Contact your teacher if a grade looks incorrect.</p>
      </>}
  </div>;
}

export default function StudentDashboard() {
  const { user, error, retry } = useCurrentUser("student");
  if (error) return <div className="student-workspace"><StudentNavigation /><LoadError message={error} onRetry={retry} /></div>;
  if (!user) return <p className="card student-empty" role="status">Loading…</p>;
  return <StudentView student={user} />;
}

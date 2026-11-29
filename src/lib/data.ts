import "server-only";
import { connection } from "next/server";
import { query } from "@/lib/db";
import type { Course, CourseRosterRow, Student, StudentEnrollment } from "@/lib/types";

// Every read calls `connection()` so Next.js renders these pages at request time
// (fresh data from MySQL) instead of trying to prerender them at build time.

export async function getDashboardStats() {
  await connection();
  const [counts] = await query<{ students: number; active: number; courses: number; enrollments: number }>(
    `SELECT
       (SELECT COUNT(*) FROM students) AS students,
       (SELECT COUNT(*) FROM students WHERE status = 'active') AS active,
       (SELECT COUNT(*) FROM courses) AS courses,
       (SELECT COUNT(*) FROM enrollments) AS enrollments`,
  );
  const byGrade = await query<{ grade_level: number; total: number }>(
    `SELECT grade_level, COUNT(*) AS total
     FROM students WHERE status = 'active'
     GROUP BY grade_level ORDER BY grade_level`,
  );
  return { counts, byGrade };
}

export async function getRecentStudents(limit = 5) {
  await connection();
  return query<Student>(`SELECT * FROM students ORDER BY created_at DESC, id DESC LIMIT ${Number(limit)}`);
}

export async function getStudents(search?: string) {
  await connection();
  const term = search?.trim();
  if (!term) {
    return query<Student>("SELECT * FROM students ORDER BY last_name, first_name");
  }
  const like = `%${term}%`;
  return query<Student>(
    `SELECT * FROM students
     WHERE first_name LIKE ? OR last_name LIKE ? OR student_number LIKE ? OR email LIKE ?
     ORDER BY last_name, first_name`,
    [like, like, like, like],
  );
}

export async function getStudent(id: number) {
  await connection();
  const [student] = await query<Student>("SELECT * FROM students WHERE id = ?", [id]);
  return student ?? null;
}

export async function getStudentEnrollments(studentId: number) {
  await connection();
  return query<StudentEnrollment>(
    `SELECT e.id, e.term, e.final_grade, c.id AS course_id, c.code, c.title, c.credits
     FROM enrollments e JOIN courses c ON c.id = e.course_id
     WHERE e.student_id = ?
     ORDER BY e.term DESC, c.code`,
    [studentId],
  );
}

export async function getCourses() {
  await connection();
  return query<Course>(
    `SELECT c.*, COUNT(e.id) AS enrolled_count
     FROM courses c LEFT JOIN enrollments e ON e.course_id = c.id
     GROUP BY c.id
     ORDER BY c.code`,
  );
}

export async function getCourse(id: number) {
  await connection();
  const [course] = await query<Course>("SELECT * FROM courses WHERE id = ?", [id]);
  return course ?? null;
}

export async function getCourseRoster(courseId: number) {
  await connection();
  return query<CourseRosterRow>(
    `SELECT e.id, e.term, e.final_grade, s.id AS student_id, s.student_number,
            s.first_name, s.last_name, s.grade_level
     FROM enrollments e JOIN students s ON s.id = e.student_id
     WHERE e.course_id = ?
     ORDER BY e.term DESC, s.last_name, s.first_name`,
    [courseId],
  );
}

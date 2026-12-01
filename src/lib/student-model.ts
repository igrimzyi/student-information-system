import type { Grade } from "./teacher-model";

/** One of the logged-in student's classes (GET /api/enrollments). */
export type StudentCourse = {
  class_id: number;
  code: string;
  title: string;
  term: string;
  room: string | null;
  teacher_name: string;
  grade: Grade | null;
  grade_updated_at: string | null;
};

export function filterStudentSchedule(courses: StudentCourse[], query: string, term: string) {
  const search = query.trim().toLowerCase();
  return courses.filter(c => (!term || c.term === term)
    && `${c.code} ${c.title} ${c.teacher_name}`.toLowerCase().includes(search));
}

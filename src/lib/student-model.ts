import type { Grade, TeacherData } from "./teacher-model";

// Names match the two fictional teachers in db/seed.sql.
const TEACHER_NAMES: Record<number, string> = { 1: "Taylor Rivera", 2: "Jordan Okafor" };

export type StudentCourse = {
  class_id: number;
  code: string;
  title: string;
  term: string;
  room: string;
  teacher_name: string;
  grade: Grade | null;
  grade_updated_at: string | null;
};

// A read-only projection of the SAME preview data used by the teacher pages.
// In production this should be returned by an authenticated student endpoint.
export function getStudentSchedule(data: TeacherData, studentId: number): StudentCourse[] {
  return data.enrollments.filter(e => e.student_id === studentId).flatMap(e => {
    const course = data.classes.find(c => c.id === e.class_id);
    if (!course) return [];
    return [{
      class_id: course.id, code: course.code, title: course.title, term: course.term,
      room: course.room, teacher_name: TEACHER_NAMES[course.teacher_id] ?? "Teacher not assigned",
      grade: e.grade, grade_updated_at: e.grade_updated_at,
    }];
  });
}

export function filterStudentSchedule(courses: StudentCourse[], query: string, term: string) {
  const search = query.trim().toLowerCase();
  return courses.filter(c => (!term || c.term === term)
    && `${c.code} ${c.title} ${c.teacher_name}`.toLowerCase().includes(search));
}

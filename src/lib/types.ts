export const STUDENT_STATUSES = ["active", "inactive", "graduated"] as const;
export type StudentStatus = (typeof STUDENT_STATUSES)[number];

export type Student = {
  id: number;
  student_number: string;
  first_name: string;
  last_name: string;
  email: string | null;
  date_of_birth: string | null;
  grade_level: number;
  status: StudentStatus;
  created_at: string;
  updated_at: string;
};

export type Course = {
  id: number;
  code: string;
  title: string;
  room: string | null;
  credits: number;
  enrolled_count?: number;
};

export type StudentEnrollment = {
  id: number;
  term: string;
  final_grade: string | null;
  course_id: number;
  code: string;
  title: string;
  credits: number;
};

export type CourseRosterRow = {
  id: number;
  term: string;
  final_grade: string | null;
  student_id: number;
  student_number: string;
  first_name: string;
  last_name: string;
  grade_level: number;
};

/** State returned by form Server Actions and read with `useActionState`. */
export type FormState = {
  ok?: boolean;
  message?: string;
  errors?: Record<string, string>;
  values?: Record<string, string>;
};

export function gradeLabel(level: number) {
  return level === 0 ? "K" : String(level);
}

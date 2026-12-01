// Shared by the teacher pages and the API routes. Validation runs on both sides:
// the browser for quick feedback, the server because the browser can't be trusted.
export const GRADES = ["A", "A-", "B+", "B", "B-", "C+", "C", "C-", "D+", "D", "D-", "F", "P", "NP", "I", "W"] as const;
export type Grade = typeof GRADES[number];
export type ClassInput = { code: string; title: string; term: string; room: string };

export function isGrade(value: unknown): value is Grade {
  return typeof value === "string" && (GRADES as readonly string[]).includes(value);
}

/** Class codes and terms are stored trimmed, single-spaced and upper case ("cse  4500" -> "CSE 4500"). */
export function normalizeCode(value: string) {
  return value.trim().replace(/\s+/g, " ").toUpperCase();
}

export function validateClass(input: ClassInput): Partial<Record<keyof ClassInput, string>> {
  const errors: Partial<Record<keyof ClassInput, string>> = {};
  for (const [key, limit, label] of [
    ["code", 20, "Class code"], ["title", 150, "Class title"], ["term", 20, "Term"], ["room", 50, "Room"],
  ] as const) {
    if (key !== "room" && !input[key].trim()) errors[key] = `${label} is required.`;
    else if (input[key].trim().length > limit) errors[key] = `Use ${limit} characters or fewer.`;
  }
  return errors;
}

// ---- API response shapes ----------------------------------------------------

/** A class in the teacher's list (GET /api/courses). */
export type TeacherCourse = {
  class_id: number;
  code: string;
  title: string;
  term: string;
  room: string | null;
  student_count: number;
  ungraded_count: number;
};

/** One row of a class roster (GET /api/courses/:id). */
export type RosterEntry = {
  enrollment_id: number;
  student_id: number;
  student_number: string;
  first_name: string;
  last_name: string;
  email: string;
  grade: Grade | null;
  grade_updated_at: string | null;
};

export type RosterStudent = { id: number; student_number: string; first_name: string; last_name: string };

export type ClassDetail = {
  course: Omit<TeacherCourse, "student_count" | "ungraded_count">;
  roster: RosterEntry[];
  /** Students not yet in this class, for the Add student picker. */
  available_students: RosterStudent[];
};

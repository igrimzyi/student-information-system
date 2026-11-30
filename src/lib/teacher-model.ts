// Fictional preview data, based on db/seed.sql. This is not authentication.
export const PREVIEW_TEACHER = { id: 1, name: "Taylor Rivera", email: "t.rivera@example.edu" };
export const GRADES = ["A", "A-", "B+", "B", "B-", "C+", "C", "C-", "D+", "D", "D-", "F", "P", "NP", "I", "W"] as const;
export type Grade = typeof GRADES[number];
export type ClassRecord = { id: number; teacher_id: number; code: string; title: string; term: string; room: string };
export type Enrollment = { id: number; class_id: number; student_id: number; grade: Grade | null; grade_updated_at: string | null };
export type TeacherData = { version: 1; classes: ClassRecord[]; enrollments: Enrollment[] };
export type ClassInput = Pick<ClassRecord, "code" | "title" | "term" | "room">;

export const DEMO_STUDENTS = [
  { id: 1, student_number: "S1001", first_name: "Ava", last_name: "Sample", email: "ava.sample@example.edu" },
  { id: 2, student_number: "S1002", first_name: "Ben", last_name: "Example", email: "ben.example@example.edu" },
  { id: 3, student_number: "S1003", first_name: "Cara", last_name: "Demo", email: "cara.demo@example.edu" },
  { id: 4, student_number: "S1004", first_name: "Dev", last_name: "Testson", email: "dev.testson@example.edu" },
  { id: 5, student_number: "S1005", first_name: "Elle", last_name: "Mock", email: "elle.mock@example.edu" },
  { id: 6, student_number: "S1006", first_name: "Finn", last_name: "Placeholder", email: "finn.p@example.edu" },
  { id: 7, student_number: "S1007", first_name: "Gia", last_name: "Fixture", email: "gia.fixture@example.edu" },
  { id: 8, student_number: "S1008", first_name: "Hugo", last_name: "Stub", email: "hugo.stub@example.edu" },
];

export function initialTeacherData(): TeacherData {
  const rows: [number, number, Grade | null][] = [
    [1, 1, "A"], [1, 2, "B+"], [1, 3, null], [2, 1, "B"], [2, 4, "A-"],
    [3, 1, null], [3, 2, "A"], [3, 3, "C+"], [4, 1, "B-"], [4, 4, null],
    [5, 2, null], [5, 3, "B"], [6, 1, "A-"], [6, 4, "B+"], [7, 3, null],
    [8, 2, "C"], [8, 4, "A"],
  ];
  return {
    version: 1,
    classes: [
      { id: 1, teacher_id: 1, code: "CSE 4500", title: "Web Application Development", term: "2026-FA", room: "JB 359" },
      { id: 2, teacher_id: 1, code: "CSE 3300", title: "Database Systems", term: "2026-FA", room: "JB 102" },
      { id: 3, teacher_id: 2, code: "MATH 2620", title: "Discrete Mathematics", term: "2026-FA", room: "JB 264" },
      { id: 4, teacher_id: 2, code: "ENG 1050", title: "First-Year Composition", term: "2026-FA", room: "UH 041" },
    ],
    enrollments: rows.map(([student_id, class_id, grade], i) => ({
      id: i + 1, student_id, class_id, grade, grade_updated_at: null,
    })),
  };
}

function normalized(value: string) { return value.trim().replace(/\s+/g, " ").toUpperCase(); }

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

export function createClass(data: TeacherData, input: ClassInput): TeacherData {
  const errors = validateClass(input);
  if (Object.keys(errors).length) throw new Error(Object.values(errors)[0]);
  const code = normalized(input.code), term = normalized(input.term);
  // The database enforces code + term uniqueness across ALL teachers.
  if (data.classes.some(c => normalized(c.code) === code && normalized(c.term) === term)) {
    throw new Error("This class code already exists for this term. Use a different code or term.");
  }
  const created: ClassRecord = {
    id: Math.max(0, ...data.classes.map(c => c.id)) + 1,
    teacher_id: PREVIEW_TEACHER.id, code, term, title: input.title.trim(), room: input.room.trim(),
  };
  return { ...data, classes: [...data.classes, created] };
}

export function ownClass(data: TeacherData, classId: number) {
  return data.classes.find(c => c.id === classId && c.teacher_id === PREVIEW_TEACHER.id);
}

export function enrollStudent(data: TeacherData, classId: number, studentId: number): TeacherData {
  if (!ownClass(data, classId)) throw new Error("Class not found in this teacher preview.");
  if (!DEMO_STUDENTS.some(s => s.id === studentId)) throw new Error("Choose an existing student.");
  if (data.enrollments.some(e => e.class_id === classId && e.student_id === studentId)) {
    throw new Error("This student is already enrolled in the class.");
  }
  return { ...data, enrollments: [...data.enrollments, {
    id: Math.max(0, ...data.enrollments.map(e => e.id)) + 1,
    class_id: classId, student_id: studentId, grade: null, grade_updated_at: null,
  }] };
}

export function saveGrade(data: TeacherData, enrollmentId: number, value: string, updatedAt: string): TeacherData {
  const enrollment = data.enrollments.find(e => e.id === enrollmentId);
  if (!enrollment || !ownClass(data, enrollment.class_id)) throw new Error("Enrollment not found in this teacher preview.");
  if (value !== "" && !(GRADES as readonly string[]).includes(value)) throw new Error("Choose a valid letter grade.");
  return { ...data, enrollments: data.enrollments.map(e => e.id === enrollmentId
    ? { ...e, grade: value === "" ? null : value as Grade, grade_updated_at: updatedAt } : e) };
}

// Reject broken or stale saved preview data rather than crashing the page.
export function restoreTeacherData(raw: string): TeacherData {
  const data: TeacherData = JSON.parse(raw);
  if (!data || data.version !== 1 || !Array.isArray(data.classes) || !Array.isArray(data.enrollments)) {
    throw new Error("Invalid preview data.");
  }
  const ids = new Set<number>(), codes = new Set<string>(), enrollmentIds = new Set<number>(), pairs = new Set<string>();
  for (const c of data.classes) {
    if (!c || !Number.isSafeInteger(c.id) || c.id <= 0 || ids.has(c.id) || ![1, 2].includes(c.teacher_id)
      || ![c.code, c.title, c.term, c.room].every(v => typeof v === "string") || Object.keys(validateClass(c)).length) {
      throw new Error("Invalid saved class.");
    }
    const key = `${normalized(c.code)}|${normalized(c.term)}`;
    if (codes.has(key)) throw new Error("Duplicate saved class.");
    ids.add(c.id); codes.add(key);
  }
  for (const e of data.enrollments) {
    if (!e || !Number.isSafeInteger(e.id) || e.id <= 0 || enrollmentIds.has(e.id) || !ids.has(e.class_id)
      || !DEMO_STUDENTS.some(s => s.id === e.student_id)
      || (e.grade !== null && !(GRADES as readonly string[]).includes(e.grade))
      || (e.grade_updated_at !== null && (typeof e.grade_updated_at !== "string" || !Number.isFinite(Date.parse(e.grade_updated_at))))) {
      throw new Error("Invalid saved enrollment.");
    }
    const key = `${e.class_id}:${e.student_id}`;
    if (pairs.has(key)) throw new Error("Duplicate saved enrollment.");
    pairs.add(key); enrollmentIds.add(e.id);
  }
  return data;
}

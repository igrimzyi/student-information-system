"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { execute } from "@/lib/db";
import { STUDENT_STATUSES, type FormState } from "@/lib/types";

function str(formData: FormData, key: string) {
  const value = formData.get(key);
  return typeof value === "string" ? value.trim() : "";
}

function isDuplicate(err: unknown) {
  return typeof err === "object" && err !== null && "code" in err && err.code === "ER_DUP_ENTRY";
}

// ---------- Students ----------

function parseStudent(formData: FormData) {
  const values = {
    student_number: str(formData, "student_number"),
    first_name: str(formData, "first_name"),
    last_name: str(formData, "last_name"),
    email: str(formData, "email"),
    date_of_birth: str(formData, "date_of_birth"),
    grade_level: str(formData, "grade_level"),
    status: str(formData, "status") || "active",
  };
  const errors: Record<string, string> = {};

  if (!values.student_number) errors.student_number = "Student number is required.";
  if (!values.first_name) errors.first_name = "First name is required.";
  if (!values.last_name) errors.last_name = "Last name is required.";
  if (values.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email)) errors.email = "Enter a valid email.";
  if (values.date_of_birth && !/^\d{4}-\d{2}-\d{2}$/.test(values.date_of_birth)) errors.date_of_birth = "Use YYYY-MM-DD.";
  const grade = Number(values.grade_level);
  if (values.grade_level === "" || !Number.isInteger(grade) || grade < 0 || grade > 12) {
    errors.grade_level = "Grade must be K (0) through 12.";
  }
  if (!(STUDENT_STATUSES as readonly string[]).includes(values.status)) errors.status = "Invalid status.";

  const params = [
    values.student_number,
    values.first_name,
    values.last_name,
    values.email || null,
    values.date_of_birth || null,
    grade,
    values.status,
  ];
  return { values, errors, params };
}

export async function createStudent(_prev: FormState, formData: FormData): Promise<FormState> {
  const { values, errors, params } = parseStudent(formData);
  if (Object.keys(errors).length) return { errors, values };

  let id: number;
  try {
    const result = await execute(
      `INSERT INTO students (student_number, first_name, last_name, email, date_of_birth, grade_level, status)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      params,
    );
    id = result.insertId;
  } catch (err) {
    if (isDuplicate(err)) return { message: "That student number or email is already in use.", values };
    throw err;
  }

  revalidatePath("/", "layout");
  redirect(`/students/${id}`);
}

export async function updateStudent(id: number, _prev: FormState, formData: FormData): Promise<FormState> {
  const { values, errors, params } = parseStudent(formData);
  if (Object.keys(errors).length) return { errors, values };

  try {
    await execute(
      `UPDATE students
       SET student_number = ?, first_name = ?, last_name = ?, email = ?, date_of_birth = ?, grade_level = ?, status = ?
       WHERE id = ?`,
      [...params, id],
    );
  } catch (err) {
    if (isDuplicate(err)) return { message: "That student number or email is already in use.", values };
    throw err;
  }

  revalidatePath("/", "layout");
  redirect(`/students/${id}`);
}

export async function deleteStudent(id: number) {
  await execute("DELETE FROM students WHERE id = ?", [id]);
  revalidatePath("/", "layout");
  redirect("/students");
}

// ---------- Courses ----------

export async function createCourse(_prev: FormState, formData: FormData): Promise<FormState> {
  const values = {
    code: str(formData, "code").toUpperCase(),
    title: str(formData, "title"),
    room: str(formData, "room"),
    credits: str(formData, "credits") || "1",
  };
  const errors: Record<string, string> = {};
  if (!values.code) errors.code = "Code is required.";
  if (!values.title) errors.title = "Title is required.";
  const credits = Number(values.credits);
  if (!Number.isFinite(credits) || credits < 0 || credits > 10) errors.credits = "Credits must be 0–10.";
  if (Object.keys(errors).length) return { errors, values };

  try {
    await execute("INSERT INTO courses (code, title, room, credits) VALUES (?, ?, ?, ?)", [
      values.code,
      values.title,
      values.room || null,
      credits,
    ]);
  } catch (err) {
    if (isDuplicate(err)) return { message: `Course ${values.code} already exists.`, values };
    throw err;
  }

  revalidatePath("/", "layout");
  return { ok: true, message: `Added ${values.code}.` };
}

export async function deleteCourse(id: number) {
  await execute("DELETE FROM courses WHERE id = ?", [id]);
  revalidatePath("/", "layout");
  redirect("/courses");
}

// ---------- Enrollments ----------

export async function enrollStudent(studentId: number, _prev: FormState, formData: FormData): Promise<FormState> {
  const courseId = Number(str(formData, "course_id"));
  const term = str(formData, "term");
  const values = { course_id: String(courseId || ""), term };
  if (!courseId) return { errors: { course_id: "Pick a course." }, values };
  if (!term) return { errors: { term: "Term is required." }, values };

  try {
    await execute("INSERT INTO enrollments (student_id, course_id, term) VALUES (?, ?, ?)", [studentId, courseId, term]);
  } catch (err) {
    if (isDuplicate(err)) return { message: "Already enrolled in that course for this term.", values };
    throw err;
  }

  revalidatePath("/", "layout");
  return { ok: true, message: "Enrolled." };
}

export async function updateFinalGrade(enrollmentId: number, formData: FormData) {
  const grade = str(formData, "final_grade").toUpperCase().slice(0, 2);
  await execute("UPDATE enrollments SET final_grade = ? WHERE id = ?", [grade || null, enrollmentId]);
  revalidatePath("/", "layout");
}

export async function dropEnrollment(enrollmentId: number) {
  await execute("DELETE FROM enrollments WHERE id = ?", [enrollmentId]);
  revalidatePath("/", "layout");
}

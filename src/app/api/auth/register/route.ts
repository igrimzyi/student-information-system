import { error, isDuplicate, readBody } from "@/lib/api";
import { execute, query } from "@/lib/db";
import { hashPassword } from "@/lib/password";

type Existing = { id: number; student_number?: string; password_hash: string | null };

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Fixed queries per role, so user input never becomes part of the SQL.
const FIND = {
  teacher: "SELECT id, password_hash FROM teachers WHERE email = ?",
  student: "SELECT id, student_number, password_hash FROM students WHERE email = ?",
};

function text(value: unknown) {
  return typeof value === "string" ? value.trim() : "";
}

// POST /api/auth/register
//   { role, email, password, first_name, last_name, student_number (students) }
//
// Creates a new account. One exception: a student record that exists without a
// password (sample data) can be claimed by entering the student ID on file.
// An email alone is never enough to claim an existing account.
export async function POST(request: Request) {
  const body = await readBody(request);
  const role = body.role;
  const email = text(body.email);
  const password = typeof body.password === "string" ? body.password : ""; // spaces may be intentional
  const firstName = text(body.first_name);
  const lastName = text(body.last_name);
  const studentNumber = text(body.student_number);

  if (role !== "teacher" && role !== "student") return error("Choose Student or Teacher.", 400);
  if (!EMAIL.test(email) || email.length > 255) return error("Enter a valid email address.", 400);
  if (password.length < 8 || password.length > 128) return error("Use a password of 8 to 128 characters.", 400);
  if (!firstName || firstName.length > 100 || !lastName || lastName.length > 100) {
    return error("Enter your first and last name (100 characters or fewer each).", 400);
  }
  if (role === "student" && (!studentNumber || studentNumber.length > 20)) {
    return error("Enter your student ID (20 characters or fewer).", 400);
  }

  const passwordHash = await hashPassword(password);
  const [existing] = await query<Existing>(FIND[role], [email]);

  try {
    if (!existing) {
      if (role === "teacher") {
        await execute(
          "INSERT INTO teachers (first_name, last_name, email, password_hash) VALUES (?, ?, ?, ?)",
          [firstName, lastName, email, passwordHash],
        );
      } else {
        await execute(
          "INSERT INTO students (student_number, first_name, last_name, email, password_hash) VALUES (?, ?, ?, ?, ?)",
          [studentNumber, firstName, lastName, email, passwordHash],
        );
      }
      return Response.json({ message: "Account created" }, { status: 201 });
    }

    // Teachers always have a password, so only a student can be waiting for one.
    if (existing.password_hash !== null || role !== "student") {
      return error("An account with this email already exists. Log in instead.", 409);
    }
    if (studentNumber !== existing.student_number) {
      return error("This account already exists. Enter the student ID on file to set your password.", 403);
    }

    await execute(
      "UPDATE students SET first_name = ?, last_name = ?, password_hash = ? WHERE id = ?",
      [firstName, lastName, passwordHash, existing.id],
    );
    return Response.json({ message: "Account set up" }, { status: 200 });
  } catch (err) {
    if (isDuplicate(err)) return error("That email or student ID is already registered.", 409);
    throw err;
  }
}

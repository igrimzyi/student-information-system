import { error } from "@/lib/api";
import { query } from "@/lib/db";
import { verifyPassword } from "@/lib/password";
import { createSession } from "@/lib/session";

type Account = {
  id: number;
  first_name: string;
  last_name: string;
  password_hash: string | null;
};

// Fixed queries per role, so user input never becomes part of the SQL.
const FIND_ACCOUNT = {
  teacher: "SELECT id, first_name, last_name, password_hash FROM teachers WHERE email = ?",
  student: "SELECT id, first_name, last_name, password_hash FROM students WHERE email = ?",
};

// POST /api/auth/login  { email, password, role: "teacher" | "student" }
export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const { email, password, role } = (body ?? {}) as Record<string, unknown>;

  if (
    typeof email !== "string" || !email ||
    typeof password !== "string" || !password ||
    (role !== "teacher" && role !== "student")
  ) {
    return error("email, password and role ('teacher' or 'student') are required", 400);
  }

  const [account] = await query<Account>(FIND_ACCOUNT[role], [email.trim()]);

  const valid = await verifyPassword(password, account?.password_hash);
  if (!account || !valid) return error("Invalid email or password", 401);

  await createSession(account.id, role);
  return Response.json({
    id: account.id,
    role,
    first_name: account.first_name,
    last_name: account.last_name,
  });
}

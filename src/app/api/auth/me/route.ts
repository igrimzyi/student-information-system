import { error } from "@/lib/api";
import { query } from "@/lib/db";
import { getSession } from "@/lib/session";
import type { CurrentUser } from "@/lib/user";

// GET /api/auth/me -> { user } for the logged-in account, or 401.
export async function GET() {
  const session = await getSession();
  if (!session) return error("Not logged in", 401);

  const sql =
    session.role === "teacher"
      ? "SELECT id, first_name, last_name, email FROM teachers WHERE id = ?"
      : "SELECT id, first_name, last_name, email, student_number FROM students WHERE id = ?";
  const [row] = await query<Omit<CurrentUser, "role">>(sql, [session.id]);
  // The account was deleted after the cookie was issued.
  if (!row) return error("Not logged in", 401);

  return Response.json({ user: { ...row, role: session.role } satisfies CurrentUser });
}

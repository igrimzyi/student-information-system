import { error } from "@/lib/api";
import { query } from "@/lib/db";
import { getSession } from "@/lib/session";

// GET /api/courses
// Teachers get the courses they teach; students get the courses they're enrolled in.
export async function GET() {
  const session = await getSession();
  if (!session) return error("Not logged in", 401);

  const sql =
    session.role === "teacher"
      ? `SELECT id AS class_id, code, title, term, room
           FROM classes WHERE teacher_id = ? ORDER BY term DESC, code`
      : `SELECT class_id, code, title, term, room, teacher_name
           FROM student_schedule WHERE student_id = ? ORDER BY term DESC, code`;

  return Response.json({ courses: await query(sql, [session.id]) });
}

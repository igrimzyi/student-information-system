import { error } from "@/lib/api";
import { query } from "@/lib/db";
import { getSession } from "@/lib/session";

// Student: GET /api/enrollments             -> their own classes and grades
// Teacher: GET /api/enrollments?classId=1   -> roster of a class they teach
export async function GET(request: Request) {
  const session = await getSession();
  if (!session) return error("Not logged in", 401);

  if (session.role === "student") {
    // The id comes from the signed cookie, never from the URL.
    const enrollments = await query(
      "SELECT * FROM student_schedule WHERE student_id = ? ORDER BY term DESC, code",
      [session.id],
    );
    return Response.json({ enrollments });
  }

  const classId = new URL(request.url).searchParams.get("classId") ?? "";
  if (!/^[1-9]\d{0,9}$/.test(classId)) {
    return error("classId query parameter is required", 400);
  }

  // A teacher may only view classes they own. Others get 404.
  const owned = await query("SELECT id FROM classes WHERE id = ? AND teacher_id = ?", [
    Number(classId),
    session.id,
  ]);
  if (owned.length === 0) return error("Course not found", 404);

  const enrollments = await query(
    `SELECT * FROM class_roster WHERE teacher_id = ? AND class_id = ?
      ORDER BY last_name, first_name`,
    [session.id, Number(classId)],
  );
  return Response.json({ enrollments });
}

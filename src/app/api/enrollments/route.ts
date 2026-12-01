import { error, isDuplicate, isoFromUnix, parseId, readBody, requireRole } from "@/lib/api";
import { execute, query } from "@/lib/db";
import { getSession } from "@/lib/session";

// Student: GET /api/enrollments             -> their own classes and grades
// Teacher: GET /api/enrollments?classId=1   -> roster of a class they teach
export async function GET(request: Request) {
  const session = await getSession();
  if (!session) return error("Not logged in", 401);

  if (session.role === "student") {
    // The id comes from the signed cookie, never from the URL.
    const enrollments = await query<{ grade_updated_at: number | null }>(
      `SELECT class_id, code, title, term, room, teacher_name, grade,
              UNIX_TIMESTAMP(grade_updated_at) AS grade_updated_at
         FROM student_schedule WHERE student_id = ? ORDER BY term DESC, code`,
      [session.id],
    );
    return Response.json({
      enrollments: enrollments.map(e => ({ ...e, grade_updated_at: isoFromUnix(e.grade_updated_at) })),
    });
  }

  const classId = parseId(new URL(request.url).searchParams.get("classId"));
  if (!classId) return error("classId query parameter is required", 400);

  // A teacher may only view classes they own. Others get 404.
  const owned = await query("SELECT id FROM classes WHERE id = ? AND teacher_id = ?", [classId, session.id]);
  if (owned.length === 0) return error("Course not found", 404);

  const enrollments = await query(
    `SELECT * FROM class_roster WHERE teacher_id = ? AND class_id = ?
      ORDER BY last_name, first_name`,
    [session.id, classId],
  );
  return Response.json({ enrollments });
}

// POST /api/enrollments  { classId, studentId }  (teachers only) -> adds a student to a class they own
export async function POST(request: Request) {
  const session = await requireRole("teacher");
  if (session instanceof Response) return session;

  const body = await readBody(request);
  const classId = parseId(body.classId);
  const studentId = parseId(body.studentId);
  if (!classId || !studentId) return error("classId and studentId are required", 400);

  const owned = await query("SELECT id FROM classes WHERE id = ? AND teacher_id = ?", [classId, session.id]);
  if (owned.length === 0) return error("Course not found", 404);
  const student = await query("SELECT id FROM students WHERE id = ?", [studentId]);
  if (student.length === 0) return error("Choose an existing student.", 400);

  try {
    const result = await execute("INSERT INTO enrollments (class_id, student_id) VALUES (?, ?)", [classId, studentId]);
    return Response.json({ enrollment_id: result.insertId }, { status: 201 });
  } catch (err) {
    if (isDuplicate(err)) return error("This student is already enrolled in the class.", 409);
    throw err;
  }
}

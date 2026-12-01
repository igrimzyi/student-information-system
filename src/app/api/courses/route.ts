import { error, isDuplicate, readBody, requireRole } from "@/lib/api";
import { execute, query } from "@/lib/db";
import { getSession } from "@/lib/session";
import { normalizeCode, validateClass, type ClassInput } from "@/lib/teacher-model";

// GET /api/courses
// Teachers get the courses they teach, with roster and ungraded counts;
// students get the courses they're enrolled in.
export async function GET() {
  const session = await getSession();
  if (!session) return error("Not logged in", 401);

  const sql =
    session.role === "teacher"
      ? `SELECT c.id AS class_id, c.code, c.title, c.term, c.room,
                COUNT(e.id) AS student_count,
                COALESCE(SUM(e.id IS NOT NULL AND e.grade IS NULL), 0) AS ungraded_count
           FROM classes c LEFT JOIN enrollments e ON e.class_id = c.id
          WHERE c.teacher_id = ?
          GROUP BY c.id ORDER BY c.term DESC, c.code`
      : `SELECT class_id, code, title, term, room, teacher_name
           FROM student_schedule WHERE student_id = ? ORDER BY term DESC, code`;

  const courses = await query<Record<string, unknown>>(sql, [session.id]);
  if (session.role === "student") return Response.json({ courses });

  // Students can be in more than one of this teacher's classes; count each once.
  const [{ unique_students }] = await query<{ unique_students: number }>(
    `SELECT COUNT(DISTINCT e.student_id) AS unique_students
       FROM enrollments e JOIN classes c ON c.id = e.class_id WHERE c.teacher_id = ?`,
    [session.id],
  );
  return Response.json({
    courses: courses.map(c => ({ ...c, student_count: Number(c.student_count), ungraded_count: Number(c.ungraded_count) })),
    unique_students: Number(unique_students),
  });
}

// POST /api/courses  { code, title, term, room }  (teachers only)
export async function POST(request: Request) {
  const session = await requireRole("teacher");
  if (session instanceof Response) return session;

  const body = await readBody(request);
  const field = (key: keyof ClassInput) => (typeof body[key] === "string" ? (body[key] as string) : "");
  const input: ClassInput = { code: field("code"), title: field("title"), term: field("term"), room: field("room") };

  const problems = validateClass(input);
  const first = Object.values(problems)[0];
  if (first) return error(first, 400);

  const course = {
    code: normalizeCode(input.code),
    title: input.title.trim(),
    term: normalizeCode(input.term),
    room: input.room.trim() || null,
  };

  try {
    const result = await execute(
      "INSERT INTO classes (teacher_id, code, title, term, room) VALUES (?, ?, ?, ?, ?)",
      [session.id, course.code, course.title, course.term, course.room],
    );
    return Response.json({ course: { class_id: result.insertId, ...course } }, { status: 201 });
  } catch (err) {
    // classes has UNIQUE (code, term) across all teachers.
    if (isDuplicate(err)) return error("This class code already exists for this term. Use a different code or term.", 409);
    throw err;
  }
}

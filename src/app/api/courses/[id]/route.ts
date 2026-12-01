import { error, isoFromUnix, parseId, requireRole } from "@/lib/api";
import { query } from "@/lib/db";
import type { ClassDetail, RosterEntry, RosterStudent } from "@/lib/teacher-model";

// GET /api/courses/:id  (teachers only) -> the class, its roster, and students who can be added.
export async function GET(_request: Request, ctx: RouteContext<"/api/courses/[id]">) {
  const session = await requireRole("teacher");
  if (session instanceof Response) return session;

  const classId = parseId((await ctx.params).id);
  // A teacher may only view classes they own. Others get 404, same as a missing class.
  const [course] = classId
    ? await query<ClassDetail["course"]>(
        "SELECT id AS class_id, code, title, term, room FROM classes WHERE id = ? AND teacher_id = ?",
        [classId, session.id],
      )
    : [];
  if (!course) return error("Course not found", 404);

  const roster = await query<Omit<RosterEntry, "grade_updated_at"> & { grade_updated_at: number | null }>(
    `SELECT e.id AS enrollment_id, s.id AS student_id, s.student_number, s.first_name, s.last_name, s.email,
            e.grade, UNIX_TIMESTAMP(e.grade_updated_at) AS grade_updated_at
       FROM enrollments e JOIN students s ON s.id = e.student_id
      WHERE e.class_id = ? ORDER BY s.last_name, s.first_name`,
    [course.class_id],
  );
  const available = await query<RosterStudent>(
    `SELECT id, student_number, first_name, last_name FROM students
      WHERE id NOT IN (SELECT student_id FROM enrollments WHERE class_id = ?)
      ORDER BY last_name, first_name`,
    [course.class_id],
  );

  return Response.json({
    course,
    roster: roster.map(r => ({ ...r, grade_updated_at: isoFromUnix(r.grade_updated_at) })),
    available_students: available,
  } satisfies ClassDetail);
}

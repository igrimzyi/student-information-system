import { error, isoFromUnix, parseId, readBody, requireRole } from "@/lib/api";
import { execute, query } from "@/lib/db";
import { isGrade } from "@/lib/teacher-model";

// PATCH /api/enrollments/:id  { grade: "A" | ... | null }  (teachers only)
// Sets or clears a grade in a class the teacher owns.
export async function PATCH(request: Request, ctx: RouteContext<"/api/enrollments/[id]">) {
  const session = await requireRole("teacher");
  if (session instanceof Response) return session;

  const enrollmentId = parseId((await ctx.params).id);
  if (!enrollmentId) return error("Enrollment not found", 404);

  const { grade } = await readBody(request);
  if (grade !== null && !isGrade(grade)) return error("Choose a valid letter grade.", 400);

  // The join limits the update to the teacher's own classes.
  const result = await execute(
    `UPDATE enrollments e JOIN classes c ON c.id = e.class_id
        SET e.grade = ?, e.grade_updated_at = CURRENT_TIMESTAMP
      WHERE e.id = ? AND c.teacher_id = ?`,
    [grade, enrollmentId, session.id],
  );
  if (result.affectedRows === 0) return error("Enrollment not found", 404);

  const [saved] = await query<{ grade: string | null; grade_updated_at: number | null }>(
    "SELECT grade, UNIX_TIMESTAMP(grade_updated_at) AS grade_updated_at FROM enrollments WHERE id = ?",
    [enrollmentId],
  );
  return Response.json({
    enrollment_id: enrollmentId,
    grade: saved.grade,
    grade_updated_at: isoFromUnix(saved.grade_updated_at),
  });
}

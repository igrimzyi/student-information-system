import Link from "next/link";
import { notFound } from "next/navigation";
import { deleteCourse } from "@/lib/actions";
import { getCourse, getCourseRoster } from "@/lib/data";
import { gradeLabel } from "@/lib/types";
import { ConfirmButton } from "@/components/confirm-button";

export default async function CoursePage({ params }: PageProps<"/courses/[id]">) {
  const id = Number((await params).id);
  const course = Number.isInteger(id) ? await getCourse(id) : null;
  if (!course) notFound();

  const roster = await getCourseRoster(course.id);

  return (
    <div className="space-y-6">
      <Link href="/courses" className="link text-sm">
        ← All courses
      </Link>

      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="font-mono text-sm text-slate-500">{course.code}</p>
          <h1 className="text-2xl font-semibold">{course.title}</h1>
          <p className="mt-1 text-sm text-slate-500">
            {course.credits} credit(s){course.room ? ` · ${course.room}` : ""}
          </p>
        </div>
        <form action={deleteCourse.bind(null, course.id)}>
          <ConfirmButton message="Delete this course and all of its enrollments?">Delete course</ConfirmButton>
        </form>
      </div>

      <section className="card overflow-x-auto">
        <h2 className="mb-3 font-semibold">Roster ({roster.length})</h2>
        <table className="table">
          <thead>
            <tr>
              <th>Term</th>
              <th>Student #</th>
              <th>Name</th>
              <th>Grade level</th>
              <th>Final grade</th>
            </tr>
          </thead>
          <tbody>
            {roster.map((r) => (
              <tr key={r.id}>
                <td>{r.term}</td>
                <td className="font-mono text-xs">{r.student_number}</td>
                <td>
                  <Link href={`/students/${r.student_id}`} className="link">
                    {r.last_name}, {r.first_name}
                  </Link>
                </td>
                <td>{gradeLabel(r.grade_level)}</td>
                <td>{r.final_grade ?? "—"}</td>
              </tr>
            ))}
            {roster.length === 0 && (
              <tr>
                <td colSpan={5} className="py-6 text-center text-slate-500">
                  No students enrolled.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </section>
    </div>
  );
}

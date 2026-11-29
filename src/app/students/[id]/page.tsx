import Link from "next/link";
import { notFound } from "next/navigation";
import { deleteStudent, dropEnrollment, updateFinalGrade } from "@/lib/actions";
import { getCourses, getStudent, getStudentEnrollments } from "@/lib/data";
import { gradeLabel } from "@/lib/types";
import { ConfirmButton } from "@/components/confirm-button";
import { EnrollForm } from "@/components/enroll-form";
import { StatusBadge } from "@/components/status-badge";

export default async function StudentPage({ params }: PageProps<"/students/[id]">) {
  const id = Number((await params).id);
  const student = Number.isInteger(id) ? await getStudent(id) : null;
  if (!student) notFound();

  const [enrollments, courses] = await Promise.all([getStudentEnrollments(student.id), getCourses()]);
  const totalCredits = enrollments.reduce((sum, e) => sum + Number(e.credits), 0);

  const details = [
    ["Student #", student.student_number],
    ["Grade", gradeLabel(student.grade_level)],
    ["Email", student.email ?? "—"],
    ["Date of birth", student.date_of_birth ?? "—"],
  ];

  return (
    <div className="space-y-6">
      <Link href="/students" className="link text-sm">
        ← All students
      </Link>

      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold">
            {student.first_name} {student.last_name}
          </h1>
          <div className="mt-2">
            <StatusBadge status={student.status} />
          </div>
        </div>
        <div className="flex gap-2">
          <Link href={`/students/${student.id}/edit`} className="btn-secondary">
            Edit
          </Link>
          <form action={deleteStudent.bind(null, student.id)}>
            <ConfirmButton message="Delete this student and all of their enrollments?">Delete</ConfirmButton>
          </form>
        </div>
      </div>

      <dl className="card grid gap-4 sm:grid-cols-4">
        {details.map(([label, value]) => (
          <div key={label}>
            <dt className="text-xs uppercase tracking-wide text-slate-500">{label}</dt>
            <dd className="mt-1 text-sm">{value}</dd>
          </div>
        ))}
      </dl>

      <section className="card space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-semibold">Enrollments</h2>
          <span className="text-sm text-slate-500">{totalCredits} total credits</span>
        </div>

        <div className="overflow-x-auto">
          <table className="table">
            <thead>
              <tr>
                <th>Term</th>
                <th>Course</th>
                <th>Credits</th>
                <th>Final grade</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {enrollments.map((e) => (
                <tr key={e.id}>
                  <td>{e.term}</td>
                  <td>
                    <Link href={`/courses/${e.course_id}`} className="link">
                      {e.code}
                    </Link>{" "}
                    <span className="text-slate-500">{e.title}</span>
                  </td>
                  <td>{e.credits}</td>
                  <td>
                    <form action={updateFinalGrade.bind(null, e.id)} className="flex gap-1">
                      <input
                        name="final_grade"
                        defaultValue={e.final_grade ?? ""}
                        placeholder="—"
                        maxLength={2}
                        className="input w-14 py-1"
                        aria-label={`Final grade for ${e.code}`}
                      />
                      <button className="btn-secondary px-2 py-1 text-xs">Save</button>
                    </form>
                  </td>
                  <td className="text-right">
                    <form action={dropEnrollment.bind(null, e.id)}>
                      <button className="btn-danger py-1 text-xs">Drop</button>
                    </form>
                  </td>
                </tr>
              ))}
              {enrollments.length === 0 && (
                <tr>
                  <td colSpan={5} className="py-6 text-center text-slate-500">
                    Not enrolled in any courses.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <EnrollForm studentId={student.id} courses={courses} />
      </section>
    </div>
  );
}

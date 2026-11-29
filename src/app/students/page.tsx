import type { Metadata } from "next";
import Link from "next/link";
import { getStudents } from "@/lib/data";
import { gradeLabel } from "@/lib/types";
import { StatusBadge } from "@/components/status-badge";

export const metadata: Metadata = { title: "Students" };

export default async function StudentsPage({ searchParams }: PageProps<"/students">) {
  const { q } = await searchParams;
  const search = typeof q === "string" ? q : "";
  const students = await getStudents(search);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-semibold">Students</h1>
        <Link href="/students/new" className="btn">
          + Add student
        </Link>
      </div>

      <form className="flex gap-2" role="search">
        <input
          name="q"
          defaultValue={search}
          placeholder="Search by name, student number, or email"
          className="input max-w-md"
        />
        <button className="btn-secondary">Search</button>
        {search && (
          <Link href="/students" className="btn-secondary">
            Clear
          </Link>
        )}
      </form>

      <div className="card overflow-x-auto p-0">
        <table className="table">
          <thead>
            <tr>
              <th>Student #</th>
              <th>Name</th>
              <th>Grade</th>
              <th>Email</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {students.map((s) => (
              <tr key={s.id} className="hover:bg-slate-50">
                <td className="font-mono text-xs">{s.student_number}</td>
                <td>
                  <Link href={`/students/${s.id}`} className="link">
                    {s.last_name}, {s.first_name}
                  </Link>
                </td>
                <td>{gradeLabel(s.grade_level)}</td>
                <td className="text-slate-500">{s.email ?? "—"}</td>
                <td>
                  <StatusBadge status={s.status} />
                </td>
              </tr>
            ))}
            {students.length === 0 && (
              <tr>
                <td colSpan={5} className="py-8 text-center text-slate-500">
                  {search ? `No students match “${search}”.` : "No students yet."}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      <p className="text-sm text-slate-500">{students.length} student(s)</p>
    </div>
  );
}

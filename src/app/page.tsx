import Link from "next/link";
import { getDashboardStats, getRecentStudents } from "@/lib/data";
import { gradeLabel } from "@/lib/types";
import { StatusBadge } from "@/components/status-badge";

export default async function DashboardPage() {
  const [{ counts, byGrade }, recent] = await Promise.all([getDashboardStats(), getRecentStudents()]);
  const maxGrade = Math.max(1, ...byGrade.map((g) => g.total));

  const stats = [
    { label: "Total students", value: counts.students },
    { label: "Active students", value: counts.active },
    { label: "Courses", value: counts.courses },
    { label: "Enrollments", value: counts.enrollments },
  ];

  return (
    <div className="space-y-8">
      <h1 className="text-2xl font-semibold">Dashboard</h1>

      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        {stats.map((s) => (
          <div key={s.label} className="card">
            <p className="text-sm text-slate-500">{s.label}</p>
            <p className="mt-1 text-3xl font-semibold">{s.value}</p>
          </div>
        ))}
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <section className="card">
          <h2 className="mb-4 font-semibold">Active students by grade</h2>
          {byGrade.length === 0 ? (
            <p className="text-sm text-slate-500">No active students yet.</p>
          ) : (
            <ul className="space-y-2">
              {byGrade.map((g) => (
                <li key={g.grade_level} className="flex items-center gap-3 text-sm">
                  <span className="w-16 text-slate-500">Grade {gradeLabel(g.grade_level)}</span>
                  <span
                    className="h-3 rounded bg-indigo-500"
                    style={{ width: `${(g.total / maxGrade) * 100}%` }}
                  />
                  <span className="tabular-nums">{g.total}</span>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="card">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-semibold">Recently added</h2>
            <Link href="/students/new" className="link text-sm">
              + Add student
            </Link>
          </div>
          <ul className="divide-y divide-slate-100">
            {recent.map((s) => (
              <li key={s.id} className="flex items-center justify-between py-2 text-sm">
                <Link href={`/students/${s.id}`} className="link">
                  {s.last_name}, {s.first_name}
                </Link>
                <span className="flex items-center gap-3 text-slate-500">
                  {s.student_number}
                  <StatusBadge status={s.status} />
                </span>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}

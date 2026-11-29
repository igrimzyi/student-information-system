import type { Metadata } from "next";
import Link from "next/link";
import { getCourses } from "@/lib/data";
import { CourseForm } from "@/components/course-form";

export const metadata: Metadata = { title: "Courses" };

export default async function CoursesPage() {
  const courses = await getCourses();

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">Courses</h1>

      <div className="card overflow-x-auto p-0">
        <table className="table">
          <thead>
            <tr>
              <th>Code</th>
              <th>Title</th>
              <th>Room</th>
              <th>Credits</th>
              <th>Enrollments</th>
            </tr>
          </thead>
          <tbody>
            {courses.map((c) => (
              <tr key={c.id} className="hover:bg-slate-50">
                <td>
                  <Link href={`/courses/${c.id}`} className="link font-mono text-xs">
                    {c.code}
                  </Link>
                </td>
                <td>{c.title}</td>
                <td className="text-slate-500">{c.room ?? "—"}</td>
                <td>{c.credits}</td>
                <td className="tabular-nums">{c.enrolled_count}</td>
              </tr>
            ))}
            {courses.length === 0 && (
              <tr>
                <td colSpan={5} className="py-8 text-center text-slate-500">
                  No courses yet.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <CourseForm />
    </div>
  );
}

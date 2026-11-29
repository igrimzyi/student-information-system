import type { Metadata } from "next";
import { createStudent } from "@/lib/actions";
import { StudentForm } from "@/components/student-form";

export const metadata: Metadata = { title: "Add student" };

export default function NewStudentPage() {
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">Add student</h1>
      <StudentForm action={createStudent} submitLabel="Create student" cancelHref="/students" />
    </div>
  );
}

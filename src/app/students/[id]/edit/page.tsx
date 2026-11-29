import { notFound } from "next/navigation";
import { updateStudent } from "@/lib/actions";
import { getStudent } from "@/lib/data";
import { StudentForm } from "@/components/student-form";

export default async function EditStudentPage({ params }: PageProps<"/students/[id]/edit">) {
  const id = Number((await params).id);
  const student = Number.isInteger(id) ? await getStudent(id) : null;
  if (!student) notFound();

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">
        Edit {student.first_name} {student.last_name}
      </h1>
      <StudentForm
        action={updateStudent.bind(null, student.id)}
        student={student}
        submitLabel="Save changes"
        cancelHref={`/students/${student.id}`}
      />
    </div>
  );
}

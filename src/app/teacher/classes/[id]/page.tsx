import type { Metadata } from "next";
import { Suspense } from "react";
import TeacherClass from "@/components/teacher-class";
import { TeacherLoading } from "@/components/teacher-shared";

export const metadata: Metadata = { title: "Class roster" };
type Props = { params: Promise<{ id: string }> };

async function ClassContent({ params }: Props) {
  const { id } = await params;
  return <TeacherClass key={id} classId={/^[1-9]\d*$/.test(id) ? Number(id) : -1} />;
}

export default function ClassPage({ params }: Props) {
  return <Suspense fallback={<TeacherLoading />}><ClassContent params={params} /></Suspense>;
}

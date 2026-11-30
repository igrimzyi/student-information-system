import type { Metadata } from "next";
import TeacherDashboard from "@/components/teacher-dashboard";

export const metadata: Metadata = { title: "My classes" };

export default function TeacherPage() {
  return <TeacherDashboard />;
}

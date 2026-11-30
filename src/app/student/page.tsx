import type { Metadata } from "next";
import { Suspense } from "react";
import StudentDashboard from "@/components/student-dashboard";

export const metadata: Metadata = { title: "My classes & grades" };

export default function StudentPage() {
  return <Suspense fallback={<p className="card student-empty" role="status">Loading student preview…</p>}>
    <StudentDashboard />
  </Suspense>;
}

import type { StudentStatus } from "@/lib/types";

const styles: Record<StudentStatus, string> = {
  active: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  inactive: "bg-slate-100 text-slate-600 ring-slate-200",
  graduated: "bg-sky-50 text-sky-700 ring-sky-200",
};

export function StatusBadge({ status }: { status: StudentStatus }) {
  return (
    <span className={`rounded-full px-2 py-0.5 text-xs font-medium capitalize ring-1 ${styles[status]}`}>
      {status}
    </span>
  );
}

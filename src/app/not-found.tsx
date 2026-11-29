import Link from "next/link";

export default function NotFound() {
  return (
    <div className="card mx-auto max-w-md space-y-3 text-center">
      <h1 className="text-xl font-semibold">Not found</h1>
      <p className="text-sm text-slate-500">That record doesn’t exist or was deleted.</p>
      <Link href="/" className="link text-sm">
        Back to dashboard
      </Link>
    </div>
  );
}

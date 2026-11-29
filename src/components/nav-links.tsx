"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense } from "react";

const links = [
  { href: "/", label: "Dashboard" },
  { href: "/students", label: "Students" },
  { href: "/courses", label: "Courses" },
];

function NavList({ pathname }: { pathname?: string }) {
  return (
    <nav className="flex gap-1">
      {links.map(({ href, label }) => {
        const active = pathname !== undefined && (href === "/" ? pathname === "/" : pathname.startsWith(href));
        return (
          <Link
            key={href}
            href={href}
            className={`rounded-lg px-3 py-1.5 text-sm font-medium ${
              active ? "bg-indigo-50 text-indigo-700" : "text-slate-600 hover:bg-slate-100"
            }`}
          >
            {label}
          </Link>
        );
      })}
    </nav>
  );
}

function ActiveNavList() {
  return <NavList pathname={usePathname()} />;
}

// The pathname is only known at request time on dynamic routes, so the links
// render without highlighting in the static shell and highlight once it streams in.
export function NavLinks() {
  return (
    <Suspense fallback={<NavList />}>
      <ActiveNavList />
    </Suspense>
  );
}

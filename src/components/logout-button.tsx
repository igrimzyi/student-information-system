"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { api } from "@/lib/client-api";

export default function LogoutButton() {
  const router = useRouter();
  const [pending, setPending] = useState(false);

  async function logout() {
    setPending(true);
    // Go to the login page even if the request fails; the cookie expires on its own.
    await api("/api/auth/logout", { method: "POST" }).catch(() => undefined);
    router.replace("/login");
  }

  return <button type="button" className="link" onClick={logout} disabled={pending}>
    {pending ? "Logging out…" : "Log out"}
  </button>;
}

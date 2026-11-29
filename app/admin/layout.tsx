import type { ReactNode } from "react";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { getSession } from "@/lib/auth";

async function AdminRouteGuard({ children }: { children: ReactNode }) {
  const session = await getSession();

  if (!session) {
    redirect("/login");
  }

  if (session.role !== "ADMIN") {
    redirect("/events");
  }

  return children;
}

export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <Suspense fallback={<p style={{ padding: "40px" }}>Checking admin access...</p>}>
      <AdminRouteGuard>{children}</AdminRouteGuard>
    </Suspense>
  );
}

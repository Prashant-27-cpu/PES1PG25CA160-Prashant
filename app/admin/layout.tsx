import type { ReactNode } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { getSession } from "@/lib/auth";

function UnauthorizedAccess() {
  return (
    <main
      style={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "#f4f6fb",
        padding: "20px",
      }}
    >
      <div
        style={{
          background: "#ffffff",
          padding: "50px 35px",
          borderRadius: "18px",
          textAlign: "center",
          maxWidth: "480px",
          width: "100%",
          boxShadow: "0 10px 35px rgba(0,0,0,0.08)",
        }}
      >
        <h1 style={{ fontSize: "64px", color: "#dc2626", margin: "0" }}>
          403
        </h1>
        <h2 style={{ fontSize: "25px", marginTop: "10px" }}>
          Unauthorized Access
        </h2>
        <p style={{ color: "#64748b", lineHeight: "1.7" }}>
          Your account does not have permission to access this admin page.
        </p>
        <Link
          href="/events"
          style={{
            display: "inline-block",
            background: "#2563eb",
            color: "white",
            padding: "12px 25px",
            borderRadius: "8px",
            textDecoration: "none",
            fontWeight: "600",
          }}
        >
          Back to Events
        </Link>
      </div>
    </main>
  );
}

async function AdminRouteGuard({ children }: { children: ReactNode }) {
  const session = await getSession();

  if (!session) {
    redirect("/login");
  }

  if (session.role !== "ADMIN") {
    return <UnauthorizedAccess />;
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

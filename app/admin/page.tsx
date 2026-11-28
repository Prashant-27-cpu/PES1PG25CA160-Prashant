import Link from "next/link";
import { prisma } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { connection } from "next/server";
import { Suspense } from "react";

async function AdminDashboardContent() {
  await connection();

  const admin = await requireAdmin();

  // Show Access Denied instead of redirect
  if (!admin) {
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
            Access Forbidden
          </h2>

          <p style={{ color: "#64748b", lineHeight: "1.7" }}>
            Unauthorized Access! You don't have permission to access
            this admin resource.
          </p>

          <p style={{ color: "#64748b", marginBottom: "25px" }}>
            Only administrators can perform this action.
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

  const totalEvents = await prisma.event.count();
  const totalUsers = await prisma.user.count();
  const totalRegistrations = await prisma.registration.count();

  return (
    <main className="admin-page">
      <nav className="navbar">
        <h2>
          Event<span>Sphere</span>
        </h2>

        <div className="nav-links">
          <Link href="/">Home</Link>
          <Link href="/events">Events</Link>
        </div>
      </nav>

      <section className="admin-header">
        <h1>Admin Dashboard</h1>
        <p>Manage your events and monitor platform activity.</p>
      </section>

      <section className="admin-stats">
        <div className="admin-stat-card">
          <h3>Total Events</h3>
          <p>{totalEvents}</p>
        </div>

        <div className="admin-stat-card">
          <h3>Total Users</h3>
          <p>{totalUsers}</p>
        </div>

        <div className="admin-stat-card">
          <h3>Total Registrations</h3>
          <p>{totalRegistrations}</p>
        </div>
      </section>

      <section className="admin-actions">
        <h2>Event Management</h2>

        <div className="admin-action-grid">
          <Link href="/admin/events/add" className="admin-action-card">
            <h3>➕ Add New Event</h3>
            <p>Create and publish a new event.</p>
          </Link>

          <Link href="/admin/events" className="admin-action-card">
            <h3>📅 Manage Events</h3>
            <p>View, edit and delete existing events.</p>
          </Link>
        </div>
      </section>
    </main>
  );
}

export default function AdminDashboard() {
  return (
    <Suspense
      fallback={<p style={{ padding: "40px" }}>Loading Admin Dashboard...</p>}
    >
      <AdminDashboardContent />
    </Suspense>
  );
}
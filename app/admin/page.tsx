import Link from "next/link";
import { prisma } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";

async function AdminDashboardContent() {
  await connection();

  const admin = await requireAdmin();

  if (!admin) {
    redirect("/login");
  }

  const totalEvents = await prisma.event.count();
  const totalUsers = await prisma.user.count();
  const totalRegistrations = await prisma.registration.count();

  return (
    <main className="admin-page">

      <nav className="navbar">
        <h2>Event<span>Sphere</span></h2>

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
    <Suspense fallback={<p style={{ padding: "40px" }}>Loading Admin Dashboard...</p>}>
      <AdminDashboardContent />
    </Suspense>
  );
}
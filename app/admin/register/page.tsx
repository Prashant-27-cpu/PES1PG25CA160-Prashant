import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/db";

async function AdminRegistrationsContent() {
  await connection();
  const admin = await requireAdmin();

  if (!admin) {
    return (
      <section className="manage-container">
        <div className="empty-events">
          <h2>Admin access required</h2>
          <p>You must be signed in as an administrator to view registrations.</p>
          <Link href="/login" className="event-button">
            Login
          </Link>
        </div>
      </section>
    );
  }

  const registrations = await prisma.registration.findMany({
    include: { event: true, user: true },
    orderBy: { registeredAt: "desc" },
  });

  return (
    <section className="manage-container">
      {registrations.length === 0 ? (
        <div className="empty-events">
          <h2>No registrations yet</h2>
          <p>Registrations will appear here when users join an event.</p>
        </div>
      ) : (
        <div className="manage-grid">
          {registrations.map(({ id, registeredAt, event, user }) => (
            <article className="manage-card" key={id}>
              <h2>{event.title}</h2>
              <p><strong>Participant:</strong> {user.name}</p>
              <p><strong>Email:</strong> {user.email}</p>
              <p><strong>Event date:</strong> {event.date.toLocaleString("en-IN")}</p>
              <p><strong>Registered:</strong> {registeredAt.toLocaleString("en-IN")}</p>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}

export default function AdminRegistrationsPage() {
  return (
    <main className="admin-page">
      <nav className="navbar">
        <h2>
          Event<span>Sphere</span>
        </h2>
        <div className="nav-links">
          <Link href="/">Home</Link>
          <Link href="/admin">Dashboard</Link>
          <Link href="/admin/events">Manage Events</Link>
        </div>
      </nav>
      <section className="admin-header">
        <h1>Event Registrations</h1>
        <p>View participants registered for your events.</p>
      </section>
      <Suspense fallback={<p className="manage-container">Loading registrations...</p>}>
        <AdminRegistrationsContent />
      </Suspense>
    </main>
  );
}
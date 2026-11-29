import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/db";

async function MyRegistrationsContent() {
  await connection();
  const session = await getSession();

  if (!session) {
    return (
      <section className="events-container">
        <div className="empty-events">
          <h2>Login to view your registrations</h2>
          <p>
            <Link href="/login">Go to Login</Link>
          </p>
        </div>
      </section>
    );
  }

  const registrations = await prisma.registration.findMany({
    where: { userId: session.userId },
    include: { event: true },
    orderBy: { registeredAt: "desc" },
  });

  if (registrations.length === 0) {
    return (
      <section className="events-container">
        <div className="empty-events">
          <h2>No registrations yet</h2>
          <p>Explore upcoming events and register for one you like.</p>
          <Link href="/events" className="event-button">
            Explore Events
          </Link>
        </div>
      </section>
    );
  }

  return (
    <section className="events-container">
      <div className="event-grid">
        {registrations.map(({ id, registeredAt, event }) => (
          <article className="event-card" key={id}>
            <div className="event-info">
              <h2>{event.title}</h2>
              <p>📅 {event.date.toLocaleString("en-IN")}</p>
              <p>📍 {event.venue}</p>
              <p>
                Registered on: {registeredAt.toLocaleDateString("en-IN")}
              </p>
              <Link href={`/events/${event.id}`} className="event-button">
                View Event
              </Link>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

export default function MyRegistrationsPage() {
  return (
    <main>
      <nav className="navbar">
        <h2>
          Event<span>Sphere</span>
        </h2>
        <div className="nav-links">
          <Link href="/">Home</Link>
          <Link href="/events">Events</Link>
          <Link href="/my_registrations">My Registrations</Link>
        </div>
      </nav>
      <section className="events-header">
        <h1>My Registrations</h1>
        <p>Review the events you have registered for.</p>
      </section>
      <Suspense fallback={<p className="events-container">Loading registrations...</p>}>
        <MyRegistrationsContent />
      </Suspense>
    </main>
  );
}
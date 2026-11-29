import Link from "next/link";
import { prisma } from "@/lib/db";
import { connection } from "next/server";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import RegisterButton from "./RegisterButton";

type Props = {
  params: Promise<{ id: string }>;
};

async function EventDetailsContent({ params }: Props) {
  await connection();

  const { id } = await params;
  const eventId = Number(id);

  if (!Number.isInteger(eventId) || eventId <= 0) {
    notFound();
  }

  const event = await prisma.event.findUnique({
    where: { id: eventId },
    include: {
      _count: {
        select: {
          registrations: true,
        },
      },
    },
  });

  if (!event) {
    notFound();
  }

  return (
    <main className="event-detail-page">
      <nav className="navbar">
        <h2>
          Event<span>Sphere</span>
        </h2>

        <div className="nav-links">
          <Link href="/">Home</Link>
          <Link href="/events">Events</Link>
          <Link href="/login">Login</Link>
        </div>
      </nav>

      <section className="event-detail-container">
        <div className="event-detail-card">
          <span className="event-label">EVENT DETAILS</span>

          <h1>{event.title}</h1>

          <div className="event-detail-info">
            <div>
              <strong>📅 Date & Time</strong>
              <p>{event.date.toLocaleString("en-IN")}</p>
            </div>

            <div>
              <strong>📍 Venue</strong>
              <p>{event.venue}</p>
            </div>

            <div>
              <strong>👥 Participants Registered</strong>
              <p>{event._count.registrations}</p>
            </div>
          </div>

          <div className="event-description">
            <h2>About This Event</h2>
            <p>{event.description}</p>
          </div>

          <RegisterButton eventId={event.id} />

          <Link href="/events" className="back-events">
            ← Back to Events
          </Link>
        </div>
      </section>
    </main>
  );
}

export default function EventDetailsPage({ params }: Props) {
  return (
    <Suspense fallback={<p>Loading event details...</p>}>
      <EventDetailsContent params={params} />
    </Suspense>
  );
}
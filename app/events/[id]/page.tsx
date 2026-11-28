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
    <main>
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

      <section className="event-detail-page">
        <div className="event-detail-container">
          <div className="event-detail-card">
            <div className="event-image">🎉</div>

            <h1>{event.title}</h1>

            <div className="event-detail-info">
              <p>
                📅 {new Date(event.date).toLocaleString("en-IN")}
              </p>
              <p>📍 {event.venue}</p>
              <p>
                👥 Total Registrations: {event._count.registrations}
              </p>
            </div>

            <div className="event-description">
              <h3>About This Event</h3>
              <p>{event.description}</p>
            </div>

            <div className="registration-section">
              <RegisterButton eventId={event.id} />
            </div>

            <Link href="/events" className="back-events">
              ← Back to Events
            </Link>
          </div>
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
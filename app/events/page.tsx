import Link from "next/link";
import { prisma } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { connection } from "next/server";
import { Suspense } from "react";

// EVENTS LIST
async function EventsList() {
  await connection();

  const session = await getSession();

  const events = await prisma.event.findMany({
    where: {
      date: {
        gte: new Date(),
      },
    },
    include: {
      registrations: {
        where: {
          userId: session?.userId ?? -1,
        },
        select: {
          id: true,
        },
      },
    },
    orderBy: {
      date: "asc",
    },
  });

  if (events.length === 0) {
    return (
      <div className="empty-events">
        <h2>No Upcoming Events</h2>
        <p>
          New events will appear here once they are published.
        </p>
      </div>
    );
  }

  return (
    <div className="event-grid">
      {events.map((event) => {
        const isRegistered = event.registrations.length > 0;

        return (
          <div className="event-card" key={event.id}>
            <div className="event-image">🎉</div>

            <div className="event-info">
              <h2>{event.title}</h2>

              <p>
                📅 {new Date(event.date).toLocaleDateString("en-IN")}
              </p>

              <p>📍 {event.venue}</p>

              <p>{event.description}</p>

              {/* REGISTRATION STATUS */}
              {session ? (
                <p
                  style={{
                    color: isRegistered ? "green" : "#b7791f",
                    fontWeight: "bold",
                    marginTop: "10px",
                  }}
                >
                  {isRegistered
                    ? "✓ You are Registered"
                    : "● Not Registered"}
                </p>
              ) : (
                <p
                  style={{
                    color: "#b7791f",
                    fontWeight: "bold",
                    marginTop: "10px",
                  }}
                >
                  Login to register
                </p>
              )}

              <Link
                href={`/events/${event.id}`}
                className="event-button"
              >
                View Details →
              </Link>
            </div>
          </div>
        );
      })}
    </div>
  );
}

// SESSION STATUS
async function SessionStatus() {
  const session = await getSession();

  return (
    <div style={{ marginTop: "20px" }}>
      {session ? (
        <h3 style={{ color: "green" }}>
          Welcome! Your session is active.
          User ID: {session.userId}
        </h3>
      ) : (
        <h3 style={{ color: "red" }}>
          You are not logged in.
        </h3>
      )}
    </div>
  );
}

// EVENTS PAGE
export default function EventsPage() {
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

      <section className="events-header">
        <h1>Explore Events</h1>

        <p>
          Discover experiences and find your next favourite event.
        </p>

        <Suspense fallback={<p>Checking login session...</p>}>
          <SessionStatus />
        </Suspense>
      </section>

      <section className="events-container">
        <Suspense
          fallback={
            <div className="empty-events">
              <h2>Loading Events...</h2>
            </div>
          }
        >
          <EventsList />
        </Suspense>
      </section>
    </main>
  );
}
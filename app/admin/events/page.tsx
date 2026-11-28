"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

type Event = {
  id: number;
  title: string;
  date: string;
  venue: string;
  description: string;
};

export default function ManageEventsPage() {
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");

  const [editId, setEditId] = useState<number | null>(null);
  const [title, setTitle] = useState("");
  const [date, setDate] = useState("");
  const [venue, setVenue] = useState("");
  const [description, setDescription] = useState("");

  async function loadEvents() {
    try {
      const response = await fetch("/api/events");
      const data = await response.json();

      if (!response.ok) {
        setMessage(data.message || "Unable to load events.");
        return;
      }

      setEvents(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error(error);
      setMessage("Unable to connect to server.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadEvents();
  }, []);

  function startEdit(event: Event) {
    setEditId(event.id);
    setTitle(event.title);

    const localDate = new Date(event.date);
    const offset = localDate.getTimezoneOffset();
    const formattedDate = new Date(
      localDate.getTime() - offset * 60000
    ).toISOString().slice(0, 16);

    setDate(formattedDate);
    setVenue(event.venue);
    setDescription(event.description);
    setMessage("");
  }

  async function updateEvent(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (editId === null) return;

    try {
      const response = await fetch(`/api/events/${editId}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          title,
          date,
          venue,
          description,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setMessage(data.message || "Unable to update event.");
        return;
      }

      setMessage("Event updated successfully!");
      setEditId(null);
      await loadEvents();

    } catch (error) {
      console.error(error);
      setMessage("Server connection failed.");
    }
  }

  async function deleteEvent(id: number) {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this event?"
    );

    if (!confirmDelete) return;

    try {
      const response = await fetch(`/api/events/${id}`, {
        method: "DELETE",
      });

      const data = await response.json();

      if (!response.ok) {
        setMessage(data.message || "Unable to delete event.");
        return;
      }

      setMessage("Event deleted successfully!");
      await loadEvents();

    } catch (error) {
      console.error(error);
      setMessage("Server connection failed.");
    }
  }

  return (
    <main className="manage-page">

      <nav className="navbar">
        <h2>Event<span>Sphere</span></h2>

        <div className="nav-links">
          <Link href="/">Home</Link>
          <Link href="/events">Events</Link>
          <Link href="/admin">Dashboard</Link>
        </div>
      </nav>

      <section className="manage-header">
        <h1>Manage Events</h1>
        <p>Edit or delete events from your platform.</p>
      </section>

      <section className="manage-container">

        {message && <p className="manage-message">{message}</p>}

        {loading ? (
          <p>Loading events...</p>
        ) : events.length === 0 ? (
          <div className="empty-events">
            <h2>No Events Found</h2>
            <p>Create your first event to get started.</p>
          </div>
        ) : (
          <div className="manage-grid">

            {events.map((event) => (
              <div className="manage-card" key={event.id}>

                <h2>{event.title}</h2>

                <p>
                  <strong>Date:</strong>{" "}
                  {new Date(event.date).toLocaleString()}
                </p>

                <p>
                  <strong>Venue:</strong> {event.venue}
                </p>

                <p>{event.description}</p>

                <div className="manage-buttons">

                  <button
                    className="edit-btn"
                    onClick={() => startEdit(event)}
                  >
                    Edit
                  </button>

                  <button
                    className="delete-btn"
                    onClick={() => deleteEvent(event.id)}
                  >
                    Delete
                  </button>

                </div>

              </div>
            ))}

          </div>
        )}

        {editId !== null && (
          <div className="edit-form-container">

            <h2>Edit Event</h2>

            <form onSubmit={updateEvent}>

              <label>Event Title</label>
              <input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
              />

              <label>Date and Time</label>
              <input
                type="datetime-local"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                required
              />

              <label>Venue</label>
              <input
                value={venue}
                onChange={(e) => setVenue(e.target.value)}
                required
              />

              <label>Description</label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                required
              />

              <button type="submit" className="edit-btn">
                Update Event
              </button>

              <button
                type="button"
                className="cancel-btn"
                onClick={() => setEditId(null)}
              >
                Cancel
              </button>

            </form>

          </div>
        )}

      </section>

    </main>
  );
}
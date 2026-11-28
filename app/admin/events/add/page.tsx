"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function AddEventPage() {
  const router = useRouter();

  const [title, setTitle] = useState("");
  const [date, setDate] = useState("");
  const [venue, setVenue] = useState("");
  const [description, setDescription] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    async function checkAdmin() {
      try {
        const response = await fetch("/api/auth/me");

        if (!response.ok) {
          router.replace("/login");
          return;
        }

        const data = await response.json();

        if (data.role !== "ADMIN") {
          router.replace("/events");
          return;
        }
      } catch {
        router.replace("/login");
        return;
      } finally {
        setChecking(false);
      }
    }

    checkAdmin();
  }, [router]);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setMessage("");
    setLoading(true);

    try {
      const response = await fetch("/api/events", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ title, date, venue, description }),
      });

      const data = await response.json();

      if (!response.ok) {
        setMessage(data.message || "Event creation failed.");
        return;
      }

      setMessage("Event created successfully!");

      setTimeout(() => {
        router.push("/events");
        router.refresh();
      }, 1200);
    } catch (error) {
      console.error(error);
      setMessage("Unable to connect to server.");
    } finally {
      setLoading(false);
    }
  }

  if (checking) {
    return <p style={{ padding: "40px" }}>Checking admin access...</p>;
  }

  return (
    <main className="auth-page">
      <div className="auth-card add-event-card">
        <Link href="/admin" className="auth-brand">
          EventSphere
        </Link>

        <h1>Add New Event</h1>

        <p className="auth-subtitle">
          Enter the details below to publish a new event.
        </p>

        <form onSubmit={handleSubmit}>
          <label>Event Title</label>
          <input
            type="text"
            placeholder="Enter event title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
          />

          <label>Event Date and Time</label>
          <input
            type="datetime-local"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            required
          />

          <label>Event Venue</label>
          <input
            type="text"
            placeholder="Enter event venue"
            value={venue}
            onChange={(e) => setVenue(e.target.value)}
            required
          />

          <label>Event Description</label>
          <textarea
            placeholder="Describe your event..."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            required
          />

          {message && (
            <p className={
              message.includes("successfully")
                ? "auth-success"
                : "auth-error"
            }>
              {message}
            </p>
          )}

          <button type="submit" disabled={loading}>
            {loading ? "Publishing..." : "Publish Event"}
          </button>
        </form>

        <p className="auth-footer">
          <Link href="/admin">Back to Dashboard</Link>
        </p>
      </div>
    </main>
  );
}
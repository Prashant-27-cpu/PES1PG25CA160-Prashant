"use client";

import { useState } from "react";
import Link from "next/link";

type Props = {
  eventId: number;
};

export default function RegisterButton({ eventId }: Props) {
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [success, setSuccess] = useState(false);

  async function handleRegister() {
    setLoading(true);
    setMessage("");
    setSuccess(false);

    try {
      const response = await fetch("/api/registrations", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          eventId: eventId,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setMessage(
          data.message || "Registration failed. Please try again."
        );
        return;
      }

      setSuccess(true);
      setMessage("Registration successful! You are registered.");
    } catch (error) {
      console.error("Registration Error:", error);
      setMessage("Unable to connect to server. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
      <button
        onClick={handleRegister}
        disabled={loading || success}
        className="register-event-btn"
      >
        {loading
          ? "Registering..."
          : success
          ? "Already Registered ✓"
          : "Register for Event"}
      </button>

      {message && (
        <p
          className={
            success ? "registration-success" : "registration-error"
          }
        >
          {message}
        </p>
      )}

      {message.toLowerCase().includes("login") && (
        <Link href="/login">Login Here</Link>
      )}
    </div>
  );
}
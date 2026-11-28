"use client";

import { useState } from "react";
import Link from "next/link";

export default function RegisterButton({
  eventId,
}: {
  eventId: number;
}) {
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
        body: JSON.stringify({ eventId }),
      });

      const responseText = await response.text();

      let data: any = {};

      try {
        data = responseText ? JSON.parse(responseText) : {};
      } catch {
        data = {};
      }

      if (!response.ok) {
        setMessage(
          data.message ||
          (response.status === 401
            ? "Please login before registering."
            : "Registration failed.")
        );
        return;
      }

      setSuccess(true);
      setMessage(data.message || "Registration successful!");

    } catch (error) {
      console.error("Registration Error:", error);
      setMessage("Unable to connect to server.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="registration-section">

      <button
        className="register-event-btn"
        onClick={handleRegister}
        disabled={loading || success}
      >
        {loading
          ? "Registering..."
          : success
          ? "Registered Successfully"
          : "Register for Event"}
      </button>

      {message && (
        <p className={success ? "registration-success" : "registration-error"}>
          {message}
        </p>
      )}

      {message.toLowerCase().includes("login") && (
        <Link href="/login" className="login-registration-link">
          Go to Login
        </Link>
      )}

    </div>
  );
}

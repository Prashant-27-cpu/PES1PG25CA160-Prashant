import { cookies } from "next/headers";
import { connection } from "next/server";
import { createHmac, timingSafeEqual } from "crypto";

const COOKIE_NAME = "event_portal_session";

// GET SECRET
function getSecret() {
  const secret = process.env.SESSION_SECRET;

  if (!secret || secret.length < 32) {
    throw new Error(
      "SESSION_SECRET must contain at least 32 characters"
    );
  }

  return secret;
}

// SIGN SESSION
function sign(value: string) {
  return createHmac("sha256", getSecret())
    .update(value)
    .digest("base64url");
}

// CREATE SESSION
export async function createSession(user: {
  id: number;
  role: string;
}) {
  const payload = Buffer.from(
    JSON.stringify({
      userId: user.id,
      role: user.role.trim(),
      expiresAt: Date.now() + 7 * 24 * 60 * 60 * 1000,
    })
  ).toString("base64url");

  const token = `${payload}.${sign(payload)}`;

  const cookieStore = await cookies();

  cookieStore.set(COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 7 * 24 * 60 * 60,
  });
}

// GET SESSION
export async function getSession() {
  // Prevent prerendering of time-dependent session logic
  await connection();

  const cookieStore = await cookies();
  const token = cookieStore.get(COOKIE_NAME)?.value;

  if (!token) return null;

  const parts = token.split(".");

  if (parts.length !== 2) return null;

  const [payload, signature] = parts;

  try {
    const expectedSignature = sign(payload);

    const actual = Buffer.from(signature);
    const expected = Buffer.from(expectedSignature);

    if (
      actual.length !== expected.length ||
      !timingSafeEqual(actual, expected)
    ) {
      return null;
    }

    const session = JSON.parse(
      Buffer.from(payload, "base64url").toString("utf8")
    );

    if (
      !Number.isInteger(session.userId) ||
      typeof session.role !== "string" ||
      typeof session.expiresAt !== "number" ||
      session.expiresAt <= Date.now()
    ) {
      return null;
    }

    return { ...session, role: session.role.trim() };
  } catch {
    return null;
  }
}

// CHECK ADMIN
export async function requireAdmin() {
  const session = await getSession();

  if (!session || session.role !== "ADMIN") {
    return null;
  }

  return session;
}

// DESTROY SESSION / LOGOUT
export async function destroySession() {
  const cookieStore = await cookies();

  cookieStore.delete(COOKIE_NAME);
}
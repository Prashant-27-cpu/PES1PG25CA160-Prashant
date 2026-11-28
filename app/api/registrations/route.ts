import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getSession } from "@/lib/auth";

// GET USER REGISTRATIONS
export async function GET() {
  try {
    const session = await getSession();

    if (!session) {
      return NextResponse.json(
        { message: "Please login first" },
        { status: 401 }
      );
    }

    const registrations = await prisma.registration.findMany({
      where: {
        userId: session.userId,
      },
      include: {
        event: true,
      },
      orderBy: {
        registeredAt: "desc",
      },
    });

    return NextResponse.json(registrations, { status: 200 });

  } catch (error) {
    console.error("Fetch Registrations Error:", error);

    return NextResponse.json(
      { message: "Unable to fetch registrations" },
      { status: 500 }
    );
  }
}

// REGISTER FOR EVENT
export async function POST(request: NextRequest) {
  try {
    const session = await getSession();

    if (!session) {
      return NextResponse.json(
        { message: "Please login first" },
        { status: 401 }
      );
    }

    const body = await request.json();
    const eventId = Number(body.eventId);

    if (!Number.isInteger(eventId) || eventId <= 0) {
      return NextResponse.json(
        { message: "Valid event ID is required" },
        { status: 400 }
      );
    }

    const event = await prisma.event.findUnique({
      where: { id: eventId },
    });

    if (!event) {
      return NextResponse.json(
        { message: "Event not found" },
        { status: 404 }
      );
    }

    if (event.date <= new Date()) {
      return NextResponse.json(
        { message: "Registration for this event is closed" },
        { status: 400 }
      );
    }

    const registration = await prisma.registration.create({
      data: {
        userId: session.userId,
        eventId: eventId,
      },
      include: {
        event: true,
      },
    });

    return NextResponse.json(
      {
        message: "Successfully registered for the event",
        registration,
      },
      { status: 201 }
    );

  } catch (error) {
    console.error("Event Registration Error:", error);

    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === "P2002"
    ) {
      return NextResponse.json(
        { message: "You are already registered for this event" },
        { status: 409 }
      );
    }

    return NextResponse.json(
      { message: "Unable to register for event" },
      { status: 500 }
    );
  }
}
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";

// GET: Fetch all events
export async function GET() {
  try {
    const events = await prisma.event.findMany({
      orderBy: {
        date: "asc",
      },
    });

    return NextResponse.json(events, { status: 200 });
  } catch (error) {
    console.error("GET EVENTS ERROR:", error);

    return NextResponse.json(
      { message: "Unable to fetch events" },
      { status: 500 }
    );
  }
}

// POST: Create a new event
export async function POST(request: NextRequest) {
  try {
    // Check admin authorization
    const admin = await requireAdmin();

    if (!admin) {
      return NextResponse.json(
        { message: "Unauthorized. Admin access required." },
        { status: 403 }
      );
    }

    const body = await request.json();

    const { title, date, venue, description } = body;

    // Validate required fields
    if (
      typeof title !== "string" ||
      typeof date !== "string" ||
      typeof venue !== "string" ||
      typeof description !== "string" ||
      !title.trim() ||
      !date.trim() ||
      !venue.trim() ||
      !description.trim()
    ) {
      return NextResponse.json(
        { message: "All fields are required." },
        { status: 400 }
      );
    }

    const eventDate = new Date(date);

    if (Number.isNaN(eventDate.getTime())) {
      return NextResponse.json(
        { message: "Invalid event date." },
        { status: 400 }
      );
    }

    if (eventDate <= new Date()) {
      return NextResponse.json(
        { message: "Please select a future date." },
        { status: 400 }
      );
    }

    // Save event in PostgreSQL
    const event = await prisma.event.create({
      data: {
        title: title.trim(),
        date: eventDate,
        venue: venue.trim(),
        description: description.trim(),
      },
    });

    return NextResponse.json(
      {
        success: true,
        message: "Event created successfully!",
        event,
      },
      { status: 201 }
    );

  } catch (error) {
    console.error("CREATE EVENT ERROR:", error);

    return NextResponse.json(
      { message: "Server error while creating event." },
      { status: 500 }
    );
  }
}
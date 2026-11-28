import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getSession } from "@/lib/auth";

// CANCEL REGISTRATION
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getSession();

    if (!session) {
      return NextResponse.json(
        { message: "Please login first" },
        { status: 401 }
      );
    }

    const { id } = await params;
    const registrationId = Number(id);

    if (!Number.isInteger(registrationId) || registrationId <= 0) {
      return NextResponse.json(
        { message: "Invalid registration ID" },
        { status: 400 }
      );
    }

    const registration = await prisma.registration.findFirst({
      where: {
        id: registrationId,
        userId: session.userId,
      },
    });

    if (!registration) {
      return NextResponse.json(
        { message: "Registration not found" },
        { status: 404 }
      );
    }

    await prisma.registration.delete({
      where: {
        id: registrationId,
      },
    });

    return NextResponse.json(
      { message: "Registration cancelled successfully" },
      { status: 200 }
    );

  } catch (error) {
    console.error("Cancel Registration Error:", error);

    return NextResponse.json(
      { message: "Unable to cancel registration" },
      { status: 500 }
    );
  }
}
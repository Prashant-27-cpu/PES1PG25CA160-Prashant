import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";

export async function GET() {
  try {
    const session = await getSession();

    if (!session) {
      return NextResponse.json(
        { message: "Please login first." },
        { status: 401 }
      );
    }

    return NextResponse.json({
      userId: session.userId,
      role: session.role,
    });
  } catch (error) {
    console.error("AUTH CHECK ERROR:", error);

    return NextResponse.json(
      { message: "Authentication check failed." },
      { status: 500 }
    );
  }
}
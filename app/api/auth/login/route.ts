import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";

import { prisma } from "@/lib/db";
import { createSession } from "@/lib/auth";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return NextResponse.json(
        { message: "Invalid request data" },
        { status: 400 }
      );
    }

    const { email, password } = body;

    if (
      typeof email !== "string" ||
      typeof password !== "string" ||
      !email.trim() ||
      !password
    ) {
      return NextResponse.json(
        { message: "Email and password are required" },
        { status: 400 }
      );
    }

    if (password.length > 72) {
      return NextResponse.json(
        { message: "Invalid email or password" },
        { status: 401 }
      );
    }

    // FIND USER
    const user = await prisma.user.findUnique({
      where: {
        email: email.trim().toLowerCase(),
      },
    });

    if (!user) {
      console.log("LOGIN FAILED: User not found");

      return NextResponse.json(
        { message: "Account not found. Please register first." },
        { status: 401 }
      );
    }

    // VERIFY PASSWORD
    const passwordMatch = await bcrypt.compare(
      password,
      user.password
    );

    if (!passwordMatch) {
      console.log("LOGIN FAILED: Incorrect password");

      return NextResponse.json(
        { message: "Incorrect email or password" },
        { status: 401 }
      );
    }

    const role = user.role.trim();

    // CREATE SESSION
    await createSession({
      id: user.id,
      role,
    });

    console.log("LOGIN SUCCESS:", user.email);
    console.log("SESSION CREATED SUCCESSFULLY");

    return NextResponse.json(
      {
        success: true,
        message: "Login successful",
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          role,
        },
      },
      { status: 200 }
    );

  } catch (error: unknown) {
    console.error("LOGIN API ERROR:", error);

    if (error instanceof SyntaxError) {
      return NextResponse.json(
        { message: "Invalid JSON request" },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { message: "Internal server error. Check terminal." },
      { status: 500 }
    );
  }
}
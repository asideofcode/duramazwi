import { NextRequest, NextResponse } from "next/server";
import { getDatabase } from "@/lib/mongodb";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const email = String(body.email ?? "")
      .trim()
      .toLowerCase();
    const honeypot = String(body.company ?? "").trim();

    // Bots fill the hidden field. Answer as if the signup worked.
    if (honeypot) {
      return NextResponse.json({ success: true });
    }

    if (!EMAIL.test(email) || email.length > 254) {
      return NextResponse.json(
        { success: false, error: "Please enter a valid email address." },
        { status: 400 },
      );
    }

    const db = await getDatabase();
    const waitlist = db.collection("waitlist");
    await waitlist.createIndex({ email: 1 }, { unique: true });

    const now = new Date();
    await waitlist.updateOne(
      { email },
      {
        $setOnInsert: {
          email,
          createdAt: now,
          notifiedAt: null,
        },
        $set: { updatedAt: now, source: "coming-soon" },
      },
      { upsert: true },
    );

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Waitlist signup failed");
    return NextResponse.json(
      { success: false, error: "Could not save your email. Please try again." },
      { status: 500 },
    );
  }
}

import { NextResponse } from "next/server";
import { addNewsletterSubscriberDb } from "@/lib/db-repo";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { email?: string };
    const email = (body.email ?? "").trim().toLowerCase();

    if (!email || !email.includes("@") || !email.includes(".")) {
      return NextResponse.json(
        { error: "Please enter a valid email address." },
        { status: 400 }
      );
    }

    const result = await addNewsletterSubscriberDb(email);
    return NextResponse.json({
      subscribed: true,
      alreadySubscribed: result.alreadySubscribed,
      message: result.alreadySubscribed
        ? "This email is already subscribed to AI Automotive updates."
        : "Subscribed. Use code DRIVE10 on orders over €75.",
    });
  } catch {
    return NextResponse.json({ error: "Invalid request payload." }, { status: 400 });
  }
}

import { NextResponse } from "next/server";
import { addContactInquiryDb } from "@/lib/db-repo";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      name?: string;
      email?: string;
      phone?: string;
      subject?: string;
      orderNumber?: string;
      message?: string;
    };

    const name = (body.name ?? "").trim();
    const email = (body.email ?? "").trim();
    const subject = (body.subject ?? "").trim();
    const message = (body.message ?? "").trim();

    if (!name || !email || !email.includes("@") || !subject || !message) {
      return NextResponse.json(
        { error: "Name, valid email, subject, and message are required." },
        { status: 400 }
      );
    }

    const inquiry = await addContactInquiryDb({
      name,
      email,
      phone: body.phone?.trim(),
      subject,
      orderNumber: body.orderNumber?.trim(),
      message,
    });

    return NextResponse.json(
      {
        id: inquiry.id,
        message: "Your inquiry has been received. Our team will respond within one business day.",
      },
      { status: 201 }
    );
  } catch {
    return NextResponse.json({ error: "Invalid request payload." }, { status: 400 });
  }
}

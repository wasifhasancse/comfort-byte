import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth-session";
import {
  deleteInquiryAdmin,
  deleteReviewDb,
  listAllReviews,
  listInquiriesAdmin,
  listNewsletterSubscribersAdmin,
  updateInquiryStatusAdmin,
} from "@/lib/db-repo";

export async function GET() {
  const auth = await requireAdmin();
  if (auth.errorResponse) return auth.errorResponse;

  const [inquiries, subscribers, reviews] = await Promise.all([
    listInquiriesAdmin(),
    listNewsletterSubscribersAdmin(),
    listAllReviews(),
  ]);

  return NextResponse.json({ inquiries, subscribers, reviews });
}

export async function PATCH(request: Request) {
  const auth = await requireAdmin();
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const body = (await request.json()) as { id?: string; status?: "Open" | "Resolved" };
    if (!body.id) {
      return NextResponse.json({ error: "Inquiry ID is required." }, { status: 400 });
    }
    const status = body.status === "Resolved" ? "Resolved" : "Open";
    await updateInquiryStatusAdmin(body.id, status);
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Failed to update inquiry." }, { status: 400 });
  }
}

export async function DELETE(request: NextRequest) {
  const auth = await requireAdmin();
  if (auth.errorResponse) return auth.errorResponse;
  const type = request.nextUrl.searchParams.get("type") ?? "inquiry";
  const id = request.nextUrl.searchParams.get("id");
  if (!id) {
    return NextResponse.json({ error: "Missing id parameter." }, { status: 400 });
  }
  if (type === "review") {
    await deleteReviewDb(id);
  } else {
    await deleteInquiryAdmin(id);
  }
  return NextResponse.json({ ok: true });
}

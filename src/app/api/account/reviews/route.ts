import { NextRequest, NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth-session";
import { deleteUserOwnReviewDb, getUserReviewsOverviewDb } from "@/lib/db-repo";

const NO_STORE_HEADERS = { "Cache-Control": "no-store" };

export async function GET() {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json(
      { error: "Authentication required." },
      { status: 401, headers: NO_STORE_HEADERS }
    );
  }
  try {
    const data = await getUserReviewsOverviewDb(user);
    return NextResponse.json(data, { headers: NO_STORE_HEADERS });
  } catch (err) {
    console.error("[account/reviews] Load error:", err);
    return NextResponse.json(
      { error: "Failed to load reviews." },
      { status: 500, headers: NO_STORE_HEADERS }
    );
  }
}

export async function DELETE(request: NextRequest) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }
  const id = request.nextUrl.searchParams.get("id");
  if (!id) {
    return NextResponse.json({ error: "Missing review id." }, { status: 400 });
  }
  const ok = await deleteUserOwnReviewDb(id, user.id);
  if (!ok) {
    return NextResponse.json({ error: "Review not found or not editable." }, { status: 404 });
  }
  return NextResponse.json({ ok: true });
}

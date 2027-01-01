import { NextRequest, NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth-session";
import {
  addReviewReplyDb,
  deleteReviewReplyDb,
  deleteUserOwnReviewDb,
  getUserReviewsOverviewDb,
  updateUserOwnReviewDb,
} from "@/lib/db-repo";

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

export async function PATCH(request: Request) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json(
      { error: "Authentication required." },
      { status: 401, headers: NO_STORE_HEADERS }
    );
  }
  try {
    const body = (await request.json()) as {
      id?: string;
      rating?: number;
      title?: string;
      comment?: string;
    };
    const id = (body.id ?? "").trim();
    const title = (body.title ?? "").trim();
    const comment = (body.comment ?? "").trim();
    const rating = Number(body.rating);

    if (!id || !title || !comment) {
      return NextResponse.json(
        { error: "Review id, title, and comment are required." },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }
    if (!Number.isFinite(rating) || rating < 1 || rating > 5) {
      return NextResponse.json(
        { error: "Rating must be between 1 and 5." },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    const updated = await updateUserOwnReviewDb(id, user.id, {
      rating,
      title,
      comment,
    });
    if (!updated) {
      return NextResponse.json(
        { error: "Review not found or not editable." },
        { status: 404, headers: NO_STORE_HEADERS }
      );
    }
    return NextResponse.json({ review: updated }, { headers: NO_STORE_HEADERS });
  } catch (err) {
    console.error("[account/reviews] Update error:", err);
    return NextResponse.json(
      { error: "Unable to update review." },
      { status: 500, headers: NO_STORE_HEADERS }
    );
  }
}

export async function POST(request: Request) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json(
      { error: "Authentication required." },
      { status: 401, headers: NO_STORE_HEADERS }
    );
  }
  try {
    const body = (await request.json()) as {
      reviewId?: string;
      message?: string;
    };
    const reviewId = (body.reviewId ?? "").trim();
    const message = (body.message ?? "").trim();
    if (!reviewId || !message) {
      return NextResponse.json(
        { error: "Reply message cannot be empty." },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }
    if (message.length > 600) {
      return NextResponse.json(
        { error: "Reply must be 600 characters or fewer." },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    const result = await addReviewReplyDb(reviewId, user, message);
    if (result === "not_found") {
      return NextResponse.json(
        { error: "Review not found." },
        { status: 404, headers: NO_STORE_HEADERS }
      );
    }
    if (result === "forbidden") {
      return NextResponse.json(
        { error: "You cannot reply to this review." },
        { status: 403, headers: NO_STORE_HEADERS }
      );
    }
    return NextResponse.json(result, { status: 201, headers: NO_STORE_HEADERS });
  } catch (err) {
    console.error("[account/reviews] Reply error:", err);
    return NextResponse.json(
      { error: "Unable to post reply." },
      { status: 500, headers: NO_STORE_HEADERS }
    );
  }
}

export async function DELETE(request: NextRequest) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json(
      { error: "Authentication required." },
      { status: 401, headers: NO_STORE_HEADERS }
    );
  }
  const id = request.nextUrl.searchParams.get("id");
  const replyId = request.nextUrl.searchParams.get("replyId");
  if (!id) {
    return NextResponse.json(
      { error: "Missing review id." },
      { status: 400, headers: NO_STORE_HEADERS }
    );
  }

  if (replyId) {
    const ok = await deleteReviewReplyDb(id, replyId, user);
    if (!ok) {
      return NextResponse.json(
        { error: "Reply not found or not editable." },
        { status: 404, headers: NO_STORE_HEADERS }
      );
    }
    return NextResponse.json({ ok: true }, { headers: NO_STORE_HEADERS });
  }

  const ok = await deleteUserOwnReviewDb(id, user.id);
  if (!ok) {
    return NextResponse.json(
      { error: "Review not found or not editable." },
      { status: 404, headers: NO_STORE_HEADERS }
    );
  }
  return NextResponse.json({ ok: true }, { headers: NO_STORE_HEADERS });
}

import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth-session";
import {
  addReviewDb,
  getProductBySlugDb,
  listReviewsByProduct,
  userHasReviewedProductDb,
  userPurchasedProductDb,
} from "@/lib/db-repo";

const NO_STORE_HEADERS = { "Cache-Control": "no-store" };

export async function GET(
  _request: Request,
  context: { params: Promise<{ slug: string }> }
) {
  const { slug } = await context.params;
  const product = await getProductBySlugDb(slug);
  if (!product) {
    return NextResponse.json(
      { error: "Product not found." },
      { status: 404, headers: NO_STORE_HEADERS }
    );
  }

  const [reviews, user] = await Promise.all([
    listReviewsByProduct(slug),
    getSessionUser(),
  ]);

  let eligibility: {
    authenticated: boolean;
    hasPurchased: boolean;
    hasReviewed: boolean;
    canReview: boolean;
  };

  if (!user) {
    eligibility = {
      authenticated: false,
      hasPurchased: false,
      hasReviewed: false,
      canReview: false,
    };
  } else {
    const [hasPurchased, hasReviewed] = await Promise.all([
      userPurchasedProductDb(slug, user.id, user.email),
      userHasReviewedProductDb(slug, user.id),
    ]);
    eligibility = {
      authenticated: true,
      hasPurchased,
      hasReviewed,
      canReview: hasPurchased && !hasReviewed,
    };
  }

  return NextResponse.json(
    { reviews, eligibility },
    { headers: NO_STORE_HEADERS }
  );
}

export async function POST(
  request: Request,
  context: { params: Promise<{ slug: string }> }
) {
  const { slug } = await context.params;
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json(
      { error: "Please sign in to submit a review." },
      { status: 401, headers: NO_STORE_HEADERS }
    );
  }

  const product = await getProductBySlugDb(slug);
  if (!product) {
    return NextResponse.json(
      { error: "Product not found." },
      { status: 404, headers: NO_STORE_HEADERS }
    );
  }

  const hasPurchased = await userPurchasedProductDb(slug, user.id, user.email);
  if (!hasPurchased) {
    return NextResponse.json(
      { error: "Only customers who have purchased this product can leave a review." },
      { status: 403, headers: NO_STORE_HEADERS }
    );
  }

  const alreadyReviewed = await userHasReviewedProductDb(slug, user.id);
  if (alreadyReviewed) {
    return NextResponse.json(
      { error: "You have already reviewed this product." },
      { status: 409, headers: NO_STORE_HEADERS }
    );
  }

  try {
    const body = (await request.json()) as {
      rating?: number;
      title?: string;
      comment?: string;
    };

    const title = (body.title ?? "").trim();
    const comment = (body.comment ?? "").trim();
    const rating = Number(body.rating);

    if (!title || !comment) {
      return NextResponse.json(
        { error: "Review title and comment are required." },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    if (!Number.isFinite(rating) || rating < 1 || rating > 5) {
      return NextResponse.json(
        { error: "Please select a rating between 1 and 5 stars." },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    // Always use authenticated user's profile name — ignore any client-supplied author
    const review = await addReviewDb({
      productSlug: slug,
      userId: user.id,
      author: user.name,
      rating,
      title,
      comment,
      verified: true,
    });

    return NextResponse.json({ review }, { status: 201, headers: NO_STORE_HEADERS });
  } catch {
    return NextResponse.json(
      { error: "Invalid request payload." },
      { status: 400, headers: NO_STORE_HEADERS }
    );
  }
}

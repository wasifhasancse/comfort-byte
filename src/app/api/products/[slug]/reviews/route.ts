import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth-session";
import {
  addReviewDb,
  getProductBySlugDb,
  listReviewsByProduct,
  userPurchasedProductDb,
} from "@/lib/db-repo";

export async function GET(
  _request: Request,
  context: { params: Promise<{ slug: string }> }
) {
  const { slug } = await context.params;
  const product = await getProductBySlugDb(slug);
  if (!product) {
    return NextResponse.json({ error: "Product not found." }, { status: 404 });
  }
  return NextResponse.json({ reviews: await listReviewsByProduct(slug) });
}

export async function POST(
  request: Request,
  context: { params: Promise<{ slug: string }> }
) {
  const { slug } = await context.params;
  const product = await getProductBySlugDb(slug);
  if (!product) {
    return NextResponse.json({ error: "Product not found." }, { status: 404 });
  }

  try {
    const body = (await request.json()) as {
      author?: string;
      rating?: number;
      title?: string;
      comment?: string;
    };

    const user = await getSessionUser();
    const author = (body.author ?? user?.name ?? "").trim();
    const title = (body.title ?? "").trim();
    const comment = (body.comment ?? "").trim();
    const rating = Number(body.rating);

    if (!author || !title || !comment) {
      return NextResponse.json(
        { error: "Name, review title, and comment are required." },
        { status: 400 }
      );
    }

    if (!Number.isFinite(rating) || rating < 1 || rating > 5) {
      return NextResponse.json(
        { error: "Rating must be between 1 and 5." },
        { status: 400 }
      );
    }

    const verified = user
      ? await userPurchasedProductDb(slug, user.id, user.email)
      : false;

    const review = await addReviewDb({
      productSlug: slug,
      userId: user?.id,
      author,
      rating,
      title,
      comment,
      verified,
    });

    return NextResponse.json({ review }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Invalid request payload." }, { status: 400 });
  }
}

import { NextResponse } from "next/server";
import {
  getProductBySlugDb,
  getRelatedProductsDb,
  listReviewsByProduct,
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

  const [related, reviews] = await Promise.all([
    getRelatedProductsDb(product, 3),
    listReviewsByProduct(slug),
  ]);

  return NextResponse.json({ product, related, reviews });
}

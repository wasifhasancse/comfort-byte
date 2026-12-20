import { NextRequest, NextResponse } from "next/server";
import { listProducts } from "@/lib/db-repo";

export async function GET(request: NextRequest) {
  const sp = request.nextUrl.searchParams;
  const minPriceRaw = sp.get("minPrice");
  const maxPriceRaw = sp.get("maxPrice");
  const yearRaw = sp.get("year");

  const products = await listProducts({
    q: sp.get("q") ?? undefined,
    category: sp.get("category") ?? undefined,
    brand: sp.get("brand") ?? undefined,
    collection: sp.get("collection") ?? undefined,
    make: sp.get("make") ?? undefined,
    model: sp.get("model") ?? undefined,
    year: yearRaw ? Number(yearRaw) : undefined,
    deal: sp.get("deal") === "true" || sp.get("deal") === "1",
    featured: sp.get("featured") === "true" || sp.get("featured") === "1",
    bestseller: sp.get("bestseller") === "true" || sp.get("bestseller") === "1",
    minPrice: minPriceRaw ? Number(minPriceRaw) : undefined,
    maxPrice: maxPriceRaw ? Number(maxPriceRaw) : undefined,
    inStock: sp.get("inStock") === "true" || sp.get("inStock") === "1",
    sort: sp.get("sort") ?? undefined,
  });

  const page = Math.max(1, Number(sp.get("page")) || 1);
  const limit = Math.max(1, Math.min(48, Number(sp.get("limit")) || 24));
  const start = (page - 1) * limit;
  const items = products.slice(start, start + limit);

  return NextResponse.json({
    items,
    total: products.length,
    page,
    limit,
    totalPages: Math.max(1, Math.ceil(products.length / limit)),
  });
}

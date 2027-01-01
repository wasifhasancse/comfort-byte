import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth-session";
import {
  createProduct,
  findProductConflictDb,
  listProductCodesDb,
  listProducts,
  type ProductWriteInput,
} from "@/lib/db-repo";
import {
  generateUniqueSku,
  generateUniqueSlug,
  normalizeSku,
  toSlug,
} from "@/lib/product-codes";

export async function GET(request: NextRequest) {
  const auth = await requireAdmin();
  if (auth.errorResponse) return auth.errorResponse;
  const sp = request.nextUrl.searchParams;
  const items = await listProducts({
    q: sp.get("q") ?? undefined,
    category: sp.get("category") ?? undefined,
    brand: sp.get("brand") ?? undefined,
    sort: sp.get("sort") ?? "newest",
  });
  return NextResponse.json({ items });
}

export async function POST(request: Request) {
  const auth = await requireAdmin();
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const body = (await request.json()) as Partial<ProductWriteInput>;
    const name = (body.name ?? "").trim();
    const categorySlug = (body.categorySlug ?? "").trim();
    const brandSlug = (body.brandSlug ?? "").trim();
    const price = Number(body.price);

    if (!name || !categorySlug || !brandSlug || !Number.isFinite(price) || price < 0) {
      return NextResponse.json(
        { error: "Name, category, brand, and a valid price are required." },
        { status: 400 }
      );
    }

    const existingCodes = await listProductCodesDb();
    const rawSlug = (body.slug ?? "").trim();
    const rawSku = (body.sku ?? "").trim();

    const slug = rawSlug
      ? toSlug(rawSlug)
      : generateUniqueSlug(name, existingCodes.slugs);
    const sku = rawSku
      ? normalizeSku(rawSku)
      : generateUniqueSku(brandSlug, categorySlug, name, existingCodes.skus);

    if (!slug || !sku) {
      return NextResponse.json(
        { error: "A valid URL slug and SKU are required." },
        { status: 400 }
      );
    }

    const conflict = await findProductConflictDb({ slug, sku });
    if (conflict) {
      const msg =
        conflict.field === "sku"
          ? `SKU "${sku}" is already used by "${conflict.existingName}". Choose a unique SKU or click Regenerate.`
          : `URL slug "${slug}" is already used by "${conflict.existingName}". Choose a unique slug or click Regenerate.`;
      return NextResponse.json({ error: msg, field: conflict.field }, { status: 409 });
    }

    const product = await createProduct({
      slug,
      name,
      tagline: (body.tagline ?? "").trim(),
      description: (body.description ?? "").trim(),
      highlights: Array.isArray(body.highlights) ? body.highlights.filter(Boolean) : [],
      categorySlug,
      brandSlug,
      oemNumber: (body.oemNumber ?? "").trim(),
      sku,
      price,
      originalPrice:
        body.originalPrice !== undefined && body.originalPrice !== null && Number(body.originalPrice) > 0
          ? Number(body.originalPrice)
          : null,
      stock: Math.max(0, Math.floor(Number(body.stock) || 0)),
      badge: body.badge || null,
      collection: body.collection || null,
      isFeatured: Boolean(body.isFeatured),
      isBestseller: Boolean(body.isBestseller),
      images: Array.isArray(body.images) && body.images.length > 0 ? body.images : ["/images/part-brakes.jpg"],
      featureImage: body.featureImage,
      variants:
        Array.isArray(body.variants) && body.variants.length > 0
          ? body.variants
          : [{ id: "standard", label: "Standard", hex: "#111318" }],
      specs: Array.isArray(body.specs) ? body.specs : [],
      warranty: (body.warranty ?? "2 Years Warranty").trim(),
      weightKg: Number(body.weightKg) || 1,
      fitment: Array.isArray(body.fitment) ? body.fitment : [],
    });

    return NextResponse.json({ product }, { status: 201 });
  } catch (err) {
    const pgCode =
      typeof err === "object" && err !== null && "code" in err
        ? String((err as { code?: unknown }).code)
        : "";
    if (pgCode === "23505") {
      return NextResponse.json(
        { error: "A product with this URL slug or SKU already exists." },
        { status: 409 }
      );
    }
    const msg = err instanceof Error ? err.message : "Failed to create product.";
    return NextResponse.json({ error: msg }, { status: 400 });
  }
}

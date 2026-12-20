import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth-session";
import { deleteProduct, updateProduct, type ProductWriteInput } from "@/lib/db-repo";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdmin();
  if (auth.errorResponse) return auth.errorResponse;
  const { id } = await context.params;

  try {
    const body = (await request.json()) as Partial<ProductWriteInput>;
    const name = (body.name ?? "").trim();
    const slug = (body.slug ?? name)
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "");
    const sku = (body.sku ?? "").trim().toUpperCase();
    const categorySlug = (body.categorySlug ?? "").trim();
    const brandSlug = (body.brandSlug ?? "").trim();
    const price = Number(body.price);

    if (!name || !slug || !sku || !categorySlug || !brandSlug || !Number.isFinite(price) || price < 0) {
      return NextResponse.json(
        { error: "Name, slug, SKU, category, brand, and valid price are required." },
        { status: 400 }
      );
    }

    const updated = await updateProduct(id, {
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

    if (!updated) {
      return NextResponse.json({ error: "Product not found." }, { status: 404 });
    }
    return NextResponse.json({ product: updated });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Failed to update product.";
    return NextResponse.json({ error: msg }, { status: 400 });
  }
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdmin();
  if (auth.errorResponse) return auth.errorResponse;
  const { id } = await context.params;
  const ok = await deleteProduct(id);
  if (!ok) {
    return NextResponse.json({ error: "Product not found." }, { status: 404 });
  }
  return NextResponse.json({ ok: true });
}

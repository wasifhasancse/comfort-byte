import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth-session";
import { deleteCategory, upsertCategory } from "@/lib/db-repo";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ slug: string }> }
) {
  const auth = await requireAdmin();
  if (auth.errorResponse) return auth.errorResponse;
  const { slug: existingSlug } = await context.params;

  try {
    const body = (await request.json()) as {
      slug?: string;
      name?: string;
      description?: string;
      image?: string;
      featured?: boolean;
      sortOrder?: number;
    };

    const name = (body.name ?? "").trim();
    const nextSlug = (body.slug ?? existingSlug)
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "");

    if (!name || !nextSlug) {
      return NextResponse.json({ error: "Name and slug are required." }, { status: 400 });
    }

    const category = await upsertCategory({
      existingSlug,
      slug: nextSlug,
      name,
      description: (body.description ?? "").trim(),
      image: (body.image ?? "/images/part-brakes.jpg").trim() || "/images/part-brakes.jpg",
      featured: Boolean(body.featured),
      sortOrder: Number.isFinite(Number(body.sortOrder)) ? Number(body.sortOrder) : 0,
    });

    return NextResponse.json({ category });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Failed to update category.";
    return NextResponse.json({ error: msg }, { status: 400 });
  }
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ slug: string }> }
) {
  const auth = await requireAdmin();
  if (auth.errorResponse) return auth.errorResponse;
  const { slug } = await context.params;

  try {
    await deleteCategory(slug);
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json(
      { error: "Cannot delete this category because products still belong to it. Reassign or remove those products first." },
      { status: 409 }
    );
  }
}

import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth-session";
import { listCategories, upsertCategory } from "@/lib/db-repo";

export async function GET() {
  const auth = await requireAdmin();
  if (auth.errorResponse) return auth.errorResponse;
  return NextResponse.json({ items: await listCategories() });
}

export async function POST(request: Request) {
  const auth = await requireAdmin();
  if (auth.errorResponse) return auth.errorResponse;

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
    const rawSlug = (body.slug ?? name)
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "");

    if (!name || !rawSlug) {
      return NextResponse.json(
        { error: "Category name and valid slug are required." },
        { status: 400 }
      );
    }

    const category = await upsertCategory({
      slug: rawSlug,
      name,
      description: (body.description ?? "").trim(),
      image: (body.image ?? "/images/part-brakes.jpg").trim() || "/images/part-brakes.jpg",
      featured: Boolean(body.featured),
      sortOrder: Number.isFinite(Number(body.sortOrder)) ? Number(body.sortOrder) : 0,
    });

    return NextResponse.json({ category }, { status: 201 });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Failed to save category.";
    return NextResponse.json({ error: msg }, { status: 400 });
  }
}

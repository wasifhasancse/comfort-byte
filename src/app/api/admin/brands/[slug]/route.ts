import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth-session";
import { deleteBrand, upsertBrand } from "@/lib/db-repo";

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
      country?: string;
      founded?: number;
      specialty?: string;
      description?: string;
    };
    const name = (body.name ?? "").trim();
    const slug = (body.slug ?? existingSlug)
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "");
    if (!name || !slug) {
      return NextResponse.json({ error: "Brand name and slug are required." }, { status: 400 });
    }

    const brand = await upsertBrand({
      existingSlug,
      slug,
      name,
      country: (body.country ?? "").trim(),
      founded: Number(body.founded) || 2000,
      specialty: (body.specialty ?? "").trim(),
      description: (body.description ?? "").trim(),
    });
    return NextResponse.json({ brand });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Failed to update brand.";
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
    await deleteBrand(slug);
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json(
      { error: "Cannot delete this brand while products reference it." },
      { status: 409 }
    );
  }
}

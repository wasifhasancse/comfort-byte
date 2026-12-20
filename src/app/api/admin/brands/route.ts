import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth-session";
import { listBrands, upsertBrand } from "@/lib/db-repo";

export async function GET() {
  const auth = await requireAdmin();
  if (auth.errorResponse) return auth.errorResponse;
  return NextResponse.json({ items: await listBrands() });
}

export async function POST(request: Request) {
  const auth = await requireAdmin();
  if (auth.errorResponse) return auth.errorResponse;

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
    const slug = (body.slug ?? name)
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "");

    if (!name || !slug) {
      return NextResponse.json({ error: "Brand name and slug are required." }, { status: 400 });
    }

    const brand = await upsertBrand({
      slug,
      name,
      country: (body.country ?? "").trim(),
      founded: Number(body.founded) || 2000,
      specialty: (body.specialty ?? "").trim(),
      description: (body.description ?? "").trim(),
    });
    return NextResponse.json({ brand }, { status: 201 });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Failed to save brand.";
    return NextResponse.json({ error: msg }, { status: 400 });
  }
}

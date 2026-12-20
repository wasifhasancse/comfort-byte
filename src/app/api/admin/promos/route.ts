import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth-session";
import { listPromoCodes, upsertPromoCode } from "@/lib/db-repo";

export async function GET() {
  const auth = await requireAdmin();
  if (auth.errorResponse) return auth.errorResponse;
  return NextResponse.json({ items: await listPromoCodes(false) });
}

export async function POST(request: Request) {
  const auth = await requireAdmin();
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const body = (await request.json()) as {
      code?: string;
      label?: string;
      description?: string;
      type?: "percent" | "fixed";
      value?: number;
      minOrder?: number;
      categorySlug?: string | null;
      active?: boolean;
    };

    const code = (body.code ?? "").trim().toUpperCase().replace(/[^A-Z0-9_-]/g, "");
    const label = (body.label ?? "").trim();
    const value = Number(body.value);

    if (!code || !label || !Number.isFinite(value) || value <= 0) {
      return NextResponse.json(
        { error: "Valid promo code, label, and positive value are required." },
        { status: 400 }
      );
    }

    const promo = await upsertPromoCode({
      code,
      label,
      description: (body.description ?? "").trim(),
      type: body.type === "fixed" ? "fixed" : "percent",
      value,
      minOrder: Math.max(0, Number(body.minOrder) || 0),
      categorySlug: body.categorySlug || null,
      active: body.active !== false,
    });

    return NextResponse.json({ promo }, { status: 201 });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Failed to save promo code.";
    return NextResponse.json({ error: msg }, { status: 400 });
  }
}

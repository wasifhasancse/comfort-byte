import { NextResponse } from "next/server";
import { validateCartServerSideDb } from "@/lib/db-repo";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      items?: Array<{
        productId: string;
        quantity: number;
        variantLabel?: string;
        variantHex?: string;
      }>;
      promoCode?: string;
      shippingMethod?: "standard" | "express";
    };

    const items = Array.isArray(body.items) ? body.items : [];
    const shippingMethod = body.shippingMethod === "express" ? "express" : "standard";
    const validated = await validateCartServerSideDb(items, body.promoCode, shippingMethod);

    return NextResponse.json(validated);
  } catch {
    return NextResponse.json({ error: "Invalid cart payload." }, { status: 400 });
  }
}

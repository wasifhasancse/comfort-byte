import { NextResponse } from "next/server";
import { listProducts, listPromoCodes } from "@/lib/db-repo";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { message?: string };
    const text = (body.message ?? "").trim().toLowerCase();

    if (!text) {
      return NextResponse.json({
        reply: "How can I assist you? Ask about shipping, returns, promo codes, fitment, or a part name.",
        links: [
          { label: "Shop All Parts", href: "/shop" },
          { label: "Order Tracking", href: "/support#track-order" },
        ],
      });
    }

    if (text.includes("ship") || text.includes("deliver")) {
      return NextResponse.json({
        reply:
          "Standard shipping is free on orders over £50 and delivers in 2–4 business days. Express delivery (1–2 business days) is £14.99 at checkout.",
        links: [{ label: "Shipping & Returns", href: "/shipping-returns" }],
      });
    }

    if (text.includes("return") || text.includes("refund") || text.includes("warranty")) {
      return NextResponse.json({
        reply:
          "Unused items in original packaging can be returned within 30 days. Most parts carry a 2-year warranty, and AGM batteries include 3-year coverage.",
        links: [{ label: "Support Center", href: "/support" }],
      });
    }

    if (text.includes("promo") || text.includes("coupon") || text.includes("discount") || text.includes("code")) {
      const promos = await listPromoCodes(true);
      const summary = promos.map((c) => `${c.code} (${c.label})`).join(", ");
      return NextResponse.json({
        reply: summary
          ? `Active promo codes you can apply in Cart or Checkout: ${summary}.`
          : "There are currently no active promo codes.",
        links: [{ label: "View Deals", href: "/deals" }],
      });
    }

    if (text.includes("track") || text.includes("order")) {
      return NextResponse.json({
        reply:
          "You can track any order using your order number and email on the Support page, or inside your Account dashboard. Demo order: AI-2026-1001 (demo@aiautomotive.example).",
        links: [{ label: "Track Order", href: "/support#track-order" }],
      });
    }

    const matches = (await listProducts({ q: text })).slice(0, 3);
    if (matches.length > 0) {
      return NextResponse.json({
        reply: `I found ${matches.length} matching part${matches.length > 1 ? "s" : ""} for "${body.message?.trim()}": ${matches.map((m) => `${m.name} (£${m.price.toFixed(2)})`).join(", ")}.`,
        links: matches.map((m) => ({ label: m.name, href: `/products/${m.slug}` })),
      });
    }

    return NextResponse.json({
      reply:
        "I can help with part searches, OEM numbers, delivery estimates, returns, and promo codes. For vehicle-specific technical checks, reach our Manchester desk at +44 161 555 0148.",
      links: [
        { label: "Browse Catalog", href: "/shop" },
        { label: "Contact Support", href: "/contact" },
      ],
    });
  } catch {
    return NextResponse.json({ error: "Invalid request payload." }, { status: 400 });
  }
}

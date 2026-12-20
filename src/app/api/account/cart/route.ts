import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth-session";
import { getUserShoppingStateDb, saveUserCartDb } from "@/lib/db-repo";
import type { CartItemInput } from "@/types";

const NO_STORE_HEADERS = { "Cache-Control": "no-store" };

export async function GET() {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json(
      { error: "Authentication required." },
      { status: 401, headers: NO_STORE_HEADERS }
    );
  }
  try {
    const state = await getUserShoppingStateDb(user.id);
    return NextResponse.json({ cart: state.cart }, { headers: NO_STORE_HEADERS });
  } catch (err) {
    console.error("[account/cart] Read error:", err);
    return NextResponse.json(
      { error: "Unable to load cart." },
      { status: 500, headers: NO_STORE_HEADERS }
    );
  }
}

export async function PUT(request: Request) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json(
      { error: "Authentication required." },
      { status: 401, headers: NO_STORE_HEADERS }
    );
  }
  try {
    const body = (await request.json()) as { items?: CartItemInput[] };
    const items = Array.isArray(body.items) ? body.items : [];
    const saved = await saveUserCartDb(user.id, items);
    return NextResponse.json({ cart: saved }, { headers: NO_STORE_HEADERS });
  } catch (err) {
    console.error("[account/cart] Save error:", err);
    return NextResponse.json(
      { error: "Unable to save cart." },
      { status: 500, headers: NO_STORE_HEADERS }
    );
  }
}

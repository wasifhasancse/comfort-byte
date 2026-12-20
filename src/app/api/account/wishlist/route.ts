import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth-session";
import { getUserShoppingStateDb, saveUserWishlistDb } from "@/lib/db-repo";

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
    return NextResponse.json(
      { wishlist: state.wishlist },
      { headers: NO_STORE_HEADERS }
    );
  } catch (err) {
    console.error("[account/wishlist] Read error:", err);
    return NextResponse.json(
      { error: "Unable to load wishlist." },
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
    const body = (await request.json()) as { items?: string[] };
    const items = Array.isArray(body.items) ? body.items : [];
    const saved = await saveUserWishlistDb(user.id, items);
    return NextResponse.json(
      { wishlist: saved },
      { headers: NO_STORE_HEADERS }
    );
  } catch (err) {
    console.error("[account/wishlist] Save error:", err);
    return NextResponse.json(
      { error: "Unable to save wishlist." },
      { status: 500, headers: NO_STORE_HEADERS }
    );
  }
}

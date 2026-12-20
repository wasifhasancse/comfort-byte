import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth-session";
import { listAllOrdersAdmin } from "@/lib/db-repo";

export async function GET(request: NextRequest) {
  const auth = await requireAdmin();
  if (auth.errorResponse) return auth.errorResponse;
  const sp = request.nextUrl.searchParams;
  const orders = await listAllOrdersAdmin({
    status: sp.get("status") ?? undefined,
    paymentStatus: sp.get("paymentStatus") ?? undefined,
    q: sp.get("q") ?? undefined,
  });
  return NextResponse.json({ items: orders });
}

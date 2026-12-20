import { NextRequest, NextResponse } from "next/server";
import { getGuestOrderNumbers, getSessionUser } from "@/lib/auth-session";
import { getOrderByIdOrNumberDb } from "@/lib/db-repo";
import type { OrderRecord } from "@/types";

const NO_STORE_HEADERS = { "Cache-Control": "no-store" };

function stripAdminOrderFields(order: OrderRecord): OrderRecord {
  const safe = { ...order };
  delete safe.paymentNotes;
  return safe;
}

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const order = await getOrderByIdOrNumberDb(id);
  if (!order) {
    return NextResponse.json(
      { error: "Order not found." },
      { status: 404, headers: NO_STORE_HEADERS }
    );
  }

  const user = await getSessionUser();
  const isAdmin = user?.role === "admin";
  const isOwner =
    Boolean(user) &&
    ((Boolean(order.userId) && order.userId === user!.id) ||
      order.customerEmail.toLowerCase() === user!.email.toLowerCase());

  const emailParam = request.nextUrl.searchParams.get("email")?.trim().toLowerCase();
  const emailMatches =
    Boolean(emailParam) && emailParam === order.customerEmail.toLowerCase();

  const guestOrders = await getGuestOrderNumbers();
  const isGuestOwner = guestOrders.includes(order.orderNumber.toUpperCase());

  if (!isAdmin && !isOwner && !emailMatches && !isGuestOwner) {
    return NextResponse.json(
      { error: "Order not found." },
      { status: 404, headers: NO_STORE_HEADERS }
    );
  }

  const safeOrder = isAdmin ? order : stripAdminOrderFields(order);
  return NextResponse.json({ order: safeOrder }, { headers: NO_STORE_HEADERS });
}

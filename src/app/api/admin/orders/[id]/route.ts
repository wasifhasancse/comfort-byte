import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth-session";
import { updateOrderAdmin } from "@/lib/db-repo";
import type { OrderStatus, PaymentStatus } from "@/types";

const ORDER_STATUSES: OrderStatus[] = [
  "Confirmed",
  "Processing",
  "Shipped",
  "Delivered",
  "Cancelled",
];

const PAYMENT_STATUSES: PaymentStatus[] = ["Pending", "Paid", "Failed", "Refunded"];

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdmin();
  if (auth.errorResponse) return auth.errorResponse;
  const { id } = await context.params;

  try {
    const body = (await request.json()) as {
      status?: string;
      paymentStatus?: string;
      paymentReference?: string;
      paymentNotes?: string;
      estimatedDelivery?: string;
    };

    const status =
      body.status && ORDER_STATUSES.includes(body.status as OrderStatus)
        ? (body.status as OrderStatus)
        : undefined;
    const paymentStatus =
      body.paymentStatus && PAYMENT_STATUSES.includes(body.paymentStatus as PaymentStatus)
        ? (body.paymentStatus as PaymentStatus)
        : undefined;

    const order = await updateOrderAdmin(id, {
      status,
      paymentStatus,
      paymentReference: body.paymentReference,
      paymentNotes: body.paymentNotes,
      estimatedDelivery: body.estimatedDelivery,
    });

    if (!order) {
      return NextResponse.json({ error: "Order not found." }, { status: 404 });
    }
    return NextResponse.json({ order });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Failed to update order.";
    return NextResponse.json({ error: msg }, { status: 400 });
  }
}

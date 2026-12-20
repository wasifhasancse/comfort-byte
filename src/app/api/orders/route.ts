import { NextRequest, NextResponse } from "next/server";
import {
  getGuestOrderNumbers,
  getSessionUser,
  GUEST_ORDERS_COOKIE_NAME,
  sessionCookieOptions,
  signGuestOrdersToken,
} from "@/lib/auth-session";
import {
  createOrderDb,
  getOrderByIdOrNumberDb,
  getOrdersForUserDb,
  validateCartServerSideDb,
} from "@/lib/db-repo";
import type { OrderRecord, ShippingAddress } from "@/types";

const NO_STORE_HEADERS = { "Cache-Control": "no-store" };

function stripAdminOrderFields(order: OrderRecord): OrderRecord {
  const safe = { ...order };
  delete safe.paymentNotes;
  return safe;
}

export async function GET(request: NextRequest) {
  const orderNumber = request.nextUrl.searchParams.get("orderNumber");
  const email = request.nextUrl.searchParams.get("email");

  if (orderNumber && email) {
    const order = await getOrderByIdOrNumberDb(orderNumber);
    if (!order || order.customerEmail.toLowerCase() !== email.trim().toLowerCase()) {
      return NextResponse.json(
        { error: "No matching order found for that number and email." },
        { status: 404, headers: NO_STORE_HEADERS }
      );
    }
    const user = await getSessionUser();
    const payloadOrder =
      user?.role === "admin" ? order : stripAdminOrderFields(order);
    return NextResponse.json({ order: payloadOrder }, { headers: NO_STORE_HEADERS });
  }

  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json(
      { error: "Authentication required." },
      { status: 401, headers: NO_STORE_HEADERS }
    );
  }

  const orders = await getOrdersForUserDb(user.id, user.email);
  const safeOrders =
    user.role === "admin" ? orders : orders.map(stripAdminOrderFields);
  return NextResponse.json({ orders: safeOrders }, { headers: NO_STORE_HEADERS });
}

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
      paymentMethod?: "card" | "bank_transfer" | "cod";
      address?: Partial<ShippingAddress>;
    };

    const address = body.address;
    if (
      !address ||
      !address.fullName?.trim() ||
      !address.email?.trim() ||
      !address.street?.trim() ||
      !address.city?.trim() ||
      !address.postalCode?.trim() ||
      !address.country?.trim()
    ) {
      return NextResponse.json(
        { error: "Please fill in all required shipping fields." },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    const rawItems = Array.isArray(body.items) ? body.items : [];
    const shippingMethod = body.shippingMethod === "express" ? "express" : "standard";
    const paymentMethod =
      body.paymentMethod === "bank_transfer" || body.paymentMethod === "cod"
        ? body.paymentMethod
        : "card";

    const validated = await validateCartServerSideDb(rawItems, body.promoCode, shippingMethod);
    if (validated.items.length === 0) {
      return NextResponse.json(
        { error: "Your cart is empty." },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    const user = await getSessionUser();

    const order = await createOrderDb({
      userId: user?.id,
      customerEmail: address.email.trim().toLowerCase(),
      shippingMethod,
      paymentMethod,
      address: {
        fullName: address.fullName.trim(),
        email: address.email.trim().toLowerCase(),
        phone: (address.phone ?? "").trim(),
        street: address.street.trim(),
        city: address.city.trim(),
        postalCode: address.postalCode.trim(),
        country: address.country.trim(),
      },
      items: validated.items,
      subtotal: validated.subtotal,
      discount: validated.discount,
      promoCode: validated.appliedPromo?.code,
      shipping: validated.shipping,
      tax: validated.tax,
      total: validated.total,
    });

    const responseOrder =
      user?.role === "admin" ? order : stripAdminOrderFields(order);
    const response = NextResponse.json(
      { order: responseOrder },
      { status: 201, headers: NO_STORE_HEADERS }
    );

    // Allow guest buyer to view only their own placed order confirmation receipt
    if (!user) {
      const existing = await getGuestOrderNumbers();
      const token = signGuestOrdersToken([...existing, order.orderNumber]);
      response.cookies.set(GUEST_ORDERS_COOKIE_NAME, token, sessionCookieOptions);
    }

    return response;
  } catch {
    return NextResponse.json(
      { error: "Unable to process order." },
      { status: 400, headers: NO_STORE_HEADERS }
    );
  }
}

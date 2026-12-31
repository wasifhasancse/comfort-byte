import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth-session";
import { getStoreSettings, saveStoreSettings } from "@/lib/db-repo";
import { normalizePhoneNumber, validatePhoneNumber } from "@/lib/validation";
import type { StoreSettings } from "@/types";

export async function GET() {
  const auth = await requireAdmin();
  if (auth.errorResponse) return auth.errorResponse;
  return NextResponse.json({ settings: await getStoreSettings() });
}

export async function PUT(request: Request) {
  const auth = await requireAdmin();
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const body = (await request.json()) as Partial<StoreSettings>;
    const current = await getStoreSettings();
    const nextPhone = body.phone !== undefined ? body.phone : current.phone;
    const phoneErr = validatePhoneNumber(nextPhone, {
      required: true,
      label: "Support phone number",
    });
    if (phoneErr) {
      return NextResponse.json({ error: phoneErr }, { status: 400 });
    }
    const next: StoreSettings = {
      name: (body.name ?? current.name).trim() || current.name,
      tagline: (body.tagline ?? current.tagline).trim(),
      phone: normalizePhoneNumber(nextPhone),
      email: (body.email ?? current.email).trim(),
      address: (body.address ?? current.address).trim(),
      city: (body.city ?? current.city).trim(),
      hours: (body.hours ?? current.hours).trim(),
      freeShippingThreshold: Math.max(0, Number(body.freeShippingThreshold ?? current.freeShippingThreshold)),
      standardShippingCost: Math.max(0, Number(body.standardShippingCost ?? current.standardShippingCost)),
      expressShippingCost: Math.max(0, Number(body.expressShippingCost ?? current.expressShippingCost)),
      taxRate: Math.max(0, Math.min(0.5, Number(body.taxRate ?? current.taxRate))),
    };
    const saved = await saveStoreSettings(next);
    return NextResponse.json({ settings: saved });
  } catch {
    return NextResponse.json({ error: "Failed to save settings." }, { status: 400 });
  }
}

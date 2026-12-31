import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth-session";
import { updateUserProfileDb } from "@/lib/db-repo";
import { normalizePhoneNumber, validatePhoneNumber } from "@/lib/validation";
import type { SavedVehicleItem } from "@/types";

const NO_STORE_HEADERS = { "Cache-Control": "no-store" };

export async function GET() {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json(
      { error: "Authentication required." },
      { status: 401, headers: NO_STORE_HEADERS }
    );
  }
  return NextResponse.json({ user }, { headers: NO_STORE_HEADERS });
}

export async function PATCH(request: Request) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }

  try {
    const body = (await request.json()) as {
      name?: string;
      phone?: string;
      street?: string;
      defaultCity?: string;
      postalCode?: string;
      country?: string;
      savedVehicles?: SavedVehicleItem[];
    };

    const name = body.name?.trim();
    if (body.name !== undefined && !name) {
      return NextResponse.json({ error: "Full name cannot be empty." }, { status: 400 });
    }

    if (body.phone !== undefined) {
      const phoneErr = validatePhoneNumber(body.phone, { required: false });
      if (phoneErr) {
        return NextResponse.json({ error: phoneErr }, { status: 400 });
      }
    }

    let vehicles: SavedVehicleItem[] | undefined;
    if (Array.isArray(body.savedVehicles)) {
      vehicles = body.savedVehicles
        .filter(
          (v) =>
            v &&
            typeof v.make === "string" &&
            v.make.trim().length > 0 &&
            typeof v.model === "string" &&
            v.model.trim().length > 0 &&
            Number.isFinite(Number(v.year))
        )
        .slice(0, 8)
        .map((v) => ({
          make: v.make.trim(),
          model: v.model.trim(),
          year: Number(v.year),
        }));
    }

    const updated = await updateUserProfileDb(user.id, {
      name,
      phone: body.phone !== undefined ? normalizePhoneNumber(body.phone) : undefined,
      street: body.street,
      defaultCity: body.defaultCity,
      postalCode: body.postalCode,
      country: body.country,
      savedVehicles: vehicles,
    });

    if (!updated) {
      return NextResponse.json({ error: "Account not found." }, { status: 404 });
    }
    return NextResponse.json({ user: updated });
  } catch (err) {
    console.error("[profile] Update failed:", err);
    return NextResponse.json(
      { error: "Unable to save profile changes right now." },
      { status: 500 }
    );
  }
}

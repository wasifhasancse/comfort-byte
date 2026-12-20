import { NextRequest, NextResponse } from "next/server";
import { VEHICLE_FITMENT_OPTIONS } from "@/lib/catalog";

export async function GET(request: NextRequest) {
  const make = request.nextUrl.searchParams.get("make");
  const model = request.nextUrl.searchParams.get("model");

  if (!make) {
    return NextResponse.json({
      makes: VEHICLE_FITMENT_OPTIONS.map((v) => v.make),
      data: VEHICLE_FITMENT_OPTIONS,
    });
  }

  const foundMake = VEHICLE_FITMENT_OPTIONS.find(
    (v) => v.make.toLowerCase() === make.toLowerCase()
  );
  if (!foundMake) {
    return NextResponse.json({ models: [], years: [] });
  }

  if (!model) {
    return NextResponse.json({
      make: foundMake.make,
      models: foundMake.models.map((m) => m.model),
    });
  }

  const foundModel = foundMake.models.find(
    (m) => m.model.toLowerCase() === model.toLowerCase()
  );

  return NextResponse.json({
    make: foundMake.make,
    model: foundModel?.model ?? model,
    years: foundModel?.years ?? [],
  });
}

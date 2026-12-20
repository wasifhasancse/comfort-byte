import { NextResponse } from "next/server";
import { connection } from "next/server";
import { listBrands } from "@/lib/db-repo";

export async function GET() {
  await connection();
  const items = await listBrands();
  return NextResponse.json({ items });
}

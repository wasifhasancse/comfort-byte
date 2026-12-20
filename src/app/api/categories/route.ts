import { NextResponse } from "next/server";
import { connection } from "next/server";
import { listCategories } from "@/lib/db-repo";

export async function GET() {
  await connection();
  const items = await listCategories();
  return NextResponse.json({ items });
}

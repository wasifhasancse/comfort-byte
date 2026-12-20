import { NextResponse } from "next/server";
import { connection } from "next/server";
import { listProducts, listPromoCodes } from "@/lib/db-repo";

export async function GET() {
  await connection();
  const [products, promoCodes] = await Promise.all([
    listProducts({ deal: true, sort: "rating" }),
    listPromoCodes(true),
  ]);
  return NextResponse.json({ products, promoCodes });
}

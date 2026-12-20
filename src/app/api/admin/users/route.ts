import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth-session";
import { listUsersAdmin } from "@/lib/db-repo";

export async function GET() {
  const auth = await requireAdmin();
  if (auth.errorResponse) return auth.errorResponse;
  return NextResponse.json({ items: await listUsersAdmin() });
}

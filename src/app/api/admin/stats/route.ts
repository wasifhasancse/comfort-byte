import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth-session";
import { getAdminDashboardStats } from "@/lib/db-repo";

export async function GET() {
  const auth = await requireAdmin();
  if (auth.errorResponse) return auth.errorResponse;
  const stats = await getAdminDashboardStats();
  return NextResponse.json(stats);
}

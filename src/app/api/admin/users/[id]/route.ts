import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth-session";
import { updateUserRoleAdmin } from "@/lib/db-repo";
import type { UserRole } from "@/types";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdmin();
  if (auth.errorResponse) return auth.errorResponse;
  const { id } = await context.params;

  try {
    const body = (await request.json()) as { role?: string };
    const role: UserRole = body.role === "admin" ? "admin" : "customer";

    if (id === auth.user.id && role !== "admin") {
      return NextResponse.json(
        { error: "You cannot remove admin access from your own account." },
        { status: 400 }
      );
    }

    const updated = await updateUserRoleAdmin(id, role);
    if (!updated) {
      return NextResponse.json({ error: "User not found." }, { status: 404 });
    }
    return NextResponse.json({ user: updated });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Failed to update user role.";
    return NextResponse.json({ error: msg }, { status: 400 });
  }
}

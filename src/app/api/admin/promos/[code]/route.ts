import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth-session";
import { deletePromoCode } from "@/lib/db-repo";

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ code: string }> }
) {
  const auth = await requireAdmin();
  if (auth.errorResponse) return auth.errorResponse;
  const { code } = await context.params;
  await deletePromoCode(code);
  return NextResponse.json({ ok: true });
}

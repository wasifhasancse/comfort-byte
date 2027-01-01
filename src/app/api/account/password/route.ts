import { NextResponse } from "next/server";
import { getSessionUser, hashPassword, verifyPassword } from "@/lib/auth-session";
import { findUserByIdDb, updateUserPasswordDb } from "@/lib/db-repo";

const NO_STORE_HEADERS = { "Cache-Control": "no-store" };

export async function POST(request: Request) {
  const sessionUser = await getSessionUser();
  if (!sessionUser) {
    return NextResponse.json(
      { error: "Authentication required." },
      { status: 401, headers: NO_STORE_HEADERS }
    );
  }

  try {
    const body = (await request.json()) as {
      currentPassword?: string;
      newPassword?: string;
      confirmPassword?: string;
    };

    const currentPassword = body.currentPassword ?? "";
    const newPassword = body.newPassword ?? "";
    const confirmPassword = body.confirmPassword ?? "";

    if (!currentPassword || !newPassword) {
      return NextResponse.json(
        { error: "Current password and new password are required." },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    if (newPassword.length < 6) {
      return NextResponse.json(
        { error: "New password must be at least 6 characters." },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    if (confirmPassword && newPassword !== confirmPassword) {
      return NextResponse.json(
        { error: "New passwords do not match." },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    if (currentPassword === newPassword) {
      return NextResponse.json(
        { error: "New password must be different from your current password." },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    const userRecord = await findUserByIdDb(sessionUser.id);
    if (!userRecord || !verifyPassword(currentPassword, userRecord.passwordHash)) {
      return NextResponse.json(
        { error: "Current password is incorrect." },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    await updateUserPasswordDb(sessionUser.id, hashPassword(newPassword));
    return NextResponse.json(
      { ok: true, message: "Password updated." },
      { headers: NO_STORE_HEADERS }
    );
  } catch (err) {
    console.error("[account/password] Error:", err);
    return NextResponse.json(
      { error: "Unable to update password right now." },
      { status: 500, headers: NO_STORE_HEADERS }
    );
  }
}

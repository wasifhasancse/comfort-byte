import { NextResponse } from "next/server";
import {
  hashPassword,
  SESSION_COOKIE_NAME,
  sessionCookieOptions,
  signSessionToken,
} from "@/lib/auth-session";
import { isDatabaseConfigured } from "@/lib/db";
import { createUserDb, findUserByEmailDb, toPublicUser } from "@/lib/db-repo";
import { normalizePhoneNumber, validateEmail, validatePhoneNumber } from "@/lib/validation";

export async function POST(request: Request) {
  if (!isDatabaseConfigured()) {
    return NextResponse.json(
      { error: "Database is not configured. Set DATABASE_URL or DB_URI in .env." },
      { status: 503 }
    );
  }

  let body: {
    name?: string;
    email?: string;
    password?: string;
    phone?: string;
  };

  try {
    body = (await request.json()) as typeof body;
  } catch {
    return NextResponse.json({ error: "Invalid request payload." }, { status: 400 });
  }

  const name = (body.name ?? "").trim();
  const email = (body.email ?? "").trim().toLowerCase();
  const password = body.password ?? "";

  const emailErr = validateEmail(email, true);
  if (!name || emailErr) {
    return NextResponse.json(
      { error: emailErr ?? "Please provide a valid name and email address." },
      { status: 400 }
    );
  }

  const phoneErr = validatePhoneNumber(body.phone, { required: false });
  if (phoneErr) {
    return NextResponse.json({ error: phoneErr }, { status: 400 });
  }

  if (password.length < 6) {
    return NextResponse.json(
      { error: "Password must be at least 6 characters." },
      { status: 400 }
    );
  }

  try {
    if (await findUserByEmailDb(email)) {
      return NextResponse.json(
        { error: "An account with this email already exists." },
        { status: 409 }
      );
    }

    const user = await createUserDb({
      name,
      email,
      passwordHash: hashPassword(password),
      role: "customer",
      phone: body.phone ? normalizePhoneNumber(body.phone) : undefined,
    });

    const token = signSessionToken(user.id);
    const response = NextResponse.json({ user: toPublicUser(user) }, { status: 201 });
    response.cookies.set(SESSION_COOKIE_NAME, token, sessionCookieOptions);
    return response;
  } catch (err) {
    const pgErr = err as { code?: string; message?: string };
    if (pgErr?.code === "23505") {
      return NextResponse.json(
        { error: "An account with this email already exists." },
        { status: 409 }
      );
    }
    if (pgErr?.code === "42P01") {
      return NextResponse.json(
        { error: "Database tables are not initialized. Run node scripts/migrate-seed.mjs." },
        { status: 503 }
      );
    }
    console.error("[register] Database error:", pgErr?.message ?? err);
    return NextResponse.json(
      { error: "Unable to create account right now. Please try again." },
      { status: 500 }
    );
  }
}

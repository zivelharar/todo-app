import { NextResponse } from "next/server";
import { checkPassword, createSession } from "@/lib/auth";
import { errorResponse, readJson } from "@/lib/api";
import { normalizeEmail, usersCollection } from "@/lib/users";

// POST /api/auth/login  { email, password }
export async function POST(request: Request) {
  const body = await readJson(request);
  const email = normalizeEmail(body.email);
  const password = typeof body.password === "string" ? body.password : "";

  const users = await usersCollection();
  const user = email ? await users.findOne({ email }) : null;
  // Same message for "no such user" and "wrong password", so we don't reveal which emails exist
  if (!user || !(await checkPassword(password, user.passwordHash))) {
    return errorResponse("מייל או סיסמה שגויים", 401);
  }

  await createSession(user._id.toString(), user.email);
  return NextResponse.json({ ok: true });
}
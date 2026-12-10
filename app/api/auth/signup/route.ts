import { NextResponse } from "next/server";
import { MongoServerError } from "mongodb";
import { createSession, hashPassword } from "@/lib/auth";
import { errorResponse, readJson } from "@/lib/api";
import { normalizeEmail, usersCollection, validPassword } from "@/lib/users";

// POST /api/auth/signup  { email, password }
export async function POST(request: Request) {
  const body = await readJson(request);
  const email = normalizeEmail(body.email);
  if (!email) return errorResponse("כתובת מייל לא תקינה", 400);
  if (!validPassword(body.password)) return errorResponse("הסיסמה צריכה להכיל לפחות 8 תווים", 400);

  const users = await usersCollection();
  try {
    const result = await users.insertOne({
      email,
      passwordHash: await hashPassword(body.password),
      createdAt: new Date(),
    } as never);
    await createSession(result.insertedId.toString(), email);
    return NextResponse.json({ ok: true }, { status: 201 });
  } catch (err) {
    if (err instanceof MongoServerError && err.code === 11000) {
      return errorResponse("המייל הזה כבר רשום. נסה להתחבר.", 409);
    }
    throw err;
  }
}
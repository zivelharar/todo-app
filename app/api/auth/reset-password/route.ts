import { NextResponse } from "next/server";
import { createSession, hashPassword } from "@/lib/auth";
import { errorResponse, readJson } from "@/lib/api";
import { consumeResetToken } from "@/lib/resetTokens";
import { usersCollection, validPassword } from "@/lib/users";

// POST /api/auth/reset-password  { token, password }
export async function POST(request: Request) {
  const body = await readJson(request);
  if (!validPassword(body.password)) return errorResponse("הסיסמה צריכה להכיל לפחות 8 תווים", 400);
  if (typeof body.token !== "string") return errorResponse("הקישור לא תקין", 400);

  const userId = await consumeResetToken(body.token);
  if (!userId) return errorResponse("הקישור לא תקין או שפג תוקפו. בקש קישור חדש.", 400);

  const users = await usersCollection();
  const user = await users.findOneAndUpdate(
    { _id: userId },
    { $set: { passwordHash: await hashPassword(body.password) } },
    { returnDocument: "after" }
  );
  if (!user) return errorResponse("המשתמש לא נמצא", 404);

  await createSession(user._id.toString(), user.email);
  return NextResponse.json({ ok: true });
}
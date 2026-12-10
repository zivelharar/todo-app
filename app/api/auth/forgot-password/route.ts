import { NextResponse } from "next/server";
import { readJson } from "@/lib/api";
import { sendResetEmail } from "@/lib/mail";
import { createResetToken } from "@/lib/resetTokens";
import { normalizeEmail, usersCollection } from "@/lib/users";

// POST /api/auth/forgot-password  { email }
export async function POST(request: Request) {
  const body = await readJson(request);
  const email = normalizeEmail(body.email);

  if (email) {
    const users = await usersCollection();
    const user = await users.findOne({ email });
    if (user) {
      const token = await createResetToken(user._id);
      const origin = new URL(request.url).origin;
      await sendResetEmail(email, `${origin}/reset-password?token=${token}`);
    }
  }

  // Always the same answer, so nobody can check which emails are registered
  return NextResponse.json({ ok: true });
}
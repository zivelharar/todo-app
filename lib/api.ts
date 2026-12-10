import { NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import { getSession } from "./auth";

export function errorResponse(message: string, status: number) {
  return NextResponse.json({ error: message }, { status });
}

/** Returns the signed-in user's id, or null (the caller should respond with 401). */
export async function currentUserId(): Promise<ObjectId | null> {
  const session = await getSession();
  if (!session || !ObjectId.isValid(session.userId)) return null;
  return new ObjectId(session.userId);
}

export async function readJson(request: Request): Promise<Record<string, unknown>> {
  const body = await request.json().catch(() => null);
  return body && typeof body === "object" ? body : {};
}
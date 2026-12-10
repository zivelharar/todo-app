import { ObjectId } from "mongodb";
import { getDb } from "./mongodb";

export type UserDoc = {
  _id: ObjectId;
  email: string;
  passwordHash: string;
  createdAt: Date;
};

let indexesReady: Promise<unknown> | null = null;

export async function usersCollection() {
  const db = await getDb();
  const col = db.collection<UserDoc>("users");
  // Create indexes once per server process
  indexesReady ??= col.createIndex({ email: 1 }, { unique: true });
  await indexesReady;
  return col;
}

export function normalizeEmail(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const email = value.trim().toLowerCase();
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ? email : null;
}

export function validPassword(value: unknown): value is string {
  return typeof value === "string" && value.length >= 8 && value.length <= 100;
}
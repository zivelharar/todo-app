import { ObjectId, WithId, Document } from "mongodb";
import { getDb } from "./mongodb";

/** Deleted todos stay in the trash this long, then MongoDB removes them automatically. */
export const TRASH_HOURS = 48;

export type Todo = {
  id: string;
  text: string;
  createdAt: string;
  deletedAt: string | null;
};

let indexesReady: Promise<unknown> | null = null;

export async function todosCollection() {
  const db = await getDb();
  const col = db.collection("todos");
  indexesReady ??= Promise.all([
    col.createIndex({ userId: 1, deletedAt: 1, createdAt: 1 }),
    // TTL index: MongoDB deletes a document TRASH_HOURS after its deletedAt date.
    // Documents without deletedAt (active todos) are never touched.
    col.createIndex(
      { deletedAt: 1 },
      { expireAfterSeconds: TRASH_HOURS * 60 * 60, name: "trash_ttl" }
    ),
  ]);
  await indexesReady;
  return col;
}

export function toTodo(doc: WithId<Document>): Todo {
  return {
    id: doc._id.toString(),
    text: doc.text,
    createdAt: new Date(doc.createdAt).toISOString(),
    deletedAt: doc.deletedAt ? new Date(doc.deletedAt).toISOString() : null,
  };
}

export function parseId(id: string): ObjectId | null {
  return ObjectId.isValid(id) ? new ObjectId(id) : null;
}

/** Returns the trimmed text, or null if the body is invalid. */
export function readText(body: unknown): string | null {
  if (!body || typeof body !== "object") return null;
  const text = (body as { text?: unknown }).text;
  if (typeof text !== "string") return null;
  const trimmed = text.trim();
  if (trimmed.length === 0 || trimmed.length > 1000) return null;
  return trimmed;
}
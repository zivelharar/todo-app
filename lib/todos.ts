import { ObjectId, WithId, Document } from "mongodb";
import { getDb } from "./mongodb";

export type Todo = {
  id: string;
  text: string;
  createdAt: string;
};

export async function todosCollection() {
  const db = await getDb();
  return db.collection("todos");
}

export function toTodo(doc: WithId<Document>): Todo {
  return {
    id: doc._id.toString(),
    text: doc.text,
    createdAt: new Date(doc.createdAt).toISOString(),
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
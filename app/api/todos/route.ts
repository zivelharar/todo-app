import { NextResponse } from "next/server";
import { readText, toTodo, todosCollection } from "@/lib/todos";

export const dynamic = "force-dynamic";

// GET /api/todos  -> list all todos
export async function GET() {
  const col = await todosCollection();
  const docs = await col.find().sort({ createdAt: 1 }).toArray();
  return NextResponse.json(docs.map(toTodo));
}

// POST /api/todos  { text }  -> create a todo
export async function POST(request: Request) {
  const text = readText(await request.json().catch(() => null));
  if (!text) {
    return NextResponse.json({ error: "text is required (1-1000 chars)" }, { status: 400 });
  }
  const col = await todosCollection();
  const doc = { text, createdAt: new Date() };
  const result = await col.insertOne(doc);
  return NextResponse.json(toTodo({ _id: result.insertedId, ...doc }), { status: 201 });
}
import { NextResponse } from "next/server";
import { parseId, readText, toTodo, todosCollection } from "@/lib/todos";

type Ctx = { params: Promise<{ id: string }> };

// PUT /api/todos/:id  { text }  -> edit a todo
export async function PUT(request: Request, { params }: Ctx) {
  const _id = parseId((await params).id);
  if (!_id) return NextResponse.json({ error: "invalid id" }, { status: 400 });

  const text = readText(await request.json().catch(() => null));
  if (!text) {
    return NextResponse.json({ error: "text is required (1-1000 chars)" }, { status: 400 });
  }
  const col = await todosCollection();
  const updated = await col.findOneAndUpdate(
    { _id },
    { $set: { text } },
    { returnDocument: "after" }
  );
  if (!updated) return NextResponse.json({ error: "not found" }, { status: 404 });
  return NextResponse.json(toTodo(updated));
}

// DELETE /api/todos/:id  -> delete a todo
export async function DELETE(_request: Request, { params }: Ctx) {
  const _id = parseId((await params).id);
  if (!_id) return NextResponse.json({ error: "invalid id" }, { status: 400 });

  const col = await todosCollection();
  const result = await col.deleteOne({ _id });
  if (result.deletedCount === 0) {
    return NextResponse.json({ error: "not found" }, { status: 404 });
  }
  return new NextResponse(null, { status: 204 });
}
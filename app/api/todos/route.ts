import { NextResponse } from "next/server";
import { currentUserId, errorResponse, readJson } from "@/lib/api";
import { readText, toTodo, todosCollection } from "@/lib/todos";

export const dynamic = "force-dynamic";

// GET /api/todos            -> the user's active todos
// GET /api/todos?view=trash -> the user's deleted todos (trash)
export async function GET(request: Request) {
  const userId = await currentUserId();
  if (!userId) return errorResponse("צריך להתחבר", 401);

  const trash = new URL(request.url).searchParams.get("view") === "trash";
  const col = await todosCollection();
  const docs = await col
    .find({ userId, deletedAt: trash ? { $ne: null } : null })
    .sort(trash ? { deletedAt: -1 } : { createdAt: 1 })
    .toArray();
  return NextResponse.json(docs.map(toTodo));
}

// POST /api/todos  { text }  -> create a todo for the signed-in user
export async function POST(request: Request) {
  const userId = await currentUserId();
  if (!userId) return errorResponse("צריך להתחבר", 401);

  const text = readText(await readJson(request));
  if (!text) return errorResponse("צריך לכתוב טקסט למשימה", 400);

  const col = await todosCollection();
  const doc = { userId, text, createdAt: new Date(), deletedAt: null };
  const result = await col.insertOne(doc);
  return NextResponse.json(toTodo({ _id: result.insertedId, ...doc }), { status: 201 });
}
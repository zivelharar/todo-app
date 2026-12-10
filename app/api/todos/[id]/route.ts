import { NextResponse } from "next/server";
import { currentUserId, errorResponse, readJson } from "@/lib/api";
import { parseId, readText, toTodo, todosCollection } from "@/lib/todos";

type Ctx = { params: Promise<{ id: string }> };

// PUT /api/todos/:id  { text }  -> edit an active todo
export async function PUT(request: Request, { params }: Ctx) {
  const userId = await currentUserId();
  if (!userId) return errorResponse("צריך להתחבר", 401);
  const _id = parseId((await params).id);
  if (!_id) return errorResponse("מזהה לא תקין", 400);

  const text = readText(await readJson(request));
  if (!text) return errorResponse("צריך לכתוב טקסט למשימה", 400);

  const col = await todosCollection();
  const updated = await col.findOneAndUpdate(
    { _id, userId, deletedAt: null },
    { $set: { text } },
    { returnDocument: "after" }
  );
  if (!updated) return errorResponse("המשימה לא נמצאה", 404);
  return NextResponse.json(toTodo(updated));
}

// DELETE /api/todos/:id              -> move to trash (kept for TRASH_HOURS)
// DELETE /api/todos/:id?permanent=1  -> delete forever (only from the trash)
export async function DELETE(request: Request, { params }: Ctx) {
  const userId = await currentUserId();
  if (!userId) return errorResponse("צריך להתחבר", 401);
  const _id = parseId((await params).id);
  if (!_id) return errorResponse("מזהה לא תקין", 400);

  const col = await todosCollection();
  const permanent = new URL(request.url).searchParams.get("permanent") === "1";

  if (permanent) {
    const result = await col.deleteOne({ _id, userId, deletedAt: { $ne: null } });
    if (result.deletedCount === 0) return errorResponse("המשימה לא נמצאה", 404);
    return new NextResponse(null, { status: 204 });
  }

  const updated = await col.findOneAndUpdate(
    { _id, userId, deletedAt: null },
    { $set: { deletedAt: new Date() } },
    { returnDocument: "after" }
  );
  if (!updated) return errorResponse("המשימה לא נמצאה", 404);
  return NextResponse.json(toTodo(updated));
}
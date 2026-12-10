import { NextResponse } from "next/server";
import { currentUserId, errorResponse } from "@/lib/api";
import { parseId, toTodo, todosCollection } from "@/lib/todos";

type Ctx = { params: Promise<{ id: string }> };

// POST /api/todos/:id/restore  -> move a todo back from the trash
export async function POST(_request: Request, { params }: Ctx) {
  const userId = await currentUserId();
  if (!userId) return errorResponse("צריך להתחבר", 401);
  const _id = parseId((await params).id);
  if (!_id) return errorResponse("מזהה לא תקין", 400);

  const col = await todosCollection();
  const restored = await col.findOneAndUpdate(
    { _id, userId, deletedAt: { $ne: null } },
    { $set: { deletedAt: null } },
    { returnDocument: "after" }
  );
  if (!restored) return errorResponse("המשימה לא נמצאה בסל", 404);
  return NextResponse.json(toTodo(restored));
}
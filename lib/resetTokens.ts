import { createHash, randomBytes } from "crypto";
import { ObjectId } from "mongodb";
import { getDb } from "./mongodb";

const TOKEN_MINUTES = 60;

let indexesReady: Promise<unknown> | null = null;

async function resetsCollection() {
  const db = await getDb();
  const col = db.collection("password_resets");
  // TTL index: MongoDB deletes each token once its expiresAt date has passed
  indexesReady ??= Promise.all([
    col.createIndex({ expiresAt: 1 }, { expireAfterSeconds: 0 }),
    col.createIndex({ tokenHash: 1 }, { unique: true }),
  ]);
  await indexesReady;
  return col;
}

// We store only a hash of the token, so a leaked database can't be used to reset passwords
function hashToken(token: string) {
  return createHash("sha256").update(token).digest("hex");
}

export async function createResetToken(userId: ObjectId): Promise<string> {
  const token = randomBytes(32).toString("hex");
  const col = await resetsCollection();
  await col.insertOne({
    userId,
    tokenHash: hashToken(token),
    expiresAt: new Date(Date.now() + TOKEN_MINUTES * 60 * 1000),
  });
  return token;
}

/** Validates the token and deletes all of the user's reset tokens. Returns the user id or null. */
export async function consumeResetToken(token: string): Promise<ObjectId | null> {
  const col = await resetsCollection();
  const doc = await col.findOne({ tokenHash: hashToken(token), expiresAt: { $gt: new Date() } });
  if (!doc) return null;
  await col.deleteMany({ userId: doc.userId });
  return doc.userId as ObjectId;
}
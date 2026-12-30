import "server-only";
import { MongoClient, type Db } from "mongodb";

/*
 * MongoDB connection (Atlas in production). Set MONGODB_URI in Vercel → Settings → Environment Variables.
 * Without it, every database feature switches itself off (the site still builds and the showcase shows
 * only entries from src/content/showcase.ts), so previews and local builds never need a database.
 */

const globalForMongo = globalThis as unknown as { _mongo?: Promise<MongoClient>; _mongoIndexes?: Promise<void> };

export function hasDb(): boolean {
  return Boolean(process.env.MONGODB_URI);
}

export async function getDb(): Promise<Db | null> {
  const uri = process.env.MONGODB_URI;
  if (!uri) return null;
  globalForMongo._mongo ??= new MongoClient(uri, {
    appName: "hozaifamoustafa-portfolio",
    maxPoolSize: 5,
    serverSelectionTimeoutMS: 8000,
  })
    .connect()
    .catch((err) => {
      globalForMongo._mongo = undefined; // let the next request retry
      throw err;
    });
  const db = (await globalForMongo._mongo).db(process.env.MONGODB_DB || "portfolio");
  globalForMongo._mongoIndexes ??= ensureIndexes(db).catch(() => {
    globalForMongo._mongoIndexes = undefined;
  });
  await globalForMongo._mongoIndexes;
  return db;
}

async function ensureIndexes(db: Db) {
  await Promise.all([
    db.collection("submissions").createIndex({ status: 1, createdAt: -1 }),
    db.collection("submissions").createIndex(
      { slug: 1 },
      { unique: true, partialFilterExpression: { slug: { $type: "string" } } },
    ),
    db.collection("submissions").createIndex({ editToken: 1 }, { unique: true, sparse: true }),
    // An uploaded CV that no project claimed deletes itself (see FileDoc).
    db.collection("files").createIndex({ expiresAt: 1 }, { expireAfterSeconds: 0 }),
    db.collection("notes").createIndex({ status: 1, publishedAt: -1 }),
    db.collection("notes").createIndex(
      { slug: 1 },
      { unique: true, partialFilterExpression: { slug: { $type: "string" } } },
    ),
    db.collection("chapters").createIndex({ number: 1 }),
    db.collection("images").createIndex({ noteId: 1 }, { sparse: true }),
    db.collection("messages").createIndex({ createdAt: -1 }),
    db.collection("reviews").createIndex({ status: 1, createdAt: -1 }),
    db.collection("questions").createIndex({ createdAt: -1 }),
    db.collection("roadmaps").createIndex({ createdAt: -1 }),
    db.collection("subscribers").createIndex({ email: 1 }, { unique: true }),
    db.collection("subscribers").createIndex({ token: 1 }, { unique: true }),
    // Chess games between visitors delete themselves three days after the last move.
    db.collection("games").createIndex({ updatedAt: 1 }, { expireAfterSeconds: 3 * 86400 }),
    // Rate-limit counters delete themselves after an hour.
    db.collection("ratelimits").createIndex({ at: 1 }, { expireAfterSeconds: 3600 }),
  ]);
}

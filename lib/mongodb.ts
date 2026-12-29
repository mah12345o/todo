import "server-only";
import { MongoClient } from "mongodb";

// Kept on globalThis so the dev server reuses one connection when files reload
const cache = globalThis as typeof globalThis & { mongo?: { uri: string; client: MongoClient } };

/** The "daily-notebook" database on the MongoDB that MONGO_URI in .env.local points to. */
export function database() {
  const uri = process.env.MONGO_URI;
  if (!uri) throw new Error("MONGO_URI is empty. Add your MongoDB URL in .env.local");
  if (cache.mongo?.uri !== uri) {
    cache.mongo = { uri, client: new MongoClient(uri, { ignoreUndefined: true, serverSelectionTimeoutMS: 8000 }) };
  }
  return cache.mongo.client.db("daily-notebook");
}

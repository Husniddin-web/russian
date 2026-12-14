import "server-only";
import mongoose from "mongoose";
import { env } from "./env";

type Cache = { conn: typeof mongoose | null; promise: Promise<typeof mongoose> | null };

const globalForMongoose = globalThis as unknown as { __mongoose?: Cache };
const cache: Cache = globalForMongoose.__mongoose ?? { conn: null, promise: null };
globalForMongoose.__mongoose = cache;

/** Bitta umumiy MongoDB ulanishi (dev rejimidagi qayta yuklashlarda ham). */
export async function connectDB() {
  if (cache.conn) return cache.conn;
  cache.promise ??= mongoose.connect(env.mongodbUri, { bufferCommands: false });
  try {
    cache.conn = await cache.promise;
    // Eski (bitta foydalanuvchili) indekslarni yangilash: word_1 unique o'rniga user+word.
    await Promise.all(["WordProgress", "Activity"].map((name) => cache.conn!.models[name]?.syncIndexes().catch(() => null)));
  } catch (error) {
    cache.promise = null;
    throw error;
  }
  return cache.conn;
}

import { Pool } from "pg";

// Neon Postgres (or any Postgres) through DATABASE_URL. The pool is created
// lazily so the app can build and serve pages when DATABASE_URL is not set;
// callers check isDatabaseConfigured() first and show a clear message instead
// of crashing.
const globalForDb = globalThis as unknown as { unpackPool?: Pool };

export function isDatabaseConfigured(): boolean {
  return Boolean(process.env.DATABASE_URL?.trim());
}

export function getPool(): Pool {
  if (!isDatabaseConfigured()) {
    throw new Error("DATABASE_URL is not set");
  }
  if (!globalForDb.unpackPool) {
    const pool = new Pool({
      connectionString: process.env.DATABASE_URL,
      max: 5,
    });
    // Idle connection errors (for example Neon suspending) must not crash the process.
    pool.on("error", (err) => {
      console.error("[db] idle client error:", err.message);
    });
    globalForDb.unpackPool = pool;
  }
  return globalForDb.unpackPool;
}

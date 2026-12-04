import "server-only";
import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import * as schema from "./schema";

const databaseUrl = process.env.DATABASE_URL;

if (!databaseUrl) {
  throw new Error("DATABASE_URL is not set");
}

// One connection pool per server process. In development, hot reloads
// re-evaluate this module, so the pool is kept on globalThis to avoid
// opening a new set of connections on every edit.
const globalForDb = globalThis as typeof globalThis & { pgPool?: Pool };

const pool = globalForDb.pgPool ?? new Pool({
    connectionString: databaseUrl,
    max: 10,
    // Fail fast instead of hanging requests when PostgreSQL stops answering.
    connectionTimeoutMillis: 5_000,
    query_timeout: 15_000,
  });
if (process.env.NODE_ENV !== "production") globalForDb.pgPool = pool;

export const db = drizzle(pool, { schema });

import { Pool, type PoolClient, type QueryResult, type QueryResultRow } from "pg";

declare global {
  var __aiAutoPgPool: Pool | undefined;
}

function getConnectionString(): string {
  return (process.env.DATABASE_URL || process.env.DB_URI || "").trim();
}

export function isDatabaseConfigured(): boolean {
  return getConnectionString().length > 0;
}

function getPool(): Pool {
  const connectionString = getConnectionString();
  if (!connectionString) {
    throw new Error("DATABASE_URL (or DB_URI) is not configured.");
  }

  if (!globalThis.__aiAutoPgPool) {
    const isLocal =
      connectionString.includes("localhost") || connectionString.includes("127.0.0.1");

    globalThis.__aiAutoPgPool = new Pool({
      connectionString,
      max: 10,
      idleTimeoutMillis: 30_000,
      connectionTimeoutMillis: 10_000,
      ssl: isLocal ? undefined : { rejectUnauthorized: false },
    });
  }

  return globalThis.__aiAutoPgPool;
}

export async function query<T extends QueryResultRow = QueryResultRow>(
  text: string,
  params?: unknown[]
): Promise<QueryResult<T>> {
  const pool = getPool();
  return pool.query<T>(text, params);
}

export async function withTransaction<T>(
  fn: (client: PoolClient) => Promise<T>
): Promise<T> {
  const client = await getPool().connect();
  try {
    await client.query("BEGIN");
    const result = await fn(client);
    await client.query("COMMIT");
    return result;
  } catch (err) {
    await client.query("ROLLBACK");
    throw err;
  } finally {
    client.release();
  }
}

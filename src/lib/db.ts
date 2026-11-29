import "server-only";
import mysql, { type Pool, type ResultSetHeader, type RowDataPacket } from "mysql2/promise";

// Reuse one pool across hot reloads in development.
const globalForDb = globalThis as unknown as { mysqlPool?: Pool };

function createPool(): Pool {
  return mysql.createPool({
    host: process.env.DB_HOST ?? "127.0.0.1",
    port: Number(process.env.DB_PORT ?? 3306),
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    connectionLimit: 10,
    dateStrings: true, // return DATE/TIMESTAMP as strings so they serialize cleanly to the client
    decimalNumbers: true,
  });
}

export const pool = globalForDb.mysqlPool ?? createPool();
if (process.env.NODE_ENV !== "production") globalForDb.mysqlPool = pool;

type Params = (string | number | boolean | null)[];

/** Run a SELECT and get typed rows back. Always use `?` placeholders for values. */
export async function query<T>(sql: string, params: Params = []): Promise<T[]> {
  const [rows] = await pool.execute<RowDataPacket[]>(sql, params);
  return rows as T[];
}

/** Run an INSERT / UPDATE / DELETE. */
export async function execute(sql: string, params: Params = []): Promise<ResultSetHeader> {
  const [result] = await pool.execute<ResultSetHeader>(sql, params);
  return result;
}

// Creates the database, applies db/schema.sql, and (optionally) loads data.
// Usage: npm run db:setup             -> schema only (keeps existing data)
//        npm run db:setup -- --seed   -> drop tables, recreate, and load data:
//                                        db/accounts.local.json if you have one (your real people,
//                                        git-ignored), otherwise the fictional db/seed.sql
//        npm run db:setup -- --seed --demo -> same, but always the fictional db/seed.sql
//        npm run db:setup -- --fresh  -> drop tables and recreate them empty
import { access, readFile } from "node:fs/promises";
import mysql from "mysql2/promise";

const { DB_HOST = "127.0.0.1", DB_PORT = "3306", DB_USER, DB_PASSWORD = "", DB_NAME } = process.env;

if (!DB_USER || !DB_NAME) {
  console.error("Missing DB_USER or DB_NAME. Copy .env.example to .env.local and fill it in.");
  process.exit(1);
}
if (!/^[A-Za-z0-9_]+$/.test(DB_NAME)) {
  console.error("DB_NAME may only contain letters, numbers, and underscores.");
  process.exit(1);
}

const seed = process.argv.includes("--seed");
const fresh = seed || process.argv.includes("--fresh");
const LOCAL = new URL("../db/accounts.local.json", import.meta.url);
const useLocal = seed && !process.argv.includes("--demo") && (await access(LOCAL).then(() => true, () => false));

const conn = await mysql.createConnection({
  host: DB_HOST,
  port: Number(DB_PORT),
  user: DB_USER,
  password: DB_PASSWORD,
  multipleStatements: true,
});

try {
  await conn.query(`CREATE DATABASE IF NOT EXISTS \`${DB_NAME}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`);
  await conn.query(`USE \`${DB_NAME}\``);

  if (fresh) {
    await conn.query("DROP VIEW IF EXISTS class_roster, student_schedule");
    await conn.query("DROP TABLE IF EXISTS enrollments, classes, courses, students, teachers");
  }

  await conn.query(await readFile(new URL("../db/schema.sql", import.meta.url), "utf8"));
  console.log(`Schema applied to database "${DB_NAME}".`);

  if (seed && !useLocal) {
    await conn.query(await readFile(new URL("../db/seed.sql", import.meta.url), "utf8"));
    const [[counts]] = await conn.query(
      `SELECT (SELECT COUNT(*) FROM teachers) AS teachers, (SELECT COUNT(*) FROM students) AS students,
              (SELECT COUNT(*) FROM classes) AS classes, (SELECT COUNT(*) FROM enrollments) AS enrollments`,
    );
    console.log("Sample data loaded:", counts);
  }
} finally {
  await conn.end();
}

if (useLocal) {
  console.log("Loading db/accounts.local.json (use --demo for the fictional sample data instead).");
  await import("./load-accounts.mjs");
}

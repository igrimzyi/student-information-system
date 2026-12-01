// Creates the accounts (and optional classes) in db/accounts.local.json (git-ignored)
// in the local database. Real people's details live only in that file, never in git.
// Usage: npm run db:accounts          (add to what's there)
//        npm run db:seed              (wipe everything, then load this file; no sample data)
//
// db/accounts.local.json:
//   {
//     "accounts": [{
//       "email": "...", "first_name": "...", "last_name": "...",
//       "roles": ["teacher", "student"],   // either or both
//       "student_number": "...",            // optional; a placeholder is used if missing
//       "password": "..."                   // required: what they log in with
//     }],
//     "classes": [{                          // optional
//       "code": "CSE 4500", "title": "...", "term": "2026-FA", "room": "JB 359",
//       "teacher": "<teacher's email>", "students": ["<student email>", ...]
//     }]
//   }
//   (A plain array of accounts also works.)
//
// Accounts without a password are skipped. Existing accounts and classes are left alone,
// so this is safe to re-run.
import { randomBytes, scrypt } from "node:crypto";
import { readFile } from "node:fs/promises";
import mysql from "mysql2/promise";

const SOURCE = new URL("../db/accounts.local.json", import.meta.url);
const { DB_HOST = "127.0.0.1", DB_PORT = "3306", DB_USER, DB_PASSWORD = "", DB_NAME } = process.env;

if (!DB_USER || !DB_NAME) {
  console.error("Missing DB_USER or DB_NAME. Copy .env.example to .env.local and fill it in.");
  process.exit(1);
}

let source;
try {
  source = JSON.parse(await readFile(SOURCE, "utf8"));
} catch (err) {
  console.error(err.code === "ENOENT" ? "No db/accounts.local.json found. See the comment at the top of this script." : `Could not read db/accounts.local.json: ${err.message}`);
  process.exit(1);
}
const accounts = Array.isArray(source) ? source : source.accounts ?? [];
const classes = Array.isArray(source) ? [] : source.classes ?? [];

// Same format as src/lib/password.ts: "scrypt$<salt hex>$<hash hex>".
function hashPassword(password) {
  const salt = randomBytes(16);
  return new Promise((resolve, reject) =>
    scrypt(password, salt, 64, (err, key) => (err ? reject(err) : resolve(`scrypt$${salt.toString("hex")}$${key.toString("hex")}`))));
}

const conn = await mysql.createConnection({ host: DB_HOST, port: Number(DB_PORT), user: DB_USER, password: DB_PASSWORD, database: DB_NAME });
const created = { teachers: 0, students: 0, classes: 0, enrollments: 0 };
const skipped = { teachers: 0, students: 0, classes: 0 };

try {
  for (const a of accounts) {
    const email = String(a.email ?? "").trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { console.warn("Skipped an account with an invalid email."); continue; }
    const first = String(a.first_name ?? "").trim().slice(0, 100) || "New";
    const last = String(a.last_name ?? "").trim().slice(0, 100) || "User";
    const roles = (a.roles ?? ["student"]).filter(r => r === "teacher" || r === "student");
    const password = typeof a.password === "string" && a.password ? a.password : null;
    if (!password) { console.warn("Skipped an account with no password."); continue; }

    for (const role of roles) {
      const table = role === "teacher" ? "teachers" : "students";
      const [rows] = await conn.execute(`SELECT id FROM ${table} WHERE email = ?`, [email]);
      if (rows.length) { skipped[table]++; continue; }

      const secretHash = await hashPassword(password);
      if (role === "teacher") {
        await conn.execute("INSERT INTO teachers (first_name, last_name, email, password_hash) VALUES (?, ?, ?, ?)", [first, last, email, secretHash]);
      } else {
        const studentNumber = String(a.student_number ?? "").trim().slice(0, 20) || `PENDING-${randomBytes(4).toString("hex")}`;
        await conn.execute(
          "INSERT INTO students (student_number, first_name, last_name, email, password_hash) VALUES (?, ?, ?, ?, ?)",
          [studentNumber, first, last, email, secretHash],
        );
      }
      created[table]++;
    }
  }

  for (const c of classes) {
    const teacherEmail = String(c.teacher ?? "").trim().toLowerCase();
    const [[teacher]] = await conn.execute("SELECT id FROM teachers WHERE email = ?", [teacherEmail]);
    if (!teacher) { console.warn(`Skipped class ${c.code}: its teacher isn't a teacher account.`); continue; }

    const code = String(c.code).trim().replace(/\s+/g, " ").toUpperCase();
    const term = String(c.term).trim().replace(/\s+/g, " ").toUpperCase();
    let [[existing]] = await conn.execute("SELECT id FROM classes WHERE code = ? AND term = ?", [code, term]);
    if (existing) skipped.classes++;
    else {
      const [result] = await conn.execute(
        "INSERT INTO classes (teacher_id, code, title, term, room) VALUES (?, ?, ?, ?, ?)",
        [teacher.id, code, String(c.title).trim(), term, String(c.room ?? "").trim() || null],
      );
      existing = { id: result.insertId };
      created.classes++;
    }
    for (const studentEmail of c.students ?? []) {
      const [result] = await conn.execute(
        `INSERT IGNORE INTO enrollments (class_id, student_id)
         SELECT ?, id FROM students WHERE email = ?`,
        [existing.id, String(studentEmail).trim().toLowerCase()],
      );
      created.enrollments += result.affectedRows;
    }
  }
} finally {
  await conn.end();
}

console.log("Created:", created, "Already existed:", skipped);

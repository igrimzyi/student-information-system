# student-information-system

SIS for Web Application Class. It's a small student information system built with **Next.js 16 (App Router)**, **React 19**, **Tailwind CSS 4**, and **MySQL** (through `mysql2`). The colors and logos are CSUSB's.

## What it will do

- **Teachers** log in, create classes, see the roster of students in each class, and change their grades.
- **Students** log in and see the classes they're enrolled in and their grades.

The login, register, student and teacher pages are connected to the API and MySQL.

## Database

```
teachers 1 ──< classes 1 ──< enrollments >── 1 students
```

| Table | Purpose |
| --- | --- |
| `teachers` | Teacher accounts (email + `password_hash`) |
| `students` | Student accounts. `password_hash` is NULL until the student's account is set up. |
| `classes` | A class a teacher created for one term (`teacher_id` is the owner) |
| `enrollments` | One student in one class, holding that student's `grade`. A class's enrollments are its roster. |

| View | Used for |
| --- | --- |
| `class_roster` | The teacher's roster screen: `WHERE teacher_id = ? AND class_id = ?` |
| `student_schedule` | The student's classes and grades: `WHERE student_id = ?` |

Rules the database enforces:
- A student can't be enrolled in the same class twice.
- Grades must be a letter grade (`A`–`F`, with + and −) or `P`, `NP`, `I`, `W`. NULL means not graded yet.
- A teacher can't be deleted while they still own classes. Deleting a class or a student deletes their enrollments too.

The app still has to check that a teacher only views or grades classes they own (`classes.teacher_id`).

Passwords are stored as `scrypt$<salt hex>$<hash hex>`, made with Node's built-in `crypto.scrypt` (64-byte key). Demo logins are listed at the top of [db/seed.sql](db/seed.sql).

## Getting started

Requires Node 20+ and a running MySQL 8+ server.

```bash
npm install
cp .env.example .env.local   # then edit DB_USER / DB_PASSWORD if needed
npm run db:seed              # creates the `sis` database, tables, views, and data (see below)
npm run dev                  # http://localhost:3000
```

`.env.local` also needs a `SESSION_SECRET` of at least 32 characters (see `.env.example`).

No local MySQL? Run one in Docker, reachable only from your machine, and set `DB_PORT=3308`:

```bash
docker run -d --name sis-mysql -p 127.0.0.1:3308:3306 -v sis-mysql-data:/var/lib/mysql \
  -e MYSQL_ALLOW_EMPTY_PASSWORD=yes -e MYSQL_DATABASE=sis mysql:latest
```

### Accounts for real people (local only)

Real names and emails don't go in `db/seed.sql`. To give teammates accounts in your local database,
list them in `db/accounts.local.json` (git-ignored; format at the top of
[scripts/load-accounts.mjs](scripts/load-accounts.mjs)) and run `npm run db:accounts`.
Each account needs a `password`, which is what that person logs in with; accounts without one are
skipped. The file can also list classes with their teacher and students. Re-running the script skips
anything that already exists.

Once this file exists, `npm run db:seed` wipes the database and loads it instead of the fictional sample
data. `npm run db:seed-demo` always loads the fictional sample data.

| Script | What it does |
| --- | --- |
| `npm run dev` | Start the dev server |
| `npm run build` / `npm start` | Production build and serve |
| `npm run db:setup` | Create the database, tables and views (keeps existing data) |
| `npm run db:seed` | **Drop** everything, recreate it, and load `db/accounts.local.json` if you have one, otherwise the fictional sample data |
| `npm run db:seed-demo` | **Drop** everything, recreate it, and load the fictional sample data |
| `npm run db:fresh` | **Drop** everything and recreate the tables empty |
| `npm run db:accounts` | Create the local-only accounts (and classes) in `db/accounts.local.json` |
| `npm run lint` / `npm run typecheck` | Run ESLint and TypeScript |

## API

All routes take and return JSON. Login sets a signed, HttpOnly session cookie; every other route reads
the user from that cookie, never from the request.

| Route | Who | What |
| --- | --- | --- |
| `POST /api/auth/login` | anyone | `{ email, password, role }` |
| `POST /api/auth/register` | anyone | New account. A sample student with no password yet can set one by entering the student ID on file |
| `POST /api/auth/logout` | anyone | Clears the cookie |
| `GET /api/auth/me` | logged in | The current user |
| `GET /api/courses` | both | Teacher: their classes with roster counts. Student: their classes |
| `POST /api/courses` | teacher | Create a class `{ code, title, term, room }` |
| `GET /api/courses/:id` | teacher | A class they own, its roster, and students who can be added |
| `GET /api/enrollments` | both | Student: their classes and grades. Teacher: `?classId=` roster |
| `POST /api/enrollments` | teacher | Add a student `{ classId, studentId }` to a class they own |
| `PATCH /api/enrollments/:id` | teacher | Set or clear a grade `{ grade }` in a class they own |

## Project layout

```
db/
  schema.sql          tables + views
  seed.sql            fictional demo data and demo logins
scripts/db-setup.mjs  applies schema (+ seed with --seed)
public/brand/         CSUSB logos
src/
  app/layout.tsx      page shell: CSUSB header and footer
  app/globals.css     CSUSB color theme (brand-* and ink Tailwind colors)
  lib/db.ts           MySQL connection pool + query/execute helpers
```

## Notes

- `.env.local` is git-ignored. Keep real credentials out of the repo.
- The seed data is made up. Don't load real student records into a demo database.
- Always pass values to SQL with `?` placeholders, never by building the SQL string.

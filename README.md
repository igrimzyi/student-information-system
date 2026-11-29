# student-information-system

SIS for Web Application Class. It's a small student information system built with **Next.js 16 (App Router)**, **React 19**, **Tailwind CSS 4**, and **MySQL** (through `mysql2`). The colors and logos are CSUSB's.

## What it will do

- **Teachers** log in, create classes, see the roster of students in each class, and change their grades.
- **Students** log in and see the classes they're enrolled in and their grades.

The database schema is done. The pages and API haven't been built yet.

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
npm run db:seed              # creates the `sis` database, tables, views, and fictional sample data
npm run dev                  # http://localhost:3000
```

| Script | What it does |
| --- | --- |
| `npm run dev` | Start the dev server |
| `npm run build` / `npm start` | Production build and serve |
| `npm run db:setup` | Create the database, tables and views (keeps existing data) |
| `npm run db:seed` | **Drop** everything, recreate it, and load sample data |
| `npm run lint` / `npm run typecheck` | Run ESLint and TypeScript |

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

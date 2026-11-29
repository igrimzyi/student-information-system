# student-information-system

SIS for Web Application Class. It's a small student information system built with **Next.js 16 (App Router)**, **React 19**, **Tailwind CSS 4**, and **MySQL** (through `mysql2`).

## Features

- **Dashboard**: totals for students, courses and enrollments, plus active students by grade
- **Students**: search, add, edit, delete, and view each student's enrollments and credits
- **Courses**: list, add, delete, and view a roster for each course
- **Enrollments**: enroll a student in a course for a term, record a final grade, drop a course

## Getting started

Requires Node 20+ and a running MySQL 8+ server.

```bash
npm install
cp .env.example .env.local   # then edit DB_USER / DB_PASSWORD if needed
npm run db:seed              # creates the `sis` database, tables, and fictional sample data
npm run dev                  # http://localhost:3000
```

| Script | What it does |
| --- | --- |
| `npm run dev` | Start the dev server |
| `npm run build` / `npm start` | Production build and serve |
| `npm run db:setup` | Create the database and tables (keeps existing data) |
| `npm run db:seed` | **Drop** the tables, recreate them, and load sample data |
| `npm run lint` / `npm run typecheck` | Run ESLint and TypeScript |

## Project layout

```
db/
  schema.sql          tables: students, courses, enrollments
  seed.sql            fictional demo data
scripts/db-setup.mjs  applies schema (+ seed with --seed)
src/
  lib/
    db.ts             MySQL connection pool + query/execute helpers
    data.ts           read queries used by pages (Server Components)
    actions.ts        Server Actions for create/update/delete
    types.ts          shared row types
  components/         forms, nav, badges
  app/
    page.tsx          dashboard
    students/         list, new, [id], [id]/edit
    courses/          list, [id]
```

## How data flows

- **Reads**: pages are async Server Components. They call functions in `src/lib/data.ts`, which run SQL through the pool in `src/lib/db.ts`. Database code and credentials never reach the browser.
- **Writes**: forms post to Server Actions in `src/lib/actions.ts`. Each action validates the input, runs a parameterized `INSERT`/`UPDATE`/`DELETE`, then calls `revalidatePath` and/or `redirect`.
- **SQL injection**: every value goes through `?` placeholders, never string concatenation.

## Notes

- `.env.local` is git-ignored. Keep real credentials out of the repo.
- The seed data is made up. Don't load real student records into a demo database.

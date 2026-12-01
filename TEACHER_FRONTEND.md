# Step 2: Teacher Frontend

> **Update:** this page is now connected to the real API and MySQL (see the API section of the README). The preview-only behavior described below (fixed sample data, preview links, the browser-tab store) has been removed.

## How to Open

If the original project already runs, you do not need to reinstall dependencies. Merge the new files from this step into the existing project, and replace the modified auth-form.tsx and globals.css.

```bash
npm run dev
```

- Teacher home page: http://localhost:3000/teacher
- Sample class detail: http://localhost:3000/teacher/classes/1
- You can also choose Teacher on the login page and click Open teacher preview at the bottom.

This link is a standalone preview entry and does not mean a login succeeded. The existing registration and login screens are kept.

## Pages and Interactions Implemented

| Page | Features |
| --- | --- |
| Teacher home | Taylor Rivera's class cards, class count, de-duplicated student count, ungraded count |
| Class filtering | Search by class code/title, filter by term |
| Create class | Class code, title, term, optional room; checks for required fields, length, and duplicate class code within the same term |
| Class detail | Class info, student roster, search by name/student ID/email, grade selection and per-row saving |
| Add student | Choose from the existing sample students; students already enrolled are excluded, preventing duplicate enrollment |
| Status messages | Empty class, no search results, invalid class URL, all students already enrolled, save results, storage errors |
| Preview data | Changes are kept within the same browser tab and survive refresh, returning to the home page, and re-entering a class |
| Reset preview | Reset demo data at the bottom of the teacher home page restores all sample classes and grades after confirmation |

Not included: creating student accounts, deleting classes, and dropping students from a class, since these are not decided for this phase.
"Add student" for a teacher means adding an existing student to a class, not creating a new user.
Grades strictly use the letter grades in the existing SQL; Not graded corresponds to NULL.
After changing a grade you must click Save on that row; save before leaving the page or filtering students.

## Sample Data and Storage Scope

- The data comes from the fictional samples in the original repository's db/seed.sql, and the teacher is fixed as Taylor Rivera.
- The teacher home page initially shows CSE 4500 and CSE 3300, 7 distinct students, and 2 enrollment records that have not been graded yet.
- Another teacher's classes are kept in the sample data to simulate the database's global class code/term uniqueness constraint, but are not shown to the current teacher.
- A newly created class has no students; after a student is added, the grade defaults to not graded.
- Original sample grades display as Sample grade; grades saved in this session display the time they were saved.
- Data is stored in the sessionStorage item sis.teacher-preview.v1 and contains only fictional classes/enrollments/grades, never passwords.
- Saved changes are kept across refreshes and page navigation within the same tab; they are cleared when the tab is closed normally and the session ends. If the browser restores the session, the data may be restored too.
- Different tabs are not synchronized in real time.
- If the browser blocks storage or storage is full, a clear message is shown; the page remains usable, but changes may be lost on refresh.
- Exit preview only returns to the login page; it does not delete preview data and is not a backend logout.

This step does not connect to MySQL, add real APIs, or add permission authentication. The teacher identity is fixed for demonstration only, and frontend filtering cannot replace backend permission control.

## File Locations

Added:

| File | Purpose |
| --- | --- |
| src/app/teacher/page.tsx | Teacher home page entry |
| src/app/teacher/classes/[id]/page.tsx | Class detail entry, using Next.js async route params |
| src/components/teacher-dashboard.tsx | Class list, class creation, filtering, and reset |
| src/components/teacher-class.tsx | Student roster, adding students, editing grades |
| src/components/teacher-shared.tsx | Teacher navigation, preview banner, and status messages |
| src/lib/teacher-model.ts | Sample data, field validation, and data operations |
| src/lib/teacher-preview-store.ts | Per-tab data storage and page updates |

Modified:

- src/app/globals.css: appended `teacher-` prefixed styles, keeping the `auth-` styles already confirmed to work.
- src/components/auth-form.tsx: adds an Open teacher preview link only when Teacher is selected on the login page.
- README.md: progress notes updated.

No changes are needed to the database, package.json, or package-lock.json.

## Suggested APIs for the Backend Teammates (Not Yet Implemented)

| Method and path | Purpose / request body |
| --- | --- |
| GET /api/teacher/classes | Return the logged-in teacher's classes, optionally with student count and ungraded count |
| POST /api/teacher/classes | Create a class; send code, title, term, room |
| GET /api/teacher/classes/:id | Return class information |
| GET /api/teacher/classes/:id/enrollments | Return the roster, grades, enrollment_id, and student_id |
| GET /api/teacher/classes/:id/available-students | Return students who are not in this class and may be added |
| POST /api/teacher/classes/:id/enrollments | Add a student; send student_id |
| PATCH /api/teacher/enrollments/:id | Update a grade; send grade (string or null) |

These paths are suggestions; the backend does not have to follow them exactly. They can be adjusted to match the team's API implementation.

When integrating:

1. Replace the fixed PREVIEW_TEACHER with the real login state; the backend must identify the teacher, and a teacher_id sent by the client must not be trusted.
2. Replace the reads and writes in teacher-preview-store with real requests, adding loading states, error messages, protection against duplicate submissions, and retry.
3. Update the page and show "saved" only after the backend responds successfully, keeping the IDs and times returned by the server.
4. Use the student list returned by the database in place of DEMO_STUDENTS.
5. The backend checks class ownership, grade validity, duplicate classes, and duplicate enrollments.
6. The page's exit action should call the real logout API and then redirect to /login.
7. In real mode, remove the preview data persistence and Reset demo data; do not write real student data into this sample store.

## Suggested Local Demo Flow

1. Open /teacher and confirm you see the two sample classes.
2. Click Create class, try an empty form, and confirm the required-field messages appear.
3. Create CSE 4050 / Web Applications / 2026-FA, leaving the room blank.
4. Click Open class on the new class and confirm the roster is empty.
5. Add student → choose Ava Sample → Add to class.
6. In Ava's Grade dropdown choose A-, then click Save.
7. Refresh the page and confirm the student and grade are still there; return to the home page and confirm the student count and ungraded count have been updated.
8. Open Add student again and confirm Ava does not appear in the candidate list.
9. Search for a class/student that does not exist and confirm an empty-state message appears.
10. When the demo is finished, use Reset demo data on the teacher home page to restore the initial data.

## Verification Record and Limitations

18 model checks were run in Node, including the full data flow of create → add student → save grade → restore from serialization, required fields and length boundaries, duplicate classes/enrollments, letter grades and the not-graded state, filtering out other teachers' classes, corrupted stored data, and reset.

Earlier, downloading npm dependencies in this environment returned 403, and there was no usable browser to run the files, so this step did not complete the Next.js build, a full TypeScript type check, or actual browser verification of the pages. Please verify the UI and interactions in your local environment and run npm run lint and npm run build; after the Next.js types are generated, run npm run typecheck.

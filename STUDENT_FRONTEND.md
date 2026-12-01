# Step 3: Student Frontend

> **Update:** this page is now connected to the real API and MySQL (see the API section of the README). The preview-only behavior described below (fixed sample data, preview links, the browser-tab store) has been removed.

## How to Open

If the existing project already runs, merge the src folder from this step into it and replace files with the same name. Dependencies have not changed, so there is no need to reinstall.

```bash
npm run dev
```

- Student home page: http://localhost:3000/student
- The default sample student is Ava Sample (S1001).
- After choosing Student on the login page, Open student preview appears at the bottom.
- A Student preview link has been added to the top of the teacher side, and the student side also has a Teacher preview link at the top, so you can switch between them in the same tab for demonstration.

These are preview entries, not pages reached through a completed real login. The existing behavior of the login and registration forms is unchanged.

## Page Content

- Personal info: name, student ID, email.
- Overview: number of enrolled classes, number of grades received, number awaiting grades. The overview always counts all of the student's classes and does not change with search filters.
- Class cards: code, class title, teacher, term, room, grade, and grade update time.
- Search by code, class title, or teacher name, and filter by term.
- Ungraded shows Not graded, and an unassigned room shows Not assigned.
- Empty-state messages for no enrolled classes, no search results, and an invalid sample student address.
- The student page has no buttons to create classes, add students, edit grades, or save.
- Two-column class cards on wide screens, a single-column layout on narrow screens.

GPA is not calculated: the existing data has no credits or GPA conversion rules. Students enrolling themselves in classes is also not included in this phase.

## Preview Student Switching

The Preview student dropdown at the top of the page switches among the eight fictional students, which makes it easy to demo and check each one's classes.
After a student is selected, the URL becomes something like /student?student=2, and the selected student is kept after a refresh.
Each time you switch students, the previous class search and term filter are cleared.
When you open /student directly or arrive via Student preview from the teacher page, Ava Sample is shown by default.

This is only a demo control and cannot be used as authentication in a real system. Real mode must remove the student selector and identify the student from the backend login session.

## Teacher/Student Linked Demo

Both sides use the same preview data store; there are no two independent sets of grades.

1. In /teacher, open CSE 4500.
2. Change Ava Sample's grade to A- and click Save.
3. Click Student preview at the top of the same page to go to Ava's student home page.
4. Ava's grade for CSE 4500 should show A-, along with the time of this save.
5. In Preview student, choose Ben Example and confirm his CSE 4500 grade is still B.
6. Switch back to the teacher side, create a new class, and add Ava to it.
7. Switch back to the student side; Ava will see this new class, with an initial grade of Not graded.

Please switch via the links within the same browser tab. The preview uses sessionStorage: refreshing keeps saved changes, but different tabs are not synchronized in real time. Closing the browser tab normally ends that session; the browser may also restore the saved data when it restores a session.

Reset demo data on the teacher home page restores the sample classes and grades seen on both sides.
The student page is a read-only view and does not change the teacher side's classes, student rosters, or grades.

## File Changes in This Step

Added:

| File | Purpose |
| --- | --- |
| src/app/student/page.tsx | Student home page entry, including the Suspense boundary needed for URL parameters |
| src/components/student-dashboard.tsx | Student profile, class cards, grades, search/filtering, and sample student switching |
| src/lib/student-model.ts | Reads the student's classes and grades from the shared data and filters the results |

Modified:

- src/app/globals.css: appended `student-` prefixed styles at the end of the file.
- src/components/auth-form.tsx: adds an Open student preview link when the Student role is selected.
- src/components/teacher-shared.tsx: adds a Student preview link to the teacher navigation.
- README.md: project progress updated.

The existing teacher business logic, data storage key, database files, login validation, and dependency versions are all unchanged.

## Suggested Backend Integration (APIs Not Yet Implemented)

We suggest GET /api/student/me to get the logged-in student's profile, and GET /api/student/classes to get classes and grades.
Class records can reuse the fields of the existing SQL student_schedule view:

```json
{
  "class_id": 1,
  "code": "CSE 4500",
  "title": "Web Application Development",
  "term": "2026-FA",
  "room": "JB 359",
  "teacher_name": "Taylor Rivera",
  "grade": "A-",
  "grade_updated_at": "2026-11-30T21:00:00Z"
}
```

grade is returned as null when not yet graded; room and grade_updated_at may be null. We suggest the backend return times as ISO strings with a time zone.

When integrating, the backend obtains student_id from the session; the student parameter in the URL must not be treated as the real identity.
When querying student_schedule in the backend, restrict it to the current student; do not send all students' enrollments and grades to a real student client.

The current demo data is entirely fictional, so the shared preview store contains multiple students and the switcher can view their sample pages. This does not constitute real permission isolation.
During integration, remove the fixed sample data, the role preview links, and the student switcher, and add real loading/failure states and a logout action.

## Verification Record

15 student data-logic checks were run, covering: each student sees only their own enrollments and grades, mapping of names across classes of different teachers, the student view after a teacher changes a grade, other students' grades staying unchanged, a new class appearing only after the student is added to it, the not-graded state, search and term filtering, deserialization restore after refresh, and reading not modifying the shared data.

This environment could not download the project's npm dependencies and has no runnable browser, so this step did not complete the Next.js build, a full TypeScript check, or visual verification in a browser. After running locally, please check switching and the linked behavior between the two roles, and run npm run lint and npm run build; after the Next.js route types are generated, run npm run typecheck.

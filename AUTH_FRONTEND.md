# Step 1: Login and Registration Frontend

> **Update:** this page is now connected to the real API and MySQL (see the API section of the README). The preview-only behavior described below (fixed sample data, preview links, the browser-tab store) has been removed.

## How to Run

Open the project root (the folder containing package.json) in VS Code, then open a Terminal:

```bash
npm install
npm run dev
```

Visit http://localhost:3000 — the home page redirects to /login.
The registration page is at http://localhost:3000/register .
These pages do not access the database yet, so previewing them does not require starting MySQL, configuring a database password, or running db:seed.
You need to install the project dependencies and use the Node.js version the project requires; the original README specifies Node 20+.
The pages keep the original project's online Google Fonts configuration, so the first run may need an internet connection to download the fonts.

## What Was Done in This Step

- Login page: student/teacher role selection, email, password.
- Registration page: role, first name, last name, email, password, and confirm password.
- Only students must enter a Student ID; the teacher form does not show this field.
- Validation for required fields, email format, field length, and matching passwords.
- Registration passwords are tentatively 8–128 characters. This is the frontend's suggested rule for this step and needs to be agreed with the backend.
- Login does not enforce the minimum password length used at registration, so existing accounts are not blocked from logging in.
- Show/hide password, per-field error messages, and focus moves to the first invalid input after submission.
- The login and registration pages link to each other; on narrow screens the layout switches to a single column.
- Keeps the CSUSB header, footer, blue-and-black color scheme, and the existing button and input styles.

## Current Scope and Limitations

This is a frontend preview. Clicking the button validates the form; if validation passes, the page clearly states that no account has been created and no login has taken place.
No login/registration request is sent, and no password is stored, no accounts are simulated, and no login state is created.
Login failure messages (e.g. wrong password), duplicate-email messages, and the in-flight loading state will be completed when the API is connected.
Redirecting to the student/teacher home page after a real login will also be wired up later, once those pages and the authentication API exist.

## File List

| File | Purpose |
| --- | --- |
| src/app/page.tsx | Home page, redirects to the login page |
| src/app/login/page.tsx | Login page entry |
| src/app/register/page.tsx | Registration page entry |
| src/components/auth-form.tsx | Form and interactions shared by both pages |
| src/app/globals.css | Existing global styles, plus login/registration layout styles prefixed with `auth-` |
| src/lib/auth-validation.ts | Form validation, field reading, and the suggested request body |

This style fix requires replacing src/components/auth-form.tsx and src/app/globals.css.
The old src/components/auth.module.css is no longer used and can be deleted.
The existing layout, database code, and dependency versions do not need to be replaced. The README changes only update the progress notes.
If teammates have modified globals.css since, please merge the `auth-` styles at the end of the file and keep your teammates' other changes.

Reason for the fix: screenshots from an actual run showed that the global styles worked, but the module styles for login and registration did not take effect.
These styles have now been merged into the existing globals.css, with an `auth-` prefix to avoid class-name collisions with other pages.
The screenshots alone are not enough to determine the exact reason the CSS Modules failed.

## Backend Integration (Suggested Design, Not Yet Implemented)

POST /api/auth/login:

```json
{
  "role": "student",
  "email": "ava.sample@example.edu",
  "password": "entered password"
}
```

POST /api/auth/register:

```json
{
  "role": "student",
  "first_name": "Ava",
  "last_name": "Sample",
  "student_number": "S1001",
  "email": "ava.sample@example.edu",
  "password": "entered password"
}
```

Teacher registration uses `role: "teacher"` and omits `student_number`.
`authPayload(mode, values)` already provides the request-body conversion; it omits the confirm-password field and, for teachers, the student number.
Names, student number, and email are trimmed of leading and trailing whitespace; the password is kept as entered.

Suggested API responses:

- Successful login: HTTP 200, `{"user":{"id":1,"role":"student"}}`, with the backend setting an HttpOnly session cookie.
- Successful registration: HTTP 201, `{"message":"Account created"}`; the frontend clears the password and guides the user to log in.
- Failure: a non-2xx status with `{"message":"A user-friendly error"}`; never show raw SQL or stack-trace errors to the user.
- Post-login redirection is based on the role returned by the backend, not on the role selected in the frontend, which must not be used as the basis for authorization.

Search for BACKEND HANDOFF in auth-form.tsx to find where the submission logic should be connected.
When integrating, add an in-flight state, protection against duplicate submissions, network error handling, and timeout handling.
Do not show "Account created" before registration actually succeeds, and do not enter protected pages before authentication actually succeeds.

The backend must re-validate input, handle password hashing, check for duplicate emails/student numbers, verify role permissions, and maintain login state.
Whether teacher registration requires approval or has restrictions is for the team to decide; choosing "teacher" in the frontend cannot by itself be the basis for authorization.
The team also needs to decide how existing students whose password_hash is NULL can set a password; accounts must not be claimed based on email alone.

## Verification Record

Form validation and the request body were checked by running them in Node, covering student/teacher registration, blank input, email format, password matching, length boundaries, and that the request body does not include the confirm-password field.

In the current delivery environment, downloading npm dependencies returned 403, so the Next.js build, a full type check, and browser verification could not be completed. Please run and check locally:

1. npm install, then npm run dev.
2. / redirects to /login; the login/registration links switch between the two pages.
3. Submitting an empty form shows error messages and the first invalid input receives focus.
4. Selecting Teacher on the registration page hides the Student ID; selecting Student requires it.
5. An invalid email, a short password, or mismatched passwords do not pass validation.
6. Show/Hide toggles password visibility and does not submit the form.
7. A valid form shows only the preview validation result and does not claim that login or registration succeeded.
8. Resize the browser and check the single-column layout and inputs on narrow screens.
9. npm run lint and npm run build; after generating the Next.js route types, run npm run typecheck.

The full report and the PPT have not been modified; this step only covers the login and registration frontend.

Style fix check: all 24 `auth-` class names have matching global CSS selectors, the original global styles are preserved, and the form validation logic was not changed. This environment has no usable browser, so no actual visual verification of the pages was performed.

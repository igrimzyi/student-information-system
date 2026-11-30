"use client";

import Link from "next/link";
import { useRef, useState, type FormEvent } from "react";
import { readAuthValues, validateAuth, type AuthErrors, type AuthMode, type Role } from "@/lib/auth-validation";

export default function AuthForm({ mode }: { mode: AuthMode }) {
  const isRegister = mode === "register";
  const [role, setRole] = useState<Role>("student");
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState<AuthErrors>({});
  const [message, setMessage] = useState("");
  const formRef = useRef<HTMLFormElement>(null);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const values = readAuthValues(event.currentTarget);
    const nextErrors = validateAuth(mode, values);
    setErrors(nextErrors);
    setMessage("");
    const firstError = Object.keys(nextErrors)[0];
    if (firstError) {
      requestAnimationFrame(() => {
        formRef.current?.querySelector<HTMLElement>(`[name="${firstError}"]`)?.focus();
      });
      return;
    }

    // BACKEND HANDOFF: replace this preview message with a request using
    // authPayload(mode, values). See AUTH_FRONTEND.md for the proposed contract.
    // Do not store passwords in localStorage or simulate a successful login.
    setMessage(isRegister
      ? "Form checks passed. This preview has not created an account."
      : "Form checks passed. This preview has not checked your credentials or signed you in.");
  }

  function clearFeedback(event: FormEvent<HTMLFormElement>) {
    const target = event.target as HTMLInputElement;
    setMessage("");
    setErrors((current) => ({
      ...current,
      [target.name]: undefined,
      ...(target.name === "password" ? { confirm_password: undefined } : {}),
    }));
  }

  function errorFor(field: keyof AuthErrors) {
    return errors[field]
      ? <p className="auth-error" id={`${field}-error`}>{errors[field]}</p>
      : null;
  }

  return (
    <div className="auth-shell">
      <aside className="auth-intro" aria-label="About the student information system">
        <p className="auth-eyebrow">CSUSB · STUDENT INFORMATION SYSTEM</p>
        <h2>Your campus. <br />One place.</h2>
        <p className="auth-introText">Stay connected to your classes and academic progress.</p>
        <div className="auth-feature">
          <span className="auth-featureNumber" aria-hidden="true">01</span>
          <div><h3>For students</h3><p>Find your enrolled classes and check your grades.</p></div>
        </div>
        <div className="auth-feature">
          <span className="auth-featureNumber" aria-hidden="true">02</span>
          <div><h3>For teachers</h3><p>Manage your classes, student rosters, and grades.</p></div>
        </div>
        <p className="auth-introFooter">Go Yotes!</p>
      </aside>

      <section className="auth-formPanel" aria-labelledby="auth-title">
        <nav className="auth-tabs" aria-label="Account access">
          <Link href="/login" aria-current={!isRegister ? "page" : undefined}>Log in</Link>
          <Link href="/register" aria-current={isRegister ? "page" : undefined}>Register</Link>
        </nav>
        <h1 id="auth-title" className="page-title">{isRegister ? "Create your account" : "Welcome back"}</h1>
        <p className="auth-subtitle">{isRegister ? "Choose your role and enter your details." : "Choose your role to get started."}</p>
        <p className="auth-preview"><strong>Preview only.</strong> Account creation and sign-in are not connected yet.</p>

        <form ref={formRef} onSubmit={submit} onInput={clearFeedback} noValidate>
          <fieldset className="auth-roleGroup">
            <legend className="label">{isRegister ? "Register as" : "Log in as"}</legend>
            <div className="auth-roleOptions">
              {(["student", "teacher"] as const).map((option) => (
                <label key={option} className="auth-roleOption">
                  <input type="radio" name="role" value={option} checked={role === option}
                    onChange={() => { setRole(option); setErrors({}); setMessage(""); }} />
                  <span>{option === "student" ? "Student" : "Teacher"}</span>
                </label>
              ))}
            </div>
            {errorFor("role")}
          </fieldset>

          {isRegister && <>
            <div className="auth-nameRow">
              <div className="auth-field">
                <label className="label" htmlFor="first_name">First name</label>
                <input className="input" id="first_name" name="first_name" autoComplete="given-name" maxLength={100} required
                  aria-invalid={!!errors.first_name} aria-describedby={errors.first_name ? "first_name-error" : undefined} />
                {errorFor("first_name")}
              </div>
              <div className="auth-field">
                <label className="label" htmlFor="last_name">Last name</label>
                <input className="input" id="last_name" name="last_name" autoComplete="family-name" maxLength={100} required
                  aria-invalid={!!errors.last_name} aria-describedby={errors.last_name ? "last_name-error" : undefined} />
                {errorFor("last_name")}
              </div>
            </div>
            {role === "student" && <div className="auth-field">
              <label className="label" htmlFor="student_number">Student ID</label>
              <input className="input" id="student_number" name="student_number" autoComplete="off" maxLength={20} required
                aria-invalid={!!errors.student_number} aria-describedby={errors.student_number ? "student_number-error" : undefined} />
              {errorFor("student_number")}
            </div>}
          </>}

          <div className="auth-field">
            <label className="label" htmlFor="email">Email address</label>
            <input className="input" id="email" name="email" type="email" autoComplete="username" autoCapitalize="none" spellCheck={false}
              placeholder="you@example.edu" maxLength={255} required
              aria-invalid={!!errors.email} aria-describedby={errors.email ? "email-error" : undefined} />
            {errorFor("email")}
          </div>

          <div className="auth-field">
            <label className="label" htmlFor="password">Password</label>
            <div className="auth-passwordRow">
              <input className="input" id="password" name="password" type={showPassword ? "text" : "password"}
                autoComplete={isRegister ? "new-password" : "current-password"} required
                aria-invalid={!!errors.password}
                aria-describedby={[isRegister ? "password-help" : "", errors.password ? "password-error" : ""].filter(Boolean).join(" ") || undefined} />
              <button className="auth-showPassword" type="button" aria-controls={isRegister ? "password confirm_password" : "password"}
                aria-label={showPassword ? "Hide password" : "Show password"} aria-pressed={showPassword}
                onClick={() => setShowPassword(!showPassword)}>{showPassword ? "Hide" : "Show"}</button>
            </div>
            {isRegister && <p className="auth-help" id="password-help">Use 8–128 characters.</p>}
            {errorFor("password")}
          </div>

          {isRegister && <div className="auth-field">
            <label className="label" htmlFor="confirm_password">Confirm password</label>
            <input className="input" id="confirm_password" name="confirm_password" type={showPassword ? "text" : "password"}
              autoComplete="new-password" required aria-invalid={!!errors.confirm_password}
              aria-describedby={errors.confirm_password ? "confirm_password-error" : undefined} />
            {errorFor("confirm_password")}
          </div>}

          {Object.values(errors).some(Boolean) && <p role="alert" className="auth-errorSummary">Please check the highlighted fields.</p>}
          <div role="status" aria-live="polite" aria-atomic="true">
            {message && <p className="auth-feedback">{message}</p>}
          </div>
          <button className={`btn auth-submit`} type="submit">{isRegister ? "Create account" : "Log in"}</button>
          <p className="auth-switchPage">
            {isRegister ? "Already have an account? " : "New to the system? "}
            <Link className="link" href={isRegister ? "/login" : "/register"}>{isRegister ? "Log in" : "Create an account"}</Link>
          </p>
          {!isRegister && <p className="auth-switchPage">
            <Link className="link" href={role === "teacher" ? "/teacher" : "/student"}>
              {role === "teacher" ? "Open teacher preview" : "Open student preview"}
            </Link>
          </p>}
        </form>
      </section>
    </div>
  );
}

// Frontend checks only. The backend must validate these values again.
export type AuthMode = "login" | "register";
export type Role = "student" | "teacher";
export type AuthValues = {
  role: string;
  first_name: string;
  last_name: string;
  student_number: string;
  email: string;
  password: string;
  confirm_password: string;
};
export type AuthErrors = Partial<Record<keyof AuthValues, string>>;

export function readAuthValues(form: HTMLFormElement): AuthValues {
  const data = new FormData(form);
  const text = (key: string) => String(data.get(key) ?? "");
  return {
    role: text("role"),
    first_name: text("first_name").trim(),
    last_name: text("last_name").trim(),
    student_number: text("student_number").trim(),
    email: text("email").trim(),
    // Do not trim passwords: spaces can be intentional.
    password: text("password"),
    confirm_password: text("confirm_password"),
  };
}

export function validateAuth(mode: AuthMode, values: AuthValues): AuthErrors {
  const errors: AuthErrors = {};
  if (values.role !== "student" && values.role !== "teacher") {
    errors.role = "Choose Student or Teacher.";
  }
  if (mode === "register") {
    if (!values.first_name.trim()) errors.first_name = "Enter your first name.";
    else if (values.first_name.length > 100) errors.first_name = "Use 100 characters or fewer.";
    if (!values.last_name.trim()) errors.last_name = "Enter your last name.";
    else if (values.last_name.length > 100) errors.last_name = "Use 100 characters or fewer.";
    if (values.role === "student") {
      if (!values.student_number.trim()) errors.student_number = "Enter your student ID.";
      else if (values.student_number.length > 20) errors.student_number = "Use 20 characters or fewer.";
    }
  }
  if (!values.email.trim()) errors.email = "Enter your email address.";
  else if (values.email.length > 255 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim())) {
    errors.email = "Enter a valid email address.";
  }
  if (!values.password) errors.password = "Enter your password.";
  else if (mode === "register" && (values.password.length < 8 || values.password.length > 128)) {
    errors.password = "Use between 8 and 128 characters.";
  }
  if (mode === "register") {
    if (!values.confirm_password) errors.confirm_password = "Confirm your password.";
    else if (values.password !== values.confirm_password) errors.confirm_password = "Passwords do not match.";
  }
  return errors;
}

// Request body for POST /api/auth/login or /api/auth/register. Never send confirm_password.
export function authPayload(mode: AuthMode, values: AuthValues) {
  const login = { role: values.role, email: values.email.trim(), password: values.password };
  if (mode === "login") return login;
  return {
    ...login,
    first_name: values.first_name.trim(),
    last_name: values.last_name.trim(),
    ...(values.role === "student" ? { student_number: values.student_number.trim() } : {}),
  };
}

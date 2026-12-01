/** The logged-in account (GET /api/auth/me). */
export type CurrentUser = {
  id: number;
  role: "teacher" | "student";
  first_name: string;
  last_name: string;
  email: string;
  student_number?: string;
};

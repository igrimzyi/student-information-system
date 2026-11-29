-- Student Information System schema (MySQL 8+)
-- Run with: npm run db:setup   (or npm run db:seed to reset with sample data)
--
--   teachers 1 ──< classes 1 ──< enrollments >── 1 students
--
-- * A teacher logs in, creates classes, and sees who is enrolled in them.
-- * An enrollment is one student in one class: it holds that student's grade.
--   A class's enrollments are its roster; a student's enrollments are their schedule.
-- * A teacher may only view or change grades in classes they own
--   (classes.teacher_id), which the API must check on every request.

-- ---------------------------------------------------------------------------
-- Teachers: the people who log in to manage classes and grades.
-- password_hash format: "scrypt$<salt hex>$<hash hex>" (Node's built-in crypto.scrypt,
-- 64-byte key). Never store plain-text passwords.
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS teachers (
  id            INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  first_name    VARCHAR(100) NOT NULL,
  last_name     VARCHAR(100) NOT NULL,
  email         VARCHAR(255) NOT NULL UNIQUE,  -- login name
  password_hash VARCHAR(255) NOT NULL,
  created_at    TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at    TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- ---------------------------------------------------------------------------
-- Students: can log in to see their own classes and grades.
-- password_hash is NULL until the student's account is set up.
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS students (
  id             INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  student_number VARCHAR(20)  NOT NULL UNIQUE,
  first_name     VARCHAR(100) NOT NULL,
  last_name      VARCHAR(100) NOT NULL,
  email          VARCHAR(255) NOT NULL UNIQUE,  -- login name
  password_hash  VARCHAR(255),
  created_at     TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at     TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_students_name (last_name, first_name)
);

-- ---------------------------------------------------------------------------
-- Classes: created by a teacher for one term. The same course code can be
-- offered again in a later term as a new row.
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS classes (
  id          INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  teacher_id  INT UNSIGNED NOT NULL,
  code        VARCHAR(20)  NOT NULL,           -- e.g. CSE 4500
  title       VARCHAR(150) NOT NULL,
  term        VARCHAR(20)  NOT NULL,           -- e.g. 2026-FA
  room        VARCHAR(50),
  created_at  TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at  TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  -- A teacher can't be deleted while they still own classes.
  CONSTRAINT fk_classes_teacher FOREIGN KEY (teacher_id) REFERENCES teachers (id) ON DELETE RESTRICT,
  CONSTRAINT uq_class_code_term UNIQUE (code, term),
  INDEX idx_classes_teacher (teacher_id, term)
);

-- ---------------------------------------------------------------------------
-- Enrollments: the roster. One row = one student in one class, with their grade.
-- grade is NULL until the teacher enters one.
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS enrollments (
  id               INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  class_id         INT UNSIGNED NOT NULL,
  student_id       INT UNSIGNED NOT NULL,
  grade            VARCHAR(2),
  grade_updated_at TIMESTAMP NULL,
  enrolled_at      TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_enrollments_class   FOREIGN KEY (class_id)   REFERENCES classes (id)  ON DELETE CASCADE,
  CONSTRAINT fk_enrollments_student FOREIGN KEY (student_id) REFERENCES students (id) ON DELETE CASCADE,
  -- A student can only be enrolled in a class once.
  CONSTRAINT uq_enrollment UNIQUE (class_id, student_id),
  CONSTRAINT chk_grade CHECK (
    grade IS NULL OR grade IN ('A', 'A-', 'B+', 'B', 'B-', 'C+', 'C', 'C-', 'D+', 'D', 'D-', 'F', 'P', 'NP', 'I', 'W')
  ),
  INDEX idx_enrollments_student (student_id)
);

-- ---------------------------------------------------------------------------
-- Views for the two main screens. Filter them with WHERE.
-- ---------------------------------------------------------------------------

-- Teacher's view of a class: WHERE teacher_id = ? AND class_id = ?
CREATE OR REPLACE VIEW class_roster AS
SELECT
  c.id             AS class_id,
  c.teacher_id,
  c.code,
  c.title,
  c.term,
  e.id             AS enrollment_id,
  s.id             AS student_id,
  s.student_number,
  s.first_name,
  s.last_name,
  e.grade,
  e.grade_updated_at
FROM classes c
JOIN enrollments e ON e.class_id = c.id
JOIN students s    ON s.id = e.student_id;

-- Student's view of their classes and grades: WHERE student_id = ?
CREATE OR REPLACE VIEW student_schedule AS
SELECT
  e.student_id,
  c.id          AS class_id,
  c.code,
  c.title,
  c.term,
  c.room,
  CONCAT(t.first_name, ' ', t.last_name) AS teacher_name,
  e.grade,
  e.grade_updated_at
FROM enrollments e
JOIN classes c  ON c.id = e.class_id
JOIN teachers t ON t.id = c.teacher_id;

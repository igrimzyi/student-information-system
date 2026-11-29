-- Student Information System schema (MySQL 8+)
-- Run with: npm run db:setup

CREATE TABLE IF NOT EXISTS students (
  id             INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  student_number VARCHAR(20)  NOT NULL UNIQUE,
  first_name     VARCHAR(100) NOT NULL,
  last_name      VARCHAR(100) NOT NULL,
  email          VARCHAR(255)          UNIQUE,
  date_of_birth  DATE,
  grade_level    TINYINT UNSIGNED NOT NULL,
  status         ENUM('active', 'inactive', 'graduated') NOT NULL DEFAULT 'active',
  created_at     TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at     TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT chk_grade_level CHECK (grade_level BETWEEN 0 AND 12),
  INDEX idx_students_name (last_name, first_name)
);

CREATE TABLE IF NOT EXISTS courses (
  id         INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  code       VARCHAR(20)  NOT NULL UNIQUE,
  title      VARCHAR(150) NOT NULL,
  room       VARCHAR(50),
  credits    DECIMAL(3, 1) NOT NULL DEFAULT 1.0,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS enrollments (
  id          INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  student_id  INT UNSIGNED NOT NULL,
  course_id   INT UNSIGNED NOT NULL,
  term        VARCHAR(20)  NOT NULL,
  final_grade VARCHAR(2),
  created_at  TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_enrollments_student FOREIGN KEY (student_id) REFERENCES students (id) ON DELETE CASCADE,
  CONSTRAINT fk_enrollments_course  FOREIGN KEY (course_id)  REFERENCES courses (id)  ON DELETE CASCADE,
  CONSTRAINT uq_enrollment UNIQUE (student_id, course_id, term)
);

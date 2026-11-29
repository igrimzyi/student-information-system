-- Fictional sample data for demos. Do not load real student records here.

INSERT INTO students (student_number, first_name, last_name, email, date_of_birth, grade_level, status) VALUES
  ('S1001', 'Ava',    'Sample',  'ava.sample@example.edu',    '2009-03-14', 11, 'active'),
  ('S1002', 'Ben',    'Example', 'ben.example@example.edu',   '2010-07-02', 10, 'active'),
  ('S1003', 'Cara',   'Demo',    'cara.demo@example.edu',     '2008-11-21', 12, 'active'),
  ('S1004', 'Dev',    'Testson', 'dev.testson@example.edu',   '2011-01-30',  9, 'active'),
  ('S1005', 'Elle',   'Mock',    'elle.mock@example.edu',     '2009-09-09', 11, 'active'),
  ('S1006', 'Finn',   'Placeholder', 'finn.p@example.edu',    '2007-05-17', 12, 'graduated'),
  ('S1007', 'Gia',    'Fixture', 'gia.fixture@example.edu',   '2010-12-03', 10, 'inactive'),
  ('S1008', 'Hugo',   'Stub',    'hugo.stub@example.edu',     '2011-04-25',  9, 'active');

INSERT INTO courses (code, title, room, credits) VALUES
  ('MATH201', 'Algebra II',            'Room 204', 1.0),
  ('ENG101',  'English Composition',   'Room 112', 1.0),
  ('BIO110',  'Biology',               'Lab 3',    1.0),
  ('HIST150', 'World History',         'Room 118', 1.0),
  ('CS100',   'Intro to Web Development', 'Lab 1', 0.5);

INSERT INTO enrollments (student_id, course_id, term, final_grade)
SELECT s.id, c.id, '2026-FA', NULL
FROM students s
JOIN courses c ON c.code IN ('MATH201', 'ENG101', 'CS100')
WHERE s.status = 'active';

INSERT INTO enrollments (student_id, course_id, term, final_grade)
SELECT s.id, c.id, '2026-SP', g.grade
FROM (SELECT 'S1001' AS num, 'BIO110' AS code, 'A' AS grade
      UNION ALL SELECT 'S1002', 'HIST150', 'B+'
      UNION ALL SELECT 'S1003', 'BIO110',  'A-'
      UNION ALL SELECT 'S1005', 'HIST150', 'B') g
JOIN students s ON s.student_number = g.num
JOIN courses  c ON c.code = g.code;

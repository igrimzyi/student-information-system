-- Fictional sample data for demos. Do not load real student records here.
-- Class codes and titles are real CSE courses from the CSUSB Computer Science BS catalog; people are made up.
--
-- Demo logins (all use the password: coyote2026)
--   Teachers: t.rivera@example.edu, j.okafor@example.edu
--   Students: ava.sample@example.edu, ben.example@example.edu,
--             cara.demo@example.edu, dev.testson@example.edu
--   The other students have no password yet (password_hash is NULL).

INSERT INTO teachers (first_name, last_name, email, password_hash) VALUES
  ('Taylor', 'Rivera', 't.rivera@example.edu', 'scrypt$a8657d4f501de2dc9499c70f2a658c6e$1fb7afb396da2e2ab65abe3d562f787a98061abcf3e7a4d1521039a9e818d4ac21bb4ce9cdeb0d63bf7d6c8dd5936def6c456aa0b100371f9f450947c93754d3'),
  ('Jordan', 'Okafor', 'j.okafor@example.edu', 'scrypt$522ad1e2ff89a2e1c3f88cece4002761$2591843b6927cd4d249cc9862d344e4d8e69c630806b4c355155076f738ad32862f9e8badf519b3fb247788f12326c6a542dc244b4d4b95c0f7596a0d08c4cf3');

INSERT INTO students (student_number, first_name, last_name, email, password_hash) VALUES
  ('S1001', 'Ava',  'Sample',      'ava.sample@example.edu',  'scrypt$f95424ed1b253f12d0b3b41dd0c0e98e$28c833b30745e29ead83d34b5b888a17b2a54f37166e90e6b15b3031d5bcff97c32722deabc6b2c111a37cf1df1421f6791cbfb68c69175235e08041863de06f'),
  ('S1002', 'Ben',  'Example',     'ben.example@example.edu', 'scrypt$f4a5786b186cc02c4e5c7425d9bc7d6e$75bd28bbabefd5ace2b8ad089dea30883baf8efefd4d5d5ace4ebc384af8a3caca2c0727c5cc3db9b1dbc72f844f198019946e8408e6c78bcafab7e11c87a1dd'),
  ('S1003', 'Cara', 'Demo',        'cara.demo@example.edu',   'scrypt$ec472e52b6ce90d3d7a1901a60214083$366af5d0177a9336ad08d7b52e69cd1a5b7da81b99066539c28abef0400b6e0c76e897750598f9b78993dbba7e514069c5a8c1be2ce04af7a37c99a21e73c9bf'),
  ('S1004', 'Dev',  'Testson',     'dev.testson@example.edu', 'scrypt$05532142d42ff06a5c60e4e0faa28135$9b99ca01bc6f9aede43cef5921d68fbf1feff4e65a0528b91aaa61c87226cc18ee612e22014099e07b33fac3220bd0f2dd842dbe63a93dcf2be99067b6942be1'),
  ('S1005', 'Elle', 'Mock',        'elle.mock@example.edu',   NULL),
  ('S1006', 'Finn', 'Placeholder', 'finn.p@example.edu',      NULL),
  ('S1007', 'Gia',  'Fixture',     'gia.fixture@example.edu', NULL),
  ('S1008', 'Hugo', 'Stub',        'hugo.stub@example.edu',   NULL);

INSERT INTO classes (teacher_id, code, title, term, room)
SELECT t.id, c.code, c.title, c.term, c.room
FROM (SELECT 't.rivera@example.edu' AS email, 'CSE 4550' AS code, 'Software Engineering' AS title, '2026-FA' AS term, 'JB 359' AS room
      UNION ALL SELECT 't.rivera@example.edu', 'CSE 5720', 'Database Systems',         '2026-FA', 'JB 102'
      UNION ALL SELECT 'j.okafor@example.edu', 'CSE 2010', 'Computer Science I',    '2026-FA', 'JB 264'
      UNION ALL SELECT 'j.okafor@example.edu', 'CSE 2020',  'Computer Science II',  '2026-FA', 'UH 041') c
JOIN teachers t ON t.email = c.email;

-- Roster: (student, class, grade). NULL grade = not graded yet.
INSERT INTO enrollments (student_id, class_id, grade, grade_updated_at)
SELECT s.id, c.id, r.grade, IF(r.grade IS NULL, NULL, CURRENT_TIMESTAMP)
FROM (SELECT 'S1001' AS num, 'CSE 4550' AS code, 'A' AS grade
      UNION ALL SELECT 'S1001', 'CSE 5720',  'B+'
      UNION ALL SELECT 'S1001', 'CSE 2010', NULL
      UNION ALL SELECT 'S1002', 'CSE 4550',  'B'
      UNION ALL SELECT 'S1002', 'CSE 2020',  'A-'
      UNION ALL SELECT 'S1003', 'CSE 4550',  NULL
      UNION ALL SELECT 'S1003', 'CSE 5720',  'A'
      UNION ALL SELECT 'S1003', 'CSE 2010', 'C+'
      UNION ALL SELECT 'S1004', 'CSE 4550',  'B-'
      UNION ALL SELECT 'S1004', 'CSE 2020',  NULL
      UNION ALL SELECT 'S1005', 'CSE 5720',  NULL
      UNION ALL SELECT 'S1005', 'CSE 2010', 'B'
      UNION ALL SELECT 'S1006', 'CSE 4550',  'A-'
      UNION ALL SELECT 'S1006', 'CSE 2020',  'B+'
      UNION ALL SELECT 'S1007', 'CSE 2010', NULL
      UNION ALL SELECT 'S1008', 'CSE 5720',  'C'
      UNION ALL SELECT 'S1008', 'CSE 2020',  'A') r
JOIN students s ON s.student_number = r.num
JOIN classes  c ON c.code = r.code AND c.term = '2026-FA';

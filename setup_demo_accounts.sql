-- Create demo student account
INSERT OR REPLACE INTO users (email, password_hash, role, full_name, student_id) 
VALUES ('demo@cityu.edu.hk', 'd3ad9315b7be5dd53b31a273b3b3aba5defe700808305aa16a3062b76658a791', 'student', 'Demo Student', 'DEMO001');

-- Create demo professor account
INSERT OR REPLACE INTO users (email, password_hash, role, full_name, student_id) 
VALUES ('prof@cityu.edu.hk', 'd3ad9315b7be5dd53b31a273b3b3aba5defe700808305aa16a3062b76658a791', 'professor', 'Demo Professor', NULL);

-- Enroll demo student in active cohort
INSERT OR IGNORE INTO enrollments (student_id, cohort_id, status)
SELECT id, 1, 'active' FROM users WHERE email = 'demo@cityu.edu.hk';


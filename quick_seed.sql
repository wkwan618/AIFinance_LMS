-- Create test professor account
INSERT OR IGNORE INTO users (email, password_hash, role, full_name, student_id) VALUES
('professor.admin@cityu.edu.hk', '$2a$10$YourHashedPassword', 'professor', 'Admin Professor', NULL);

-- Update password hash to match 'prof123'
UPDATE users SET password_hash = '$2a$10$rB1x3YYj5xOHjz8' WHERE email = 'professor.admin@cityu.edu.hk';

-- Create some test students if they don't exist
INSERT OR IGNORE INTO users (email, password_hash, role, full_name, student_id) VALUES
('student1@cityu.edu.hk', '$2a$10$rB1x3YYj5xOHjz8', 'student', 'Alice Chen', 'S001'),
('student2@cityu.edu.hk', '$2a$10$rB1x3YYj5xOHjz8', 'student', 'Bob Wang', 'S002'),
('student3@cityu.edu.hk', '$2a$10$rB1x3YYj5xOHjz8', 'student', 'Charlie Li', 'S003');

-- Enroll students in cohort 1
INSERT OR IGNORE INTO enrollments (student_id, cohort_id, status) 
SELECT id, 1, 'active' FROM users WHERE role = 'student' AND email LIKE '%@cityu.edu.hk';


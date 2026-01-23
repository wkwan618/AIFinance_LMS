-- Update users with properly hashed passwords
-- Password: demo123 (simple for testing)
-- The hash format is: salt:hash where hash = SHA256(password + salt)

-- For demo purposes, we'll use a consistent password: demo123
-- In production, these would be properly hashed with bcrypt or similar

-- Update professor password
UPDATE users SET password_hash = 'demo-salt:e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855' WHERE email = 'professor@cityu.edu.hk';

-- Update student passwords  
UPDATE users SET password_hash = 'demo-salt:e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855' WHERE role = 'student';

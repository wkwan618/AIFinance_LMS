-- Add AI grading support to assignments and submissions

-- Add AI grading configuration to assignments table
ALTER TABLE assignments ADD COLUMN ai_grading_enabled BOOLEAN DEFAULT 0;
ALTER TABLE assignments ADD COLUMN ai_grading_mode TEXT CHECK(ai_grading_mode IN ('auto', 'assisted', 'suggestions')) DEFAULT 'assisted';
ALTER TABLE assignments ADD COLUMN ai_grading_prompt TEXT;
ALTER TABLE assignments ADD COLUMN rubric_json TEXT; -- JSON array of rubric criteria
ALTER TABLE assignments ADD COLUMN require_professor_review BOOLEAN DEFAULT 1;

-- Add AI grading results to submissions table
ALTER TABLE submissions ADD COLUMN ai_grade REAL;
ALTER TABLE submissions ADD COLUMN ai_feedback TEXT; -- JSON with detailed AI feedback
ALTER TABLE submissions ADD COLUMN ai_graded_at DATETIME;
ALTER TABLE submissions ADD COLUMN ai_confidence REAL; -- 0.0 to 1.0
ALTER TABLE submissions ADD COLUMN final_grade REAL; -- Professor's final grade (overrides ai_grade)
ALTER TABLE submissions ADD COLUMN professor_comments TEXT;

-- Create table for submission files (multiple files per submission)
CREATE TABLE IF NOT EXISTS submission_files (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  submission_id INTEGER NOT NULL,
  file_name TEXT NOT NULL,
  file_type TEXT,
  file_size INTEGER,
  r2_key TEXT NOT NULL,
  uploaded_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (submission_id) REFERENCES submissions(id) ON DELETE CASCADE
);

-- Create index for faster queries
CREATE INDEX IF NOT EXISTS idx_submissions_status ON submissions(status);
CREATE INDEX IF NOT EXISTS idx_submissions_assignment ON submissions(assignment_id);
CREATE INDEX IF NOT EXISTS idx_submission_files_submission ON submission_files(submission_id);

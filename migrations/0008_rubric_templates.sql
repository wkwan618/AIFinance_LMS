-- Add rubric_templates table for saving reusable grading rubrics

CREATE TABLE IF NOT EXISTS rubric_templates (
  id SERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT,
  prompt_text TEXT NOT NULL,
  is_default BOOLEAN DEFAULT false,
  created_by INTEGER NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_rubric_templates_default ON rubric_templates(is_default);
CREATE INDEX IF NOT EXISTS idx_rubric_templates_created_by ON rubric_templates(created_by);

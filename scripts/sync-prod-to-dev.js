// =============================================================================
// Prod → Dev Database Sync (Activity Data)
// =============================================================================
// Pulls student activity data from the production database into dev.
//
// HOW TO RUN: Ask the agent "sync activity data from production"
// The agent runs this logic via its executeSql callback (the only way to
// access the production database from the dev environment).
//
// What gets synced FROM PROD (student activity):
//   users (upsert - updates passwords/last_login, preserves photos)
//   enrollments, progress, questions, question_replies,
//   announcement_reads, feedback, email_log, attendance,
//   submissions, submission_files
//
// What stays in DEV (professor content):
//   lessons, lesson_materials, assignments, cohorts, announcements,
//   rubric_templates, attendance_sessions, email_templates
//
// Full workflow:
//   1. Ask agent: "sync activity data from production" (runs this sync)
//   2. Build new content in dev (lessons, assignments, etc.)
//   3. Dev now has everything (content + student activity)
//   4. Delete prod DB, redeploy → prod gets fresh copy from dev
// =============================================================================

// --- Sync logic (runs in code_execution sandbox via executeSql callback) ---

const ACTIVITY_TABLES = [
  'users',              // smart upsert: updates activity fields, preserves photos
  'enrollments',        // student enrollment records
  'progress',           // lesson progress tracking
  'questions',          // student Q&A questions
  'feedback',           // student feedback
  'email_log',          // sent email history
  'announcement_reads', // which announcements students have read
  'attendance',         // attendance records
  'submissions',        // assignment submissions
  'question_replies',   // Q&A replies
  'submission_files',   // uploaded submission files
];

// Users table: upsert approach (update activity fields, preserve photo_data)
// Activity fields updated: password_hash, last_login, is_active, notes
// Photo fields preserved: photo_data, photo_mime (too large for SQL transfer)

// Other tables: truncate dev + insert all rows from prod
// Uses row_to_json() for reliable data transfer, batched for performance

// BYTEA columns (photo_data in users, file_data in lesson_materials)
// are NOT transferred — they exist in dev from the original setup and
// don't change in production.

// Serial sequences are reset to max(id)+1 after each table sync.

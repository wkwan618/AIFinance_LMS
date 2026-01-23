// Database utility functions for Finance Course LMS

import type { User, Cohort, Lesson, Assignment, Bindings } from '../types';

/**
 * Get user by email
 */
export async function getUserByEmail(db: D1Database, email: string): Promise<User | null> {
  const result = await db.prepare('SELECT * FROM users WHERE email = ? AND is_active = 1')
    .bind(email)
    .first<User>();
  return result || null;
}

/**
 * Get user by ID
 */
export async function getUserById(db: D1Database, id: number): Promise<User | null> {
  const result = await db.prepare('SELECT * FROM users WHERE id = ? AND is_active = 1')
    .bind(id)
    .first<User>();
  return result || null;
}

/**
 * Create new user
 */
export async function createUser(
  db: D1Database,
  email: string,
  passwordHash: string,
  role: string,
  fullName: string,
  studentId: string | null = null
): Promise<number> {
  const result = await db.prepare(
    'INSERT INTO users (email, password_hash, role, full_name, student_id) VALUES (?, ?, ?, ?, ?)'
  ).bind(email, passwordHash, role, fullName, studentId).run();
  
  return result.meta.last_row_id as number;
}

/**
 * Get active cohorts
 */
export async function getActiveCohorts(db: D1Database): Promise<Cohort[]> {
  const result = await db.prepare('SELECT * FROM cohorts WHERE is_active = 1 ORDER BY year DESC')
    .all<Cohort>();
  return result.results || [];
}

/**
 * Get cohort by ID
 */
export async function getCohortById(db: D1Database, id: number): Promise<Cohort | null> {
  const result = await db.prepare('SELECT * FROM cohorts WHERE id = ?')
    .bind(id)
    .first<Cohort>();
  return result || null;
}

/**
 * Get student's active enrollment
 */
export async function getStudentEnrollment(db: D1Database, studentId: number): Promise<any> {
  const result = await db.prepare(`
    SELECT e.*, c.name as cohort_name, c.year
    FROM enrollments e
    JOIN cohorts c ON e.cohort_id = c.id
    WHERE e.student_id = ? AND e.status = 'active' AND c.is_active = 1
    LIMIT 1
  `).bind(studentId).first();
  return result || null;
}

/**
 * Enroll student in cohort
 */
export async function enrollStudent(db: D1Database, studentId: number, cohortId: number): Promise<void> {
  await db.prepare('INSERT INTO enrollments (student_id, cohort_id, status) VALUES (?, ?, ?)')
    .bind(studentId, cohortId, 'active')
    .run();
}

/**
 * Get all published lessons
 */
export async function getPublishedLessons(db: D1Database): Promise<Lesson[]> {
  const result = await db.prepare(
    'SELECT * FROM lessons WHERE is_published = 1 ORDER BY order_index, lesson_number'
  ).all<Lesson>();
  return result.results || [];
}

/**
 * Get lesson by ID
 */
export async function getLessonById(db: D1Database, id: number): Promise<Lesson | null> {
  const result = await db.prepare('SELECT * FROM lessons WHERE id = ?')
    .bind(id)
    .first<Lesson>();
  return result || null;
}

/**
 * Get assignments for cohort
 */
export async function getAssignmentsByCohort(db: D1Database, cohortId: number): Promise<Assignment[]> {
  const result = await db.prepare(`
    SELECT a.*, l.title as lesson_title, l.lesson_number
    FROM assignments a
    LEFT JOIN lessons l ON a.lesson_id = l.id
    WHERE a.cohort_id = ?
    ORDER BY a.due_date ASC
  `).bind(cohortId).all<Assignment>();
  return result.results || [];
}

/**
 * Get student's attendance rate
 */
export async function getStudentAttendanceRate(db: D1Database, studentId: number, cohortId: number): Promise<number> {
  const result = await db.prepare(`
    SELECT 
      COUNT(*) as total,
      SUM(CASE WHEN status = 'present' THEN 1 ELSE 0 END) as present
    FROM attendance
    WHERE student_id = ? AND cohort_id = ?
  `).bind(studentId, cohortId).first<{ total: number; present: number }>();
  
  if (!result || result.total === 0) return 0;
  return Math.round((result.present / result.total) * 100);
}

/**
 * Get student's progress stats
 */
export async function getStudentProgress(db: D1Database, studentId: number): Promise<{ total: number; completed: number }> {
  const result = await db.prepare(`
    SELECT 
      COUNT(*) as total,
      SUM(CASE WHEN status = 'completed' THEN 1 ELSE 0 END) as completed
    FROM progress
    WHERE student_id = ?
  `).bind(studentId).first<{ total: number; completed: number }>();
  
  return result || { total: 0, completed: 0 };
}

/**
 * Record attendance
 */
export async function recordAttendance(
  db: D1Database,
  studentId: number,
  cohortId: number,
  lessonId: number | null,
  status: string,
  recordedBy: number,
  notes: string | null = null
): Promise<void> {
  await db.prepare(`
    INSERT INTO attendance (student_id, cohort_id, lesson_id, attendance_date, status, check_in_time, recorded_by, notes)
    VALUES (?, ?, ?, DATE('now'), ?, DATETIME('now'), ?, ?)
  `).bind(studentId, cohortId, lessonId, status, recordedBy, notes).run();
}

/**
 * Get cohort statistics
 */
export async function getCohortStats(db: D1Database, cohortId: number): Promise<any> {
  const students = await db.prepare('SELECT COUNT(*) as count FROM enrollments WHERE cohort_id = ? AND status = "active"')
    .bind(cohortId).first<{ count: number }>();
  
  const avgAttendance = await db.prepare(`
    SELECT AVG(rate) as avg_rate FROM (
      SELECT 
        student_id,
        (SUM(CASE WHEN status = 'present' THEN 1.0 ELSE 0 END) / COUNT(*)) * 100 as rate
      FROM attendance
      WHERE cohort_id = ?
      GROUP BY student_id
    )
  `).bind(cohortId).first<{ avg_rate: number }>();
  
  return {
    totalStudents: students?.count || 0,
    averageAttendance: Math.round(avgAttendance?.avg_rate || 0)
  };
}

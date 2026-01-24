import type { User, Cohort, Lesson, Assignment } from '../types';
import { query, queryOne, execute } from './pg';

export async function getUserByEmail(email: string): Promise<User | null> {
  return queryOne<User>('SELECT * FROM users WHERE email = $1 AND is_active = true', [email]);
}

export async function getUserById(id: number): Promise<User | null> {
  return queryOne<User>('SELECT * FROM users WHERE id = $1 AND is_active = true', [id]);
}

export async function createUser(
  email: string,
  passwordHash: string,
  role: string,
  fullName: string,
  studentId: string | null = null
): Promise<number> {
  const result = await execute(
    'INSERT INTO users (email, password_hash, role, full_name, student_id) VALUES ($1, $2, $3, $4, $5)',
    [email, passwordHash, role, fullName, studentId]
  );
  return result.insertedId!;
}

export async function getActiveCohorts(): Promise<Cohort[]> {
  return query<Cohort>('SELECT * FROM cohorts WHERE is_active = true ORDER BY year DESC');
}

export async function getCohortById(id: number): Promise<Cohort | null> {
  return queryOne<Cohort>('SELECT * FROM cohorts WHERE id = $1', [id]);
}

export async function getStudentEnrollment(studentId: number): Promise<any> {
  return queryOne(`
    SELECT e.*, c.name as cohort_name, c.year
    FROM enrollments e
    JOIN cohorts c ON e.cohort_id = c.id
    WHERE e.student_id = $1 AND e.status = 'active' AND c.is_active = true
    LIMIT 1
  `, [studentId]);
}

export async function enrollStudent(studentId: number, cohortId: number): Promise<void> {
  await execute(
    'INSERT INTO enrollments (student_id, cohort_id, status) VALUES ($1, $2, $3)',
    [studentId, cohortId, 'active']
  );
}

export async function getPublishedLessons(): Promise<Lesson[]> {
  return query<Lesson>(
    'SELECT * FROM lessons WHERE is_published = true ORDER BY order_index, lesson_number'
  );
}

export async function getLessonById(id: number): Promise<Lesson | null> {
  return queryOne<Lesson>('SELECT * FROM lessons WHERE id = $1', [id]);
}

export async function getAssignmentsByCohort(cohortId: number): Promise<Assignment[]> {
  return query<Assignment>(`
    SELECT a.*, l.title as lesson_title, l.lesson_number
    FROM assignments a
    LEFT JOIN lessons l ON a.lesson_id = l.id
    WHERE a.cohort_id = $1
    ORDER BY a.due_date ASC
  `, [cohortId]);
}

export async function getStudentAttendanceRate(studentId: number, cohortId: number): Promise<number> {
  const result = await queryOne<{ total: string; present: string }>(`
    SELECT 
      COUNT(*)::text as total,
      SUM(CASE WHEN status = 'present' THEN 1 ELSE 0 END)::text as present
    FROM attendance
    WHERE student_id = $1 AND cohort_id = $2
  `, [studentId, cohortId]);
  
  if (!result || parseInt(result.total) === 0) return 0;
  return Math.round((parseInt(result.present) / parseInt(result.total)) * 100);
}

export async function getStudentProgress(studentId: number): Promise<{ total: number; completed: number }> {
  const result = await queryOne<{ total: string; completed: string }>(`
    SELECT 
      COUNT(*)::text as total,
      SUM(CASE WHEN status = 'completed' THEN 1 ELSE 0 END)::text as completed
    FROM progress
    WHERE student_id = $1
  `, [studentId]);
  
  return {
    total: parseInt(result?.total || '0'),
    completed: parseInt(result?.completed || '0')
  };
}

export async function recordAttendance(
  studentId: number,
  cohortId: number,
  lessonId: number | null,
  status: string,
  recordedBy: number,
  notes: string | null = null
): Promise<void> {
  await execute(`
    INSERT INTO attendance (student_id, cohort_id, lesson_id, attendance_date, status, check_in_time, recorded_by, notes)
    VALUES ($1, $2, $3, CURRENT_DATE, $4, NOW(), $5, $6)
  `, [studentId, cohortId, lessonId, status, recordedBy, notes]);
}

export async function getCohortStats(cohortId: number): Promise<any> {
  const students = await queryOne<{ count: string }>(
    'SELECT COUNT(*)::text as count FROM enrollments WHERE cohort_id = $1 AND status = \'active\'',
    [cohortId]
  );
  
  const avgAttendance = await queryOne<{ avg_rate: string }>(`
    SELECT AVG(rate)::text as avg_rate FROM (
      SELECT 
        student_id,
        (SUM(CASE WHEN status = 'present' THEN 1.0 ELSE 0 END) / COUNT(*)) * 100 as rate
      FROM attendance
      WHERE cohort_id = $1
      GROUP BY student_id
    ) sub
  `, [cohortId]);
  
  return {
    totalStudents: parseInt(students?.count || '0'),
    averageAttendance: Math.round(parseFloat(avgAttendance?.avg_rate || '0'))
  };
}

export async function updateLastLogin(userId: number): Promise<void> {
  await execute('UPDATE users SET last_login = NOW() WHERE id = $1', [userId]);
}

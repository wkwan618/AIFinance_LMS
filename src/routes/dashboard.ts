import { Hono } from 'hono';
import type { ApiResponse, StudentDashboard, ProfessorDashboard } from '../types';
import {
  getUserById,
  getStudentEnrollment,
  getCohortById,
  getPublishedLessons,
  getStudentAttendanceRate,
  getStudentProgress,
  getAssignmentsByCohort,
  getCohortStats,
  getActiveCohorts
} from '../utils/db';
import { query, queryOne } from '../utils/pg';
import { requireAuth } from '../middleware/auth';

const dashboard = new Hono();

dashboard.use('/*', requireAuth);

dashboard.get('/student/:userId', async (c) => {
  try {
    const userId = parseInt(c.req.param('userId'));
    const tokenUser = c.get('user') as any;
    
    if (tokenUser.userId !== userId && tokenUser.role === 'student') {
      return c.json<ApiResponse>({ 
        success: false, 
        error: 'Access denied' 
      }, 403);
    }
    
    const user = await getUserById(userId);
    if (!user) {
      return c.json<ApiResponse>({ 
        success: false, 
        error: 'User not found' 
      }, 404);
    }
    
    const enrollment = await getStudentEnrollment(userId);
    const cohort = enrollment ? await getCohortById(enrollment.cohort_id) : null;
    
    const allLessons = await getPublishedLessons();
    
    const progress = await getStudentProgress(userId);
    
    const attendanceRate = cohort ? await getStudentAttendanceRate(userId, cohort.id) : 0;
    
    const assignments = cohort ? await getAssignmentsByCohort(cohort.id) : [];
    const upcomingAssignments = assignments.filter(a => 
      a.due_date && new Date(a.due_date) > new Date()
    ).slice(0, 5);
    
    const recentFeedback = await query(`
      SELECT f.*, u.full_name as from_user_name
      FROM feedback f
      JOIN users u ON f.from_user_id = u.id
      WHERE f.to_user_id = $1
      ORDER BY f.created_at DESC
      LIMIT 5
    `, [userId]);
    
    const dashboardData: StudentDashboard = {
      user: {
        id: user.id,
        email: user.email,
        role: user.role,
        full_name: user.full_name,
        student_id: user.student_id,
        profile_picture: user.profile_picture,
        company: user.company,
        department: user.department,
        job_title: user.job_title,
        work_experience_years: user.work_experience_years,
        created_at: user.created_at,
        last_login: user.last_login,
        is_active: user.is_active,
        password_hash: ''
      },
      cohort,
      totalLessons: allLessons.length,
      completedLessons: progress.completed,
      attendanceRate,
      upcomingAssignments,
      recentFeedback: recentFeedback || []
    };
    
    return c.json<ApiResponse>({
      success: true,
      data: dashboardData
    });
  } catch (error) {
    console.error('Student dashboard error:', error);
    return c.json<ApiResponse>({ 
      success: false, 
      error: 'Failed to load student dashboard' 
    }, 500);
  }
});

dashboard.get('/student/:userId/performance', async (c) => {
  try {
    const userId = parseInt(c.req.param('userId'));
    const tokenUser = c.get('user') as any;

    if (tokenUser.userId !== userId && tokenUser.role === 'student') {
      return c.json<ApiResponse>({
        success: false,
        error: 'Access denied'
      }, 403);
    }

    const user = await getUserById(userId);
    if (!user) {
      return c.json<ApiResponse>({
        success: false,
        error: 'User not found'
      }, 404);
    }

    const enrollment = await getStudentEnrollment(userId);
    if (!enrollment) {
      return c.json<ApiResponse>({
        success: false,
        error: 'Student is not enrolled in any cohort'
      }, 404);
    }

    const cohortId = enrollment.cohort_id;

    const attendanceRecords = await query(`
      SELECT
        a.id,
        a.attendance_date,
        a.status,
        a.check_in_time,
        a.notes,
        l.title as lesson_title,
        l.lesson_number
      FROM attendance a
      LEFT JOIN lessons l ON a.lesson_id = l.id
      WHERE a.student_id = $1 AND a.cohort_id = $2
      ORDER BY a.attendance_date DESC
    `, [userId, cohortId]);

    const attendanceStats = await queryOne<{ total: string; present: string; absent: string; late: string; excused: string }>(`
      SELECT
        COUNT(*)::text as total,
        SUM(CASE WHEN status = 'present' THEN 1 ELSE 0 END)::text as present,
        SUM(CASE WHEN status = 'absent' THEN 1 ELSE 0 END)::text as absent,
        SUM(CASE WHEN status = 'late' THEN 1 ELSE 0 END)::text as late,
        SUM(CASE WHEN status = 'excused' THEN 1 ELSE 0 END)::text as excused
      FROM attendance
      WHERE student_id = $1 AND cohort_id = $2
    `, [userId, cohortId]);

    const totalAttendance = parseInt(attendanceStats?.total || '0');
    const presentCount = parseInt(attendanceStats?.present || '0');
    const absentCount = parseInt(attendanceStats?.absent || '0');
    const lateCount = parseInt(attendanceStats?.late || '0');
    const excusedCount = parseInt(attendanceStats?.excused || '0');
    const attendanceRate = totalAttendance > 0 ? Math.round((presentCount / totalAttendance) * 100) : 0;

    const assignments = await query(`
      SELECT a.*,
             l.title as lesson_title,
             l.lesson_number,
             latest_sub.id as submission_id,
             latest_sub.status as submission_status,
             latest_sub.submitted_at,
             latest_sub.grade,
             latest_sub.ai_grade,
             latest_sub.final_grade,
             latest_sub.feedback,
             latest_sub.ai_feedback,
             latest_sub.professor_comments,
             latest_sub.attempt_number,
             COALESCE(attempt_counts.attempt_count, 0)::int as attempt_count
      FROM assignments a
      LEFT JOIN lessons l ON a.lesson_id = l.id
      LEFT JOIN LATERAL (
        SELECT * FROM submissions
        WHERE assignment_id = a.id AND student_id = $1
        ORDER BY COALESCE(final_grade, grade) DESC NULLS LAST, attempt_number DESC
        LIMIT 1
      ) latest_sub ON true
      LEFT JOIN LATERAL (
        SELECT COUNT(*)::int as attempt_count FROM submissions
        WHERE assignment_id = a.id AND student_id = $1
      ) attempt_counts ON true
      WHERE a.cohort_id = $2
      ORDER BY a.due_date ASC
    `, [userId, cohortId]);

    let totalPoints = 0;
    let earnedPoints = 0;
    let gradedCount = 0;
    let submittedCount = 0;
    let pendingCount = 0;
    let overdueCount = 0;

    const now = new Date();
    for (const a of assignments) {
      if (a.submission_status === 'graded' || a.submission_status === 'submitted') {
        submittedCount++;
      }
      if (a.submission_status === 'graded') {
        gradedCount++;
        const grade = a.final_grade ?? a.ai_grade ?? a.grade;
        if (grade !== null && grade !== undefined) {
          earnedPoints += grade;
          totalPoints += a.total_points;
        }
      }
      if (!a.submission_id && a.due_date && new Date(a.due_date) < now) {
        overdueCount++;
      }
      if (!a.submission_id && (!a.due_date || new Date(a.due_date) >= now)) {
        pendingCount++;
      }
    }

    const averageGrade = totalPoints > 0 ? Math.round((earnedPoints / totalPoints) * 100) : 0;
    const submissionRate = assignments.length > 0 ? Math.round((submittedCount / assignments.length) * 100) : 0;

    return c.json<ApiResponse>({
      success: true,
      data: {
        attendance: {
          records: attendanceRecords,
          summary: {
            total: totalAttendance,
            present: presentCount,
            absent: absentCount,
            late: lateCount,
            excused: excusedCount,
            rate: attendanceRate
          }
        },
        assignments: {
          records: assignments,
          summary: {
            total: assignments.length,
            submitted: submittedCount,
            graded: gradedCount,
            pending: pendingCount,
            overdue: overdueCount,
            submissionRate,
            averageGrade,
            earnedPoints,
            totalPoints
          }
        }
      }
    });
  } catch (error) {
    console.error('Student performance error:', error);
    return c.json<ApiResponse>({
      success: false,
      error: 'Failed to load student performance'
    }, 500);
  }
});

dashboard.get('/professor/:userId', async (c) => {
  try {
    const userId = parseInt(c.req.param('userId'));
    
    const user = await getUserById(userId);
    if (!user || (user.role !== 'professor' && user.role !== 'admin')) {
      return c.json<ApiResponse>({ 
        success: false, 
        error: 'Professor not found' 
      }, 404);
    }
    
    const cohorts = await getActiveCohorts();
    const activeCohort = cohorts[0] || null;
    
    const stats = activeCohort ? await getCohortStats(activeCohort.id) : { totalStudents: 0, averageAttendance: 0 };
    
    const allLessons = await getPublishedLessons();
    
    const pendingSubmissions = activeCohort ? await queryOne<{ count: string }>(`
      SELECT COUNT(*)::text as count
      FROM submissions s
      JOIN assignments a ON s.assignment_id = a.id
      WHERE a.cohort_id = $1 AND s.status = 'submitted' AND s.grade IS NULL
    `, [activeCohort.id]) : null;
    
    const recentActivity = activeCohort ? await query(`
      SELECT 
        'submission' as type,
        s.id,
        s.submitted_at as timestamp,
        u.full_name as student_name,
        a.title as title
      FROM submissions s
      JOIN users u ON s.student_id = u.id
      JOIN assignments a ON s.assignment_id = a.id
      WHERE a.cohort_id = $1
      ORDER BY s.submitted_at DESC
      LIMIT 10
    `, [activeCohort.id]) : null;
    
    const dashboardData: ProfessorDashboard = {
      user: {
        id: user.id,
        email: user.email,
        role: user.role,
        full_name: user.full_name,
        student_id: user.student_id,
        profile_picture: user.profile_picture,
        company: user.company,
        department: user.department,
        job_title: user.job_title,
        work_experience_years: user.work_experience_years,
        created_at: user.created_at,
        last_login: user.last_login,
        is_active: user.is_active,
        password_hash: ''
      },
      activeCohort,
      totalStudents: stats.totalStudents,
      averageAttendance: stats.averageAttendance,
      lessonsCompleted: 0,
      totalLessons: allLessons.length,
      pendingSubmissions: parseInt(pendingSubmissions?.count || '0'),
      recentActivity: recentActivity || []
    };
    
    return c.json<ApiResponse>({
      success: true,
      data: dashboardData
    });
  } catch (error) {
    console.error('Professor dashboard error:', error);
    return c.json<ApiResponse>({ 
      success: false, 
      error: 'Failed to load professor dashboard' 
    }, 500);
  }
});

export default dashboard;

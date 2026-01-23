// Dashboard routes for Finance Course LMS

import { Hono } from 'hono';
import type { Bindings, ApiResponse, StudentDashboard, ProfessorDashboard } from '../types';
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

const dashboard = new Hono<{ Bindings: Bindings }>();

/**
 * GET /api/dashboard/student
 * Get student dashboard data
 */
dashboard.get('/student/:userId', async (c) => {
  try {
    const userId = parseInt(c.req.param('userId'));
    
    const user = await getUserById(c.env.DB, userId);
    if (!user || user.role !== 'student') {
      return c.json<ApiResponse>({ 
        success: false, 
        error: 'Student not found' 
      }, 404);
    }
    
    // Get enrollment info
    const enrollment = await getStudentEnrollment(c.env.DB, userId);
    const cohort = enrollment ? await getCohortById(c.env.DB, enrollment.cohort_id) : null;
    
    // Get all lessons
    const allLessons = await getPublishedLessons(c.env.DB);
    
    // Get progress
    const progress = await getStudentProgress(c.env.DB, userId);
    
    // Get attendance rate
    const attendanceRate = cohort ? await getStudentAttendanceRate(c.env.DB, userId, cohort.id) : 0;
    
    // Get upcoming assignments
    const assignments = cohort ? await getAssignmentsByCohort(c.env.DB, cohort.id) : [];
    const upcomingAssignments = assignments.filter(a => 
      a.due_date && new Date(a.due_date) > new Date()
    ).slice(0, 5);
    
    // Get recent feedback
    const recentFeedback = await c.env.DB.prepare(`
      SELECT f.*, u.full_name as from_user_name
      FROM feedback f
      JOIN users u ON f.from_user_id = u.id
      WHERE f.to_user_id = ?
      ORDER BY f.created_at DESC
      LIMIT 5
    `).bind(userId).all();
    
    const dashboardData: StudentDashboard = {
      user: {
        id: user.id,
        email: user.email,
        role: user.role,
        full_name: user.full_name,
        student_id: user.student_id,
        profile_picture: user.profile_picture,
        created_at: user.created_at,
        last_login: user.last_login,
        is_active: user.is_active,
        password_hash: '' // Don't send password hash
      },
      cohort,
      totalLessons: allLessons.length,
      completedLessons: progress.completed,
      attendanceRate,
      upcomingAssignments,
      recentFeedback: recentFeedback.results || []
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

/**
 * GET /api/dashboard/professor
 * Get professor dashboard data
 */
dashboard.get('/professor/:userId', async (c) => {
  try {
    const userId = parseInt(c.req.param('userId'));
    
    const user = await getUserById(c.env.DB, userId);
    if (!user || (user.role !== 'professor' && user.role !== 'admin')) {
      return c.json<ApiResponse>({ 
        success: false, 
        error: 'Professor not found' 
      }, 404);
    }
    
    // Get active cohort
    const cohorts = await getActiveCohorts(c.env.DB);
    const activeCohort = cohorts[0] || null;
    
    // Get cohort stats
    const stats = activeCohort ? await getCohortStats(c.env.DB, activeCohort.id) : { totalStudents: 0, averageAttendance: 0 };
    
    // Get total lessons
    const allLessons = await getPublishedLessons(c.env.DB);
    
    // Get pending submissions
    const pendingSubmissions = activeCohort ? await c.env.DB.prepare(`
      SELECT COUNT(*) as count
      FROM submissions s
      JOIN assignments a ON s.assignment_id = a.id
      WHERE a.cohort_id = ? AND s.status = 'submitted' AND s.grade IS NULL
    `).bind(activeCohort.id).first<{ count: number }>() : null;
    
    // Get recent activity
    const recentActivity = activeCohort ? await c.env.DB.prepare(`
      SELECT 
        'submission' as type,
        s.id,
        s.submitted_at as timestamp,
        u.full_name as student_name,
        a.title as title
      FROM submissions s
      JOIN users u ON s.student_id = u.id
      JOIN assignments a ON s.assignment_id = a.id
      WHERE a.cohort_id = ?
      ORDER BY s.submitted_at DESC
      LIMIT 10
    `).bind(activeCohort.id).all() : null;
    
    const dashboardData: ProfessorDashboard = {
      user: {
        id: user.id,
        email: user.email,
        role: user.role,
        full_name: user.full_name,
        student_id: user.student_id,
        profile_picture: user.profile_picture,
        created_at: user.created_at,
        last_login: user.last_login,
        is_active: user.is_active,
        password_hash: ''
      },
      activeCohort,
      totalStudents: stats.totalStudents,
      averageAttendance: stats.averageAttendance,
      lessonsCompleted: 0, // This would need more complex calculation
      totalLessons: allLessons.length,
      pendingSubmissions: pendingSubmissions?.count || 0,
      recentActivity: recentActivity?.results || []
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

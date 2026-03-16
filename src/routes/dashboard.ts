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

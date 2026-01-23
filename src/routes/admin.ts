// Admin routes for professor (lesson, assignment, student management)

import { Hono } from 'hono';
import type { Bindings, ApiResponse, Lesson, Assignment } from '../types';
import { requireAuth, requireProfessor } from '../middleware/auth';
import type { AuthContext } from '../middleware/auth';

const admin = new Hono<{ Bindings: Bindings }>();

// Apply authentication first, then professor requirement
admin.use('/*', requireAuth);
admin.use('/*', requireProfessor);

// ==================== LESSON MANAGEMENT ====================

/**
 * GET /api/admin/lessons
 * Get all lessons (including unpublished)
 */
admin.get('/lessons', async (c: AuthContext) => {
  try {
    const result = await c.env.DB.prepare(
      'SELECT * FROM lessons ORDER BY order_index, lesson_number'
    ).all<Lesson>();
    
    return c.json<ApiResponse>({
      success: true,
      data: { lessons: result.results || [] }
    });
  } catch (error) {
    console.error('Get lessons error:', error);
    return c.json<ApiResponse>({ success: false, error: 'Failed to fetch lessons' }, 500);
  }
});

/**
 * POST /api/admin/lessons
 * Create new lesson
 */
admin.post('/lessons', async (c: AuthContext) => {
  try {
    const { lesson_number, title, description, content_html, module, order_index, is_published } = await c.req.json();
    
    if (!lesson_number || !title) {
      return c.json<ApiResponse>({ success: false, error: 'Lesson number and title are required' }, 400);
    }
    
    const result = await c.env.DB.prepare(`
      INSERT INTO lessons (lesson_number, title, description, content_html, module, order_index, is_published)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `).bind(lesson_number, title, description || null, content_html || null, module || null, order_index || null, is_published ? 1 : 0).run();
    
    return c.json<ApiResponse>({
      success: true,
      data: { id: result.meta.last_row_id },
      message: 'Lesson created successfully'
    });
  } catch (error) {
    console.error('Create lesson error:', error);
    return c.json<ApiResponse>({ success: false, error: 'Failed to create lesson' }, 500);
  }
});

/**
 * PUT /api/admin/lessons/:id
 * Update lesson
 */
admin.put('/lessons/:id', async (c: AuthContext) => {
  try {
    const id = parseInt(c.req.param('id'));
    const { lesson_number, title, description, content_html, module, order_index, is_published } = await c.req.json();
    
    await c.env.DB.prepare(`
      UPDATE lessons 
      SET lesson_number = ?, title = ?, description = ?, content_html = ?, 
          module = ?, order_index = ?, is_published = ?, updated_at = DATETIME('now')
      WHERE id = ?
    `).bind(lesson_number, title, description, content_html, module, order_index, is_published ? 1 : 0, id).run();
    
    return c.json<ApiResponse>({
      success: true,
      message: 'Lesson updated successfully'
    });
  } catch (error) {
    console.error('Update lesson error:', error);
    return c.json<ApiResponse>({ success: false, error: 'Failed to update lesson' }, 500);
  }
});

/**
 * DELETE /api/admin/lessons/:id
 * Delete lesson
 */
admin.delete('/lessons/:id', async (c: AuthContext) => {
  try {
    const id = parseInt(c.req.param('id'));
    
    await c.env.DB.prepare('DELETE FROM lessons WHERE id = ?').bind(id).run();
    
    return c.json<ApiResponse>({
      success: true,
      message: 'Lesson deleted successfully'
    });
  } catch (error) {
    console.error('Delete lesson error:', error);
    return c.json<ApiResponse>({ success: false, error: 'Failed to delete lesson' }, 500);
  }
});

// ==================== ASSIGNMENT MANAGEMENT ====================

/**
 * GET /api/admin/assignments
 * Get all assignments
 */
admin.get('/assignments', async (c: AuthContext) => {
  try {
    const result = await c.env.DB.prepare(`
      SELECT a.*, l.title as lesson_title, c.name as cohort_name
      FROM assignments a
      LEFT JOIN lessons l ON a.lesson_id = l.id
      LEFT JOIN cohorts c ON a.cohort_id = c.id
      ORDER BY a.created_at DESC
    `).all();
    
    return c.json<ApiResponse>({
      success: true,
      data: { assignments: result.results || [] }
    });
  } catch (error) {
    console.error('Get assignments error:', error);
    return c.json<ApiResponse>({ success: false, error: 'Failed to fetch assignments' }, 500);
  }
});

/**
 * POST /api/admin/assignments
 * Create new assignment
 */
admin.post('/assignments', async (c: AuthContext) => {
  try {
    const { cohort_id, lesson_id, title, description, type, due_date, total_points } = await c.req.json();
    const user = c.get('user');
    
    if (!cohort_id || !title || !type) {
      return c.json<ApiResponse>({ success: false, error: 'Cohort, title, and type are required' }, 400);
    }
    
    const result = await c.env.DB.prepare(`
      INSERT INTO assignments (cohort_id, lesson_id, title, description, type, due_date, total_points, created_by)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `).bind(cohort_id, lesson_id || null, title, description || null, type, due_date || null, total_points || 100, user.userId).run();
    
    return c.json<ApiResponse>({
      success: true,
      data: { id: result.meta.last_row_id },
      message: 'Assignment created successfully'
    });
  } catch (error) {
    console.error('Create assignment error:', error);
    return c.json<ApiResponse>({ success: false, error: 'Failed to create assignment' }, 500);
  }
});

/**
 * PUT /api/admin/assignments/:id
 * Update assignment
 */
admin.put('/assignments/:id', async (c: AuthContext) => {
  try {
    const id = parseInt(c.req.param('id'));
    const { cohort_id, lesson_id, title, description, type, due_date, total_points } = await c.req.json();
    
    await c.env.DB.prepare(`
      UPDATE assignments 
      SET cohort_id = ?, lesson_id = ?, title = ?, description = ?, type = ?, 
          due_date = ?, total_points = ?, updated_at = DATETIME('now')
      WHERE id = ?
    `).bind(cohort_id, lesson_id, title, description, type, due_date, total_points, id).run();
    
    return c.json<ApiResponse>({
      success: true,
      message: 'Assignment updated successfully'
    });
  } catch (error) {
    console.error('Update assignment error:', error);
    return c.json<ApiResponse>({ success: false, error: 'Failed to update assignment' }, 500);
  }
});

/**
 * DELETE /api/admin/assignments/:id
 * Delete assignment
 */
admin.delete('/assignments/:id', async (c: AuthContext) => {
  try {
    const id = parseInt(c.req.param('id'));
    
    await c.env.DB.prepare('DELETE FROM assignments WHERE id = ?').bind(id).run();
    
    return c.json<ApiResponse>({
      success: true,
      message: 'Assignment deleted successfully'
    });
  } catch (error) {
    console.error('Delete assignment error:', error);
    return c.json<ApiResponse>({ success: false, error: 'Failed to delete assignment' }, 500);
  }
});

// ==================== STUDENT MANAGEMENT ====================

/**
 * GET /api/admin/students
 * Get all students with enrollment info
 */
admin.get('/students', async (c: AuthContext) => {
  try {
    const result = await c.env.DB.prepare(`
      SELECT 
        u.*,
        e.cohort_id,
        e.status as enrollment_status,
        c.name as cohort_name,
        c.year as cohort_year
      FROM users u
      LEFT JOIN enrollments e ON u.id = e.student_id AND e.status = 'active'
      LEFT JOIN cohorts c ON e.cohort_id = c.id
      WHERE u.role = 'student'
      ORDER BY u.full_name
    `).all();
    
    return c.json<ApiResponse>({
      success: true,
      data: { students: result.results || [] }
    });
  } catch (error) {
    console.error('Get students error:', error);
    return c.json<ApiResponse>({ success: false, error: 'Failed to fetch students' }, 500);
  }
});

/**
 * POST /api/admin/students
 * Add new student (by professor)
 */
admin.post('/students', async (c: AuthContext) => {
  try {
    const { email, full_name, student_id, cohort_id, password } = await c.req.json();
    
    if (!email || !full_name) {
      return c.json<ApiResponse>({ success: false, error: 'Email and full name are required' }, 400);
    }
    
    // Check if user exists
    const existing = await c.env.DB.prepare('SELECT id FROM users WHERE email = ?').bind(email).first();
    if (existing) {
      return c.json<ApiResponse>({ success: false, error: 'Email already exists' }, 409);
    }
    
    // Create simple default password hash if not provided
    const defaultPassword = password || 'changeme123';
    const encoder = new TextEncoder();
    const data = encoder.encode(defaultPassword + 'default-salt');
    const hashBuffer = await crypto.subtle.digest('SHA-256', data);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    const hashHex = hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
    const passwordHash = `default-salt:${hashHex}`;
    
    // Insert user
    const userResult = await c.env.DB.prepare(`
      INSERT INTO users (email, password_hash, role, full_name, student_id)
      VALUES (?, ?, 'student', ?, ?)
    `).bind(email, passwordHash, full_name, student_id || null).run();
    
    const userId = userResult.meta.last_row_id as number;
    
    // Enroll in cohort if provided
    if (cohort_id) {
      await c.env.DB.prepare(`
        INSERT INTO enrollments (student_id, cohort_id, status)
        VALUES (?, ?, 'active')
      `).bind(userId, cohort_id).run();
    }
    
    return c.json<ApiResponse>({
      success: true,
      data: { id: userId },
      message: `Student added successfully. Default password: ${defaultPassword}`
    });
  } catch (error) {
    console.error('Add student error:', error);
    return c.json<ApiResponse>({ success: false, error: 'Failed to add student' }, 500);
  }
});

/**
 * PUT /api/admin/students/:id
 * Update student info
 */
admin.put('/students/:id', async (c: AuthContext) => {
  try {
    const id = parseInt(c.req.param('id'));
    const { full_name, student_id, email, is_active } = await c.req.json();
    
    await c.env.DB.prepare(`
      UPDATE users 
      SET full_name = ?, student_id = ?, email = ?, is_active = ?
      WHERE id = ? AND role = 'student'
    `).bind(full_name, student_id, email, is_active ? 1 : 0, id).run();
    
    return c.json<ApiResponse>({
      success: true,
      message: 'Student updated successfully'
    });
  } catch (error) {
    console.error('Update student error:', error);
    return c.json<ApiResponse>({ success: false, error: 'Failed to update student' }, 500);
  }
});

/**
 * DELETE /api/admin/students/:id
 * Remove student (deactivate)
 */
admin.delete('/students/:id', async (c: AuthContext) => {
  try {
    const id = parseInt(c.req.param('id'));
    
    // Soft delete - deactivate instead of removing
    await c.env.DB.prepare(`
      UPDATE users SET is_active = 0 WHERE id = ? AND role = 'student'
    `).bind(id).run();
    
    // Also update enrollment status
    await c.env.DB.prepare(`
      UPDATE enrollments SET status = 'withdrawn' WHERE student_id = ?
    `).bind(id).run();
    
    return c.json<ApiResponse>({
      success: true,
      message: 'Student deactivated successfully'
    });
  } catch (error) {
    console.error('Delete student error:', error);
    return c.json<ApiResponse>({ success: false, error: 'Failed to deactivate student' }, 500);
  }
});

/**
 * POST /api/admin/students/:id/enroll
 * Enroll student in cohort
 */
admin.post('/students/:id/enroll', async (c: AuthContext) => {
  try {
    const studentId = parseInt(c.req.param('id'));
    const { cohort_id } = await c.req.json();
    
    if (!cohort_id) {
      return c.json<ApiResponse>({ success: false, error: 'Cohort ID is required' }, 400);
    }
    
    // Check if already enrolled
    const existing = await c.env.DB.prepare(
      'SELECT id FROM enrollments WHERE student_id = ? AND cohort_id = ?'
    ).bind(studentId, cohort_id).first();
    
    if (existing) {
      // Update status to active
      await c.env.DB.prepare(
        'UPDATE enrollments SET status = ? WHERE student_id = ? AND cohort_id = ?'
      ).bind('active', studentId, cohort_id).run();
    } else {
      // Create new enrollment
      await c.env.DB.prepare(
        'INSERT INTO enrollments (student_id, cohort_id, status) VALUES (?, ?, ?)'
      ).bind(studentId, cohort_id, 'active').run();
    }
    
    return c.json<ApiResponse>({
      success: true,
      message: 'Student enrolled successfully'
    });
  } catch (error) {
    console.error('Enroll student error:', error);
    return c.json<ApiResponse>({ success: false, error: 'Failed to enroll student' }, 500);
  }
});

// ==================== COHORT MANAGEMENT ====================

/**
 * GET /api/admin/cohorts
 * Get all cohorts
 */
admin.get('/cohorts', async (c: AuthContext) => {
  try {
    const result = await c.env.DB.prepare(`
      SELECT 
        c.*,
        COUNT(DISTINCT e.student_id) as student_count
      FROM cohorts c
      LEFT JOIN enrollments e ON c.id = e.cohort_id AND e.status = 'active'
      GROUP BY c.id
      ORDER BY c.year DESC
    `).all();
    
    return c.json<ApiResponse>({
      success: true,
      data: { cohorts: result.results || [] }
    });
  } catch (error) {
    console.error('Get cohorts error:', error);
    return c.json<ApiResponse>({ success: false, error: 'Failed to fetch cohorts' }, 500);
  }
});

/**
 * POST /api/admin/cohorts
 * Create new cohort
 */
admin.post('/cohorts', async (c: AuthContext) => {
  try {
    const { name, year, start_date, end_date, is_active } = await c.req.json();
    
    if (!name || !year) {
      return c.json<ApiResponse>({ success: false, error: 'Name and year are required' }, 400);
    }
    
    const result = await c.env.DB.prepare(`
      INSERT INTO cohorts (name, year, start_date, end_date, is_active)
      VALUES (?, ?, ?, ?, ?)
    `).bind(name, year, start_date || null, end_date || null, is_active ? 1 : 0).run();
    
    return c.json<ApiResponse>({
      success: true,
      data: { id: result.meta.last_row_id },
      message: 'Cohort created successfully'
    });
  } catch (error) {
    console.error('Create cohort error:', error);
    return c.json<ApiResponse>({ success: false, error: 'Failed to create cohort' }, 500);
  }
});

/**
 * PUT /api/admin/cohorts/:id
 * Update cohort
 */
admin.put('/cohorts/:id', async (c: AuthContext) => {
  try {
    const id = parseInt(c.req.param('id'));
    const { name, year, start_date, end_date, is_active } = await c.req.json();
    
    await c.env.DB.prepare(`
      UPDATE cohorts 
      SET name = ?, year = ?, start_date = ?, end_date = ?, is_active = ?
      WHERE id = ?
    `).bind(name, year, start_date, end_date, is_active ? 1 : 0, id).run();
    
    return c.json<ApiResponse>({
      success: true,
      message: 'Cohort updated successfully'
    });
  } catch (error) {
    console.error('Update cohort error:', error);
    return c.json<ApiResponse>({ success: false, error: 'Failed to update cohort' }, 500);
  }
});

export default admin;

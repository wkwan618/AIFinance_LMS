import { Hono } from 'hono';
import type { ApiResponse, Lesson, Assignment } from '../types';
import { requireAuth, requireProfessor } from '../middleware/auth';
import type { AuthContext } from '../middleware/auth';
import { query, queryOne, execute } from '../utils/pg';

const admin = new Hono();

admin.use('/*', requireAuth);
admin.use('/*', requireProfessor);

admin.get('/lessons', async (c: AuthContext) => {
  try {
    const lessons = await query<Lesson>(
      'SELECT * FROM lessons ORDER BY order_index, lesson_number'
    );
    
    return c.json<ApiResponse>({
      success: true,
      data: { lessons: lessons || [] }
    });
  } catch (error) {
    console.error('Get lessons error:', error);
    return c.json<ApiResponse>({ success: false, error: 'Failed to fetch lessons' }, 500);
  }
});

admin.post('/lessons', async (c: AuthContext) => {
  try {
    const { lesson_number, title, description, content_html, module, order_index, is_published } = await c.req.json();
    
    if (!lesson_number || !title) {
      return c.json<ApiResponse>({ success: false, error: 'Lesson number and title are required' }, 400);
    }
    
    const result = await execute(`
      INSERT INTO lessons (lesson_number, title, description, content_html, module, order_index, is_published)
      VALUES ($1, $2, $3, $4, $5, $6, $7)
    `, [lesson_number, title, description || null, content_html || null, module || null, order_index || null, is_published ? true : false]);
    
    return c.json<ApiResponse>({
      success: true,
      data: { id: result.insertedId },
      message: 'Lesson created successfully'
    });
  } catch (error) {
    console.error('Create lesson error:', error);
    return c.json<ApiResponse>({ success: false, error: 'Failed to create lesson' }, 500);
  }
});

admin.put('/lessons/:id', async (c: AuthContext) => {
  try {
    const id = parseInt(c.req.param('id'));
    const { lesson_number, title, description, content_html, module, order_index, is_published } = await c.req.json();
    
    await execute(`
      UPDATE lessons 
      SET lesson_number = $1, title = $2, description = $3, content_html = $4, 
          module = $5, order_index = $6, is_published = $7, updated_at = NOW()
      WHERE id = $8
    `, [lesson_number, title, description, content_html, module, order_index, is_published ? true : false, id]);
    
    return c.json<ApiResponse>({
      success: true,
      message: 'Lesson updated successfully'
    });
  } catch (error) {
    console.error('Update lesson error:', error);
    return c.json<ApiResponse>({ success: false, error: 'Failed to update lesson' }, 500);
  }
});

admin.delete('/lessons/:id', async (c: AuthContext) => {
  try {
    const id = parseInt(c.req.param('id'));
    
    await execute('DELETE FROM lessons WHERE id = $1', [id]);
    
    return c.json<ApiResponse>({
      success: true,
      message: 'Lesson deleted successfully'
    });
  } catch (error) {
    console.error('Delete lesson error:', error);
    return c.json<ApiResponse>({ success: false, error: 'Failed to delete lesson' }, 500);
  }
});

admin.get('/assignments', async (c: AuthContext) => {
  try {
    const assignments = await query(`
      SELECT a.*, l.title as lesson_title, c.name as cohort_name
      FROM assignments a
      LEFT JOIN lessons l ON a.lesson_id = l.id
      LEFT JOIN cohorts c ON a.cohort_id = c.id
      ORDER BY a.created_at DESC
    `);
    
    return c.json<ApiResponse>({
      success: true,
      data: { assignments: assignments || [] }
    });
  } catch (error) {
    console.error('Get assignments error:', error);
    return c.json<ApiResponse>({ success: false, error: 'Failed to fetch assignments' }, 500);
  }
});

admin.post('/assignments', async (c: AuthContext) => {
  try {
    const { cohort_id, lesson_id, title, description, type, due_date, total_points } = await c.req.json();
    const user = c.get('user');
    
    if (!cohort_id || !title || !type) {
      return c.json<ApiResponse>({ success: false, error: 'Cohort, title, and type are required' }, 400);
    }
    
    const result = await execute(`
      INSERT INTO assignments (cohort_id, lesson_id, title, description, type, due_date, total_points, created_by)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
    `, [cohort_id, lesson_id || null, title, description || null, type, due_date || null, total_points || 100, user.userId]);
    
    return c.json<ApiResponse>({
      success: true,
      data: { id: result.insertedId },
      message: 'Assignment created successfully'
    });
  } catch (error) {
    console.error('Create assignment error:', error);
    return c.json<ApiResponse>({ success: false, error: 'Failed to create assignment' }, 500);
  }
});

admin.put('/assignments/:id', async (c: AuthContext) => {
  try {
    const id = parseInt(c.req.param('id'));
    const { cohort_id, lesson_id, title, description, type, due_date, total_points } = await c.req.json();
    
    await execute(`
      UPDATE assignments 
      SET cohort_id = $1, lesson_id = $2, title = $3, description = $4, type = $5, 
          due_date = $6, total_points = $7, updated_at = NOW()
      WHERE id = $8
    `, [cohort_id, lesson_id, title, description, type, due_date, total_points, id]);
    
    return c.json<ApiResponse>({
      success: true,
      message: 'Assignment updated successfully'
    });
  } catch (error) {
    console.error('Update assignment error:', error);
    return c.json<ApiResponse>({ success: false, error: 'Failed to update assignment' }, 500);
  }
});

admin.delete('/assignments/:id', async (c: AuthContext) => {
  try {
    const id = parseInt(c.req.param('id'));
    
    await execute('DELETE FROM assignments WHERE id = $1', [id]);
    
    return c.json<ApiResponse>({
      success: true,
      message: 'Assignment deleted successfully'
    });
  } catch (error) {
    console.error('Delete assignment error:', error);
    return c.json<ApiResponse>({ success: false, error: 'Failed to delete assignment' }, 500);
  }
});

admin.get('/students', async (c: AuthContext) => {
  try {
    const students = await query(`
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
    `);
    
    return c.json<ApiResponse>({
      success: true,
      data: { students: students || [] }
    });
  } catch (error) {
    console.error('Get students error:', error);
    return c.json<ApiResponse>({ success: false, error: 'Failed to fetch students' }, 500);
  }
});

admin.post('/students', async (c: AuthContext) => {
  try {
    const { email, full_name, student_id, cohort_id, password } = await c.req.json();
    
    if (!email || !full_name) {
      return c.json<ApiResponse>({ success: false, error: 'Email and full name are required' }, 400);
    }
    
    const existing = await queryOne('SELECT id FROM users WHERE email = $1', [email]);
    if (existing) {
      return c.json<ApiResponse>({ success: false, error: 'Email already exists' }, 409);
    }
    
    const defaultPassword = password || 'changeme123';
    const encoder = new TextEncoder();
    const data = encoder.encode(defaultPassword + 'default-salt');
    const hashBuffer = await crypto.subtle.digest('SHA-256', data);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    const hashHex = hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
    const passwordHash = `default-salt:${hashHex}`;
    
    const userResult = await execute(`
      INSERT INTO users (email, password_hash, role, full_name, student_id)
      VALUES ($1, $2, 'student', $3, $4)
    `, [email, passwordHash, full_name, student_id || null]);
    
    const userId = userResult.insertedId as number;
    
    if (cohort_id) {
      await execute(`
        INSERT INTO enrollments (student_id, cohort_id, status)
        VALUES ($1, $2, 'active')
      `, [userId, cohort_id]);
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

admin.put('/students/:id', async (c: AuthContext) => {
  try {
    const id = parseInt(c.req.param('id'));
    const { full_name, student_id, email, is_active } = await c.req.json();
    
    await execute(`
      UPDATE users 
      SET full_name = $1, student_id = $2, email = $3, is_active = $4
      WHERE id = $5 AND role = 'student'
    `, [full_name, student_id, email, is_active ? true : false, id]);
    
    return c.json<ApiResponse>({
      success: true,
      message: 'Student updated successfully'
    });
  } catch (error) {
    console.error('Update student error:', error);
    return c.json<ApiResponse>({ success: false, error: 'Failed to update student' }, 500);
  }
});

admin.delete('/students/:id', async (c: AuthContext) => {
  try {
    const id = parseInt(c.req.param('id'));
    
    await execute('UPDATE users SET is_active = false WHERE id = $1 AND role = $2', [id, 'student']);
    await execute('UPDATE enrollments SET status = $1 WHERE student_id = $2', ['withdrawn', id]);
    
    return c.json<ApiResponse>({
      success: true,
      message: 'Student deactivated successfully'
    });
  } catch (error) {
    console.error('Delete student error:', error);
    return c.json<ApiResponse>({ success: false, error: 'Failed to deactivate student' }, 500);
  }
});

admin.post('/students/:id/enroll', async (c: AuthContext) => {
  try {
    const studentId = parseInt(c.req.param('id'));
    const { cohort_id } = await c.req.json();
    
    if (!cohort_id) {
      return c.json<ApiResponse>({ success: false, error: 'Cohort ID is required' }, 400);
    }
    
    const existing = await queryOne(
      'SELECT id FROM enrollments WHERE student_id = $1 AND cohort_id = $2',
      [studentId, cohort_id]
    );
    
    if (existing) {
      await execute(
        'UPDATE enrollments SET status = $1 WHERE student_id = $2 AND cohort_id = $3',
        ['active', studentId, cohort_id]
      );
    } else {
      await execute(
        'INSERT INTO enrollments (student_id, cohort_id, status) VALUES ($1, $2, $3)',
        [studentId, cohort_id, 'active']
      );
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

admin.get('/cohorts', async (c: AuthContext) => {
  try {
    const cohorts = await query(`
      SELECT 
        c.*,
        COUNT(DISTINCT e.student_id)::int as student_count
      FROM cohorts c
      LEFT JOIN enrollments e ON c.id = e.cohort_id AND e.status = 'active'
      GROUP BY c.id
      ORDER BY c.year DESC
    `);
    
    return c.json<ApiResponse>({
      success: true,
      data: { cohorts: cohorts || [] }
    });
  } catch (error) {
    console.error('Get cohorts error:', error);
    return c.json<ApiResponse>({ success: false, error: 'Failed to fetch cohorts' }, 500);
  }
});

admin.post('/cohorts', async (c: AuthContext) => {
  try {
    const { name, year, start_date, end_date, is_active } = await c.req.json();
    
    if (!name || !year) {
      return c.json<ApiResponse>({ success: false, error: 'Name and year are required' }, 400);
    }
    
    const result = await execute(`
      INSERT INTO cohorts (name, year, start_date, end_date, is_active)
      VALUES ($1, $2, $3, $4, $5)
    `, [name, year, start_date || null, end_date || null, is_active ? true : false]);
    
    return c.json<ApiResponse>({
      success: true,
      data: { id: result.insertedId },
      message: 'Cohort created successfully'
    });
  } catch (error) {
    console.error('Create cohort error:', error);
    return c.json<ApiResponse>({ success: false, error: 'Failed to create cohort' }, 500);
  }
});

admin.put('/cohorts/:id', async (c: AuthContext) => {
  try {
    const id = parseInt(c.req.param('id'));
    const { name, year, start_date, end_date, is_active } = await c.req.json();
    
    await execute(`
      UPDATE cohorts 
      SET name = $1, year = $2, start_date = $3, end_date = $4, is_active = $5
      WHERE id = $6
    `, [name, year, start_date, end_date, is_active ? true : false, id]);
    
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

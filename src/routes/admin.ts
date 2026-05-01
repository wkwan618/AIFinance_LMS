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
    const { lesson_number, title, description, content_html, announcement_html, module, order_index, is_published } = await c.req.json();
    
    if (!lesson_number || !title) {
      return c.json<ApiResponse>({ success: false, error: 'Lesson number and title are required' }, 400);
    }
    
    const result = await execute(`
      INSERT INTO lessons (lesson_number, title, description, content_html, announcement_html, module, order_index, is_published)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
    `, [lesson_number, title, description || null, content_html || null, announcement_html || null, module || null, order_index || null, is_published ? true : false]);
    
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
    const { lesson_number, title, description, content_html, announcement_html, module, order_index, is_published } = await c.req.json();
    
    await execute(`
      UPDATE lessons 
      SET lesson_number = $1, title = $2, description = $3, content_html = $4, 
          announcement_html = $5, module = $6, order_index = $7, is_published = $8, updated_at = NOW()
      WHERE id = $9
    `, [lesson_number, title, description, content_html, announcement_html || null, module, order_index, is_published ? true : false, id]);
    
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
        u.id, u.email, u.role, u.full_name, u.student_id, u.profile_picture,
        u.company, u.department, u.job_title, u.work_experience_years, u.notes,
        u.created_at, u.last_login, u.is_active,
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

admin.post('/students/bulk-import', async (c: AuthContext) => {
  try {
    const { students } = await c.req.json();

    if (!Array.isArray(students) || students.length === 0) {
      return c.json<ApiResponse>({ success: false, error: 'students array is required and must not be empty' }, 400);
    }

    const defaultPassword = 'CityU2025!';
    const encoder = new TextEncoder();
    const data = encoder.encode(defaultPassword + 'default-salt');
    const hashBuffer = await crypto.subtle.digest('SHA-256', data);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    const hashHex = hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
    const passwordHash = `default-salt:${hashHex}`;

    let created = 0;
    let skipped = 0;
    const errors: string[] = [];
    const skippedEmails: string[] = [];

    for (const s of students) {
      try {
        if (!s.email || !s.full_name) {
          errors.push(`Missing email or full_name for entry: ${JSON.stringify(s)}`);
          continue;
        }

        const existing = await queryOne('SELECT id FROM users WHERE email = $1', [s.email]);
        if (existing) {
          skipped++;
          skippedEmails.push(s.email);
          continue;
        }

        const userResult = await execute(`
          INSERT INTO users (email, password_hash, role, full_name, student_id, company, department, job_title, work_experience_years)
          VALUES ($1, $2, 'student', $3, $4, $5, $6, $7, $8)
        `, [
          s.email,
          passwordHash,
          s.full_name,
          s.student_id || null,
          s.company || null,
          s.department || null,
          s.job_title || null,
          s.work_experience_years != null ? s.work_experience_years : null
        ]);

        const userId = userResult.insertedId as number;

        if (s.cohort_id) {
          await execute(`
            INSERT INTO enrollments (student_id, cohort_id, status)
            VALUES ($1, $2, 'active')
          `, [userId, s.cohort_id]);
        }

        created++;
      } catch (err: any) {
        errors.push(`Error importing ${s.email}: ${err.message}`);
      }
    }

    return c.json<ApiResponse>({
      success: true,
      data: { created, skipped, skippedEmails, errors },
      message: `Import complete: ${created} created, ${skipped} skipped, ${errors.length} errors`
    });
  } catch (error) {
    console.error('Bulk import error:', error);
    return c.json<ApiResponse>({ success: false, error: 'Failed to bulk import students' }, 500);
  }
});

admin.post('/students', async (c: AuthContext) => {
  try {
    const { email, full_name, student_id, cohort_id, password, company, department, job_title, work_experience_years, notes } = await c.req.json();
    
    if (!email || !full_name) {
      return c.json<ApiResponse>({ success: false, error: 'Email and full name are required' }, 400);
    }
    
    const existing = await queryOne('SELECT id FROM users WHERE email = $1', [email]);
    if (existing) {
      return c.json<ApiResponse>({ success: false, error: 'Email already exists' }, 409);
    }
    
    if (student_id) {
      const existingSid = await queryOne('SELECT id FROM users WHERE student_id = $1', [student_id]);
      if (existingSid) {
        return c.json<ApiResponse>({ success: false, error: 'Student ID already exists' }, 409);
      }
    }
    
    const defaultPassword = password || 'changeme123';
    const encoder = new TextEncoder();
    const data = encoder.encode(defaultPassword + 'default-salt');
    const hashBuffer = await crypto.subtle.digest('SHA-256', data);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    const hashHex = hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
    const passwordHash = `default-salt:${hashHex}`;
    
    const userResult = await execute(`
      INSERT INTO users (email, password_hash, role, full_name, student_id, company, department, job_title, work_experience_years, notes)
      VALUES ($1, $2, 'student', $3, $4, $5, $6, $7, $8, $9)
    `, [email, passwordHash, full_name, student_id || null, company || null, department || null, job_title || null, work_experience_years != null ? work_experience_years : null, notes || null]);
    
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
    const { full_name, student_id, email, is_active, company, department, job_title, work_experience_years, notes } = await c.req.json();
    
    await execute(`
      UPDATE users 
      SET full_name = $1, student_id = $2, email = $3, is_active = $4,
          company = $5, department = $6, job_title = $7, work_experience_years = $8, notes = $9
      WHERE id = $10 AND role = 'student'
    `, [full_name, student_id, email, is_active ? true : false, company || null, department || null, job_title || null, work_experience_years != null ? work_experience_years : null, notes || null, id]);
    
    return c.json<ApiResponse>({
      success: true,
      message: 'Student updated successfully'
    });
  } catch (error) {
    console.error('Update student error:', error);
    return c.json<ApiResponse>({ success: false, error: 'Failed to update student' }, 500);
  }
});

admin.post('/students/:id/photo', async (c: AuthContext) => {
  try {
    const id = parseInt(c.req.param('id'));
    const body = await c.req.parseBody();
    const file = body['photo'];
    
    if (!file || typeof file === 'string') {
      return c.json<ApiResponse>({ success: false, error: 'No photo file provided' }, 400);
    }
    
    const mime = file.type;
    if (!mime.startsWith('image/')) {
      return c.json<ApiResponse>({ success: false, error: 'File must be an image' }, 400);
    }
    
    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    
    if (buffer.length > 5 * 1024 * 1024) {
      return c.json<ApiResponse>({ success: false, error: 'Photo must be under 5MB' }, 400);
    }
    
    await execute(
      'UPDATE users SET photo_data = $1, photo_mime = $2 WHERE id = $3',
      [buffer, mime, id]
    );
    
    return c.json<ApiResponse>({ success: true, message: 'Photo uploaded successfully' });
  } catch (error: any) {
    console.error('Photo upload error:', error);
    return c.json<ApiResponse>({ success: false, error: error.message || 'Failed to upload photo' }, 500);
  }
});

admin.delete('/students/:id/photo', async (c: AuthContext) => {
  try {
    const id = parseInt(c.req.param('id'));
    await execute('UPDATE users SET photo_data = NULL, photo_mime = NULL WHERE id = $1', [id]);
    return c.json<ApiResponse>({ success: true, message: 'Photo removed' });
  } catch (error: any) {
    return c.json<ApiResponse>({ success: false, error: error.message }, 500);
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

admin.get('/assignments/:id/submissions', async (c: AuthContext) => {
  try {
    const assignmentId = parseInt(c.req.param('id'));

    const submissions = await query(`
      SELECT s.*,
             u.student_id as student_code, u.full_name as student_name, u.email,
             grader.full_name as graded_by_name
      FROM submissions s
      JOIN users u ON s.student_id = u.id
      LEFT JOIN users grader ON s.graded_by = grader.id
      WHERE s.assignment_id = $1
      ORDER BY s.submitted_at DESC
    `, [assignmentId]);

    for (const submission of submissions) {
      const files = await query(`
        SELECT * FROM submission_files WHERE submission_id = $1
      `, [(submission as any).id]);
      (submission as any).files = files;
    }

    return c.json<ApiResponse>({
      success: true,
      data: { submissions: submissions || [] }
    });
  } catch (error) {
    console.error('Get submissions error:', error);
    return c.json<ApiResponse>({ success: false, error: 'Failed to fetch submissions' }, 500);
  }
});

admin.put('/submissions/:id/grade', async (c: AuthContext) => {
  try {
    const submissionId = parseInt(c.req.param('id'));
    const user = c.get('user');
    const { grade, feedback, professor_comments, status } = await c.req.json();

    await execute(`
      UPDATE submissions 
      SET final_grade = $1, feedback = $2, professor_comments = $3, 
          status = $4, graded_by = $5, graded_at = NOW()
      WHERE id = $6
    `, [
      grade !== undefined ? grade : null,
      feedback || null,
      professor_comments || null,
      status || 'graded',
      user.userId,
      submissionId
    ]);

    return c.json<ApiResponse>({
      success: true,
      message: 'Submission graded successfully'
    });
  } catch (error) {
    console.error('Grade submission error:', error);
    return c.json<ApiResponse>({ success: false, error: 'Failed to grade submission' }, 500);
  }
});

admin.get('/grades/export', async (c: AuthContext) => {
  try {
    const cohortId = c.req.query('cohort_id');

    if (!cohortId) {
      return c.json<ApiResponse>({ success: false, error: 'cohort_id is required' }, 400);
    }

    const rows = await query(`
      SELECT 
        u.student_id,
        u.full_name,
        u.email,
        a.title as assignment_title,
        a.type as assignment_type,
        a.total_points,
        s.status as submission_status,
        s.submitted_at,
        s.ai_grade,
        s.final_grade,
        s.grade,
        s.feedback,
        s.professor_comments,
        s.graded_at,
        grader.full_name as graded_by_name
      FROM users u
      INNER JOIN enrollments e ON u.id = e.student_id
      CROSS JOIN assignments a
      LEFT JOIN submissions s ON s.assignment_id = a.id AND s.student_id = u.id
      LEFT JOIN users grader ON s.graded_by = grader.id
      WHERE e.cohort_id = $1 AND e.status = 'active' AND a.cohort_id = $1 AND u.role = 'student'
      ORDER BY u.full_name, a.title
    `, [parseInt(cohortId)]);

    const headers = ['Student ID', 'Full Name', 'Email', 'Assignment', 'Type', 'Total Points', 'Status', 'Submitted At', 'AI Grade', 'Final Grade', 'Grade', 'Feedback', 'Professor Comments', 'Graded At', 'Graded By'];
    const csvLines = [headers.join(',')];

    for (const row of rows) {
      const r = row as any;
      const esc = (v: any) => v == null || v === '' ? '' : `"${String(v).replace(/"/g, '""')}"`;
      const line = [
        esc(r.student_id),
        esc(r.full_name),
        esc(r.email),
        esc(r.assignment_title),
        esc(r.assignment_type),
        r.total_points || '',
        r.submission_status || 'not_submitted',
        r.submitted_at || '',
        r.ai_grade !== null && r.ai_grade !== undefined ? r.ai_grade : '',
        r.final_grade !== null && r.final_grade !== undefined ? r.final_grade : '',
        r.grade !== null && r.grade !== undefined ? r.grade : '',
        esc(r.feedback),
        esc(r.professor_comments),
        r.graded_at || '',
        esc(r.graded_by_name)
      ].join(',');
      csvLines.push(line);
    }

    const csv = csvLines.join('\n');

    return new Response(csv, {
      headers: {
        'Content-Type': 'text/csv',
        'Content-Disposition': `attachment; filename="grades_export_cohort_${cohortId}.csv"`
      }
    });
  } catch (error) {
    console.error('Export grades error:', error);
    return c.json<ApiResponse>({ success: false, error: 'Failed to export grades' }, 500);
  }
});

admin.get('/attendance/export', async (c: AuthContext) => {
  try {
    const cohortId = c.req.query('cohort_id');

    if (!cohortId) {
      return c.json<ApiResponse>({ success: false, error: 'cohort_id is required' }, 400);
    }

    const rows = await query(`
      SELECT 
        u.student_id,
        u.full_name,
        u.email,
        l.lesson_number,
        l.title as lesson_title,
        a.attendance_date,
        a.status,
        a.check_in_time,
        a.notes
      FROM attendance a
      LEFT JOIN users u ON a.student_id = u.id
      LEFT JOIN lessons l ON a.lesson_id = l.id
      WHERE a.cohort_id = $1
      ORDER BY u.full_name, l.lesson_number, a.attendance_date
    `, [parseInt(cohortId)]);

    const headers = ['Student ID', 'Full Name', 'Email', 'Lesson Number', 'Lesson Title', 'Date', 'Status', 'Check-in Time', 'Notes'];
    const csvLines = [headers.join(',')];

    for (const row of rows) {
      const r = row as any;
      const line = [
        r.student_id || '',
        `"${(r.full_name || '').replace(/"/g, '""')}"`,
        r.email || '',
        r.lesson_number || '',
        `"${(r.lesson_title || '').replace(/"/g, '""')}"`,
        r.attendance_date || '',
        r.status || '',
        r.check_in_time || '',
        `"${(r.notes || '').replace(/"/g, '""')}"`
      ].join(',');
      csvLines.push(line);
    }

    const csv = csvLines.join('\n');

    return new Response(csv, {
      headers: {
        'Content-Type': 'text/csv',
        'Content-Disposition': `attachment; filename="attendance_export_cohort_${cohortId}.csv"`
      }
    });
  } catch (error) {
    console.error('Export attendance error:', error);
    return c.json<ApiResponse>({ success: false, error: 'Failed to export attendance' }, 500);
  }
});

admin.get('/grades/report/:cohortId', async (c: AuthContext) => {
  try {
    const cohortId = parseInt(c.req.param('cohortId'));

    const assignments = await query(`
      SELECT id, title, total_points, due_date, type
      FROM assignments WHERE cohort_id = $1
      ORDER BY due_date ASC, id ASC
    `, [cohortId]);

    const students = await query(`
      SELECT u.id, u.full_name, u.student_id, u.email, e.final_grade_override
      FROM users u
      INNER JOIN enrollments e ON u.id = e.student_id
      WHERE e.cohort_id = $1 AND e.status = 'active' AND u.role = 'student' AND u.is_active = true
      ORDER BY u.full_name
    `, [cohortId]);

    const submissions = await query(`
      SELECT s.id, s.assignment_id, s.student_id, s.status, s.grade, s.ai_grade, s.final_grade,
             s.feedback, s.ai_feedback, s.submitted_at, s.graded_at, s.answers_json
      FROM submissions s
      INNER JOIN assignments a ON s.assignment_id = a.id
      WHERE a.cohort_id = $1
    `, [cohortId]);

    return c.json({ success: true, data: { assignments, students, submissions } });
  } catch (error) {
    console.error('Grades report error:', error);
    return c.json<ApiResponse>({ success: false, error: 'Failed to load grades report' }, 500);
  }
});

admin.put('/grades/report/:cohortId/override/:studentId', async (c: AuthContext) => {
  try {
    const cohortId = parseInt(c.req.param('cohortId'));
    const studentId = parseInt(c.req.param('studentId'));
    if (Number.isNaN(cohortId) || Number.isNaN(studentId)) {
      return c.json<ApiResponse>({ success: false, error: 'Invalid cohort or student ID' }, 400);
    }
    const body = await c.req.json<{ final_grade_override?: string | null }>();
    const raw = body.final_grade_override;
    let value: string | null = null;
    if (raw !== null && raw !== undefined && String(raw).trim() !== '') {
      const v = String(raw).trim().toUpperCase();
      const allowed = ['A+','A','A-','B+','B','B-','C+','C','C-','D+','D','D-','F'];
      if (!allowed.includes(v)) {
        return c.json<ApiResponse>({ success: false, error: 'Invalid grade. Use A+, A, A-, B+, B, B-, C+, C, C-, D+, D, D-, or F.' }, 400);
      }
      value = v;
    }
    const result = await execute(
      'UPDATE enrollments SET final_grade_override = $1 WHERE student_id = $2 AND cohort_id = $3',
      [value, studentId, cohortId]
    );
    if (!result || result.rowCount === 0) {
      return c.json<ApiResponse>({ success: false, error: 'Enrollment not found' }, 404);
    }
    return c.json({ success: true, data: { final_grade_override: value } });
  } catch (error) {
    console.error('Override grade error:', error);
    return c.json<ApiResponse>({ success: false, error: 'Failed to set override' }, 500);
  }
});

admin.get('/submission-files/export', async (c: AuthContext) => {
  try {
    const fileId = c.req.query('file_id');
    if (!fileId) {
      const files = await query(`
        SELECT id, submission_id, file_name, file_type, file_size, 
               CASE WHEN file_data IS NOT NULL THEN true ELSE false END as has_data
        FROM submission_files ORDER BY id
      `);
      return c.json({ success: true, data: files });
    }

    const file = await queryOne<any>(`
      SELECT id, submission_id, file_name, file_type, file_size, 
             encode(file_data, 'base64') as file_data_base64
      FROM submission_files WHERE id = $1
    `, [parseInt(fileId as string)]);

    if (!file) return c.json({ success: false, error: 'File not found' }, 404);
    return c.json({ success: true, data: file });
  } catch (error) {
    console.error('Export submission files error:', error);
    return c.json<ApiResponse>({ success: false, error: 'Failed to export files' }, 500);
  }
});

export default admin;

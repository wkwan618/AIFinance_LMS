import { Hono } from 'hono';
import type { ApiResponse, Attendance, JWTPayload } from '../types';
import { requireAuth, requireProfessor } from '../middleware/auth';
import { query, queryOne, execute } from '../utils/pg';

const app = new Hono<{ Variables: { user: JWTPayload } }>();

app.post('/checkin', requireAuth, async (c) => {
  try {
    const { lessonId, sessionCode } = await c.req.json();
    const user = c.get('user');

    if (user.role !== 'student') {
      return c.json({ success: false, error: 'Only students can check in' }, 403);
    }

    const enrollment = await queryOne(`
      SELECT cohort_id FROM enrollments 
      WHERE student_id = $1 AND status = 'active'
      LIMIT 1
    `, [user.userId]);

    if (!enrollment) {
      return c.json({ success: false, error: 'You are not enrolled in any cohort' }, 400);
    }

    let actualLessonId = lessonId;

    if (sessionCode) {
      const session = await queryOne(`
        SELECT * FROM attendance_sessions 
        WHERE session_code = $1 AND expires_at > NOW()
      `, [sessionCode]);

      if (!session) {
        return c.json({ success: false, error: 'Invalid or expired session code' }, 400);
      }

      actualLessonId = actualLessonId || session.lesson_id;
    }

    if (!actualLessonId) {
      return c.json({ success: false, error: 'Lesson ID is required' }, 400);
    }

    const existing = await queryOne(`
      SELECT id FROM attendance 
      WHERE student_id = $1 AND lesson_id = $2 AND attendance_date = CURRENT_DATE
    `, [user.userId, actualLessonId]);

    if (existing) {
      return c.json({ success: false, error: 'You have already checked in for this lesson today' }, 400);
    }

    const result = await execute(`
      INSERT INTO attendance (student_id, cohort_id, lesson_id, attendance_date, status, check_in_time)
      VALUES ($1, $2, $3, CURRENT_DATE, 'present', NOW())
    `, [user.userId, enrollment.cohort_id, actualLessonId]);

    return c.json({ 
      success: true, 
      message: 'Check-in successful!',
      data: { attendanceId: result.insertedId }
    });
  } catch (error: any) {
    return c.json({ success: false, error: error.message || 'Check-in failed' }, 500);
  }
});

app.get('/student/:studentId', requireAuth, async (c) => {
  try {
    const studentId = parseInt(c.req.param('studentId'));
    const user = c.get('user');

    if (user.role === 'student' && user.userId !== studentId) {
      return c.json({ success: false, error: 'Access denied' }, 403);
    }

    const records = await query(`
      SELECT 
        a.*,
        l.title as lesson_title,
        l.lesson_number,
        c.name as cohort_name
      FROM attendance a
      LEFT JOIN lessons l ON a.lesson_id = l.id
      LEFT JOIN cohorts c ON a.cohort_id = c.id
      WHERE a.student_id = $1
      ORDER BY a.attendance_date DESC, a.lesson_id
    `, [studentId]);

    return c.json({ success: true, data: records });
  } catch (error: any) {
    return c.json({ success: false, error: error.message }, 500);
  }
});

app.post('/session', requireAuth, requireProfessor, async (c) => {
  try {
    const { lessonId, duration } = await c.req.json();
    const user = c.get('user');

    const sessionCode = Math.floor(100000 + Math.random() * 900000).toString();
    const durationMinutes = duration || 30;
    
    // Calculate expiration time in JavaScript
    const expiresAt = new Date(Date.now() + durationMinutes * 60 * 1000);
    
    const result = await execute(`
      INSERT INTO attendance_sessions (lesson_id, session_code, created_by, expires_at)
      VALUES ($1, $2, $3, $4)
    `, [lessonId, sessionCode, user.userId, expiresAt.toISOString()]);

    return c.json({ 
      success: true, 
      data: { 
        sessionId: result.insertedId,
        sessionCode,
        lessonId,
        expiresIn: durationMinutes
      }
    });
  } catch (error: any) {
    return c.json({ success: false, error: error.message }, 500);
  }
});

app.get('/sessions', requireAuth, requireProfessor, async (c) => {
  try {
    const sessions = await query(`
      SELECT 
        s.*,
        l.title as lesson_title,
        l.lesson_number,
        u.full_name as created_by_name
      FROM attendance_sessions s
      LEFT JOIN lessons l ON s.lesson_id = l.id
      LEFT JOIN users u ON s.created_by = u.id
      WHERE s.expires_at > NOW()
      ORDER BY s.created_at DESC
    `);

    return c.json({ success: true, data: sessions });
  } catch (error: any) {
    return c.json({ success: false, error: error.message }, 500);
  }
});

app.post('/record', requireAuth, requireProfessor, async (c) => {
  try {
    const { studentId, lessonId, cohortId, status, notes } = await c.req.json();
    const user = c.get('user');

    const existing = await queryOne(`
      SELECT id FROM attendance 
      WHERE student_id = $1 AND lesson_id = $2 AND attendance_date = CURRENT_DATE
    `, [studentId, lessonId]);

    if (existing) {
      await execute(`
        UPDATE attendance 
        SET status = $1, notes = $2, recorded_by = $3
        WHERE id = $4
      `, [status, notes || null, user.userId, existing.id]);

      return c.json({ 
        success: true, 
        message: 'Attendance updated',
        data: { attendanceId: existing.id }
      });
    }

    const result = await execute(`
      INSERT INTO attendance (student_id, cohort_id, lesson_id, attendance_date, status, notes, recorded_by)
      VALUES ($1, $2, $3, CURRENT_DATE, $4, $5, $6)
    `, [studentId, cohortId, lessonId, status, notes || null, user.userId]);

    return c.json({ 
      success: true, 
      message: 'Attendance recorded',
      data: { attendanceId: result.insertedId }
    });
  } catch (error: any) {
    return c.json({ success: false, error: error.message }, 500);
  }
});

app.post('/record-bulk', requireAuth, requireProfessor, async (c) => {
  try {
    const { lessonId, cohortId, attendanceRecords } = await c.req.json();
    const user = c.get('user');

    const results = [];
    
    for (const record of attendanceRecords) {
      const existing = await queryOne(`
        SELECT id FROM attendance 
        WHERE student_id = $1 AND lesson_id = $2 AND attendance_date = CURRENT_DATE
      `, [record.studentId, lessonId]);

      if (existing) {
        await execute(`
          UPDATE attendance 
          SET status = $1, notes = $2, recorded_by = $3
          WHERE id = $4
        `, [record.status, record.notes || null, user.userId, existing.id]);
        results.push({ studentId: record.studentId, attendanceId: existing.id, action: 'updated' });
      } else {
        const result = await execute(`
          INSERT INTO attendance (student_id, cohort_id, lesson_id, attendance_date, status, notes, recorded_by)
          VALUES ($1, $2, $3, CURRENT_DATE, $4, $5, $6)
        `, [record.studentId, cohortId, lessonId, record.status, record.notes || null, user.userId]);
        results.push({ studentId: record.studentId, attendanceId: result.insertedId, action: 'created' });
      }
    }

    return c.json({ 
      success: true, 
      message: `${results.length} attendance records processed`,
      data: results
    });
  } catch (error: any) {
    return c.json({ success: false, error: error.message }, 500);
  }
});

app.get('/lesson/:lessonId', requireAuth, requireProfessor, async (c) => {
  try {
    const lessonId = parseInt(c.req.param('lessonId'));
    const cohortId = c.req.query('cohortId');

    let sql = `
      SELECT 
        a.*,
        u.full_name,
        u.student_id,
        u.email
      FROM attendance a
      LEFT JOIN users u ON a.student_id = u.id
      WHERE a.lesson_id = $1
    `;
    const params: any[] = [lessonId];

    if (cohortId) {
      sql += ` AND a.cohort_id = $2`;
      params.push(parseInt(cohortId));
    }

    sql += ` ORDER BY u.full_name`;

    const records = await query(sql, params);

    return c.json({ success: true, data: records });
  } catch (error: any) {
    return c.json({ success: false, error: error.message }, 500);
  }
});

app.get('/cohort/:cohortId', requireAuth, requireProfessor, async (c) => {
  try {
    const cohortId = parseInt(c.req.param('cohortId'));

    const records = await query(`
      SELECT 
        a.*,
        u.full_name,
        u.student_id,
        u.email,
        l.title as lesson_title,
        l.lesson_number
      FROM attendance a
      LEFT JOIN users u ON a.student_id = u.id
      LEFT JOIN lessons l ON a.lesson_id = l.id
      WHERE a.cohort_id = $1
      ORDER BY a.attendance_date DESC, l.lesson_number, u.full_name
    `, [cohortId]);

    return c.json({ success: true, data: records });
  } catch (error: any) {
    return c.json({ success: false, error: error.message }, 500);
  }
});

app.get('/summary/:cohortId', requireAuth, requireProfessor, async (c) => {
  try {
    const cohortId = parseInt(c.req.param('cohortId'));

    const summary = await query(`
      SELECT 
        u.id as student_id,
        u.full_name,
        u.student_id,
        u.email,
        COUNT(CASE WHEN a.status = 'present' THEN 1 END)::int as present_count,
        COUNT(CASE WHEN a.status = 'absent' THEN 1 END)::int as absent_count,
        COUNT(CASE WHEN a.status = 'late' THEN 1 END)::int as late_count,
        COUNT(CASE WHEN a.status = 'excused' THEN 1 END)::int as excused_count,
        COUNT(a.id)::int as total_records,
        ROUND(
          CAST(COUNT(CASE WHEN a.status = 'present' THEN 1 END) AS NUMERIC) / 
          NULLIF(COUNT(a.id), 0) * 100, 
          2
        ) as attendance_rate
      FROM users u
      INNER JOIN enrollments e ON u.id = e.student_id
      LEFT JOIN attendance a ON u.id = a.student_id AND a.cohort_id = $1
      WHERE e.cohort_id = $1 AND e.status = 'active' AND u.role = 'student'
      GROUP BY u.id, u.full_name, u.student_id, u.email
      ORDER BY u.full_name
    `, [cohortId]);

    return c.json({ success: true, data: summary });
  } catch (error: any) {
    return c.json({ success: false, error: error.message }, 500);
  }
});

app.put('/:id', requireAuth, requireProfessor, async (c) => {
  try {
    const id = parseInt(c.req.param('id'));
    const { status, notes } = await c.req.json();
    const user = c.get('user');

    await execute(`
      UPDATE attendance 
      SET status = $1, notes = $2, recorded_by = $3
      WHERE id = $4
    `, [status, notes || null, user.userId, id]);

    return c.json({ success: true, message: 'Attendance updated' });
  } catch (error: any) {
    return c.json({ success: false, error: error.message }, 500);
  }
});

app.delete('/:id', requireAuth, requireProfessor, async (c) => {
  try {
    const id = parseInt(c.req.param('id'));

    await execute('DELETE FROM attendance WHERE id = $1', [id]);

    return c.json({ success: true, message: 'Attendance record deleted' });
  } catch (error: any) {
    return c.json({ success: false, error: error.message }, 500);
  }
});

app.get('/export/:cohortId', requireAuth, requireProfessor, async (c) => {
  try {
    const cohortId = parseInt(c.req.param('cohortId'));

    const data = await query(`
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
    `, [cohortId]);

    return c.json({ success: true, data });
  } catch (error: any) {
    return c.json({ success: false, error: error.message }, 500);
  }
});

export default app;

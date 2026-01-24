import { Hono } from 'hono'
import type { Bindings, ApiResponse, Attendance } from '../types'
import { requireAuth, requireProfessor } from '../middleware/auth'

const app = new Hono<{ Bindings: Bindings }>()

// ==================== STUDENT ENDPOINTS ====================

// Student check-in (self-service)
app.post('/checkin', requireAuth, async (c) => {
  try {
    const { lessonId, sessionCode } = await c.req.json()
    const user = c.get('user')

    if (user.role !== 'student') {
      return c.json({ success: false, error: 'Only students can check in' }, 403)
    }

    const { env } = c

    // Verify student is enrolled in a cohort
    const enrollment = await env.DB.prepare(`
      SELECT cohort_id FROM enrollments 
      WHERE student_id = ? AND status = 'active'
      LIMIT 1
    `).bind(user.userId).first()

    if (!enrollment) {
      return c.json({ success: false, error: 'You are not enrolled in any cohort' }, 400)
    }

    // Determine the actual lesson ID
    let actualLessonId = lessonId

    // If session code provided, verify it and get lesson ID from session
    if (sessionCode) {
      const session = await env.DB.prepare(`
        SELECT * FROM attendance_sessions 
        WHERE session_code = ? AND expires_at > datetime('now')
      `).bind(sessionCode).first()

      if (!session) {
        return c.json({ success: false, error: 'Invalid or expired session code' }, 400)
      }

      // Use lesson ID from session if not provided
      actualLessonId = actualLessonId || session.lesson_id
    }

    // Ensure we have a lesson ID
    if (!actualLessonId) {
      return c.json({ success: false, error: 'Lesson ID is required' }, 400)
    }

    // Check if already checked in
    const existing = await env.DB.prepare(`
      SELECT id FROM attendance 
      WHERE student_id = ? AND lesson_id = ? AND attendance_date = date('now')
    `).bind(user.userId, actualLessonId).first()

    if (existing) {
      return c.json({ success: false, error: 'You have already checked in for this lesson today' }, 400)
    }

    // Record attendance
    const result = await env.DB.prepare(`
      INSERT INTO attendance (student_id, cohort_id, lesson_id, attendance_date, status, check_in_time)
      VALUES (?, ?, ?, date('now'), 'present', time('now'))
    `).bind(user.userId, enrollment.cohort_id, actualLessonId).run()

    return c.json({ 
      success: true, 
      message: 'Check-in successful!',
      data: { attendanceId: result.meta.last_row_id }
    })
  } catch (error: any) {
    return c.json({ success: false, error: error.message || 'Check-in failed' }, 500)
  }
})

// Get student's own attendance history
app.get('/student/:studentId', requireAuth, async (c) => {
  try {
    const studentId = parseInt(c.req.param('studentId'))
    const user = c.get('user')

    // Students can only view their own attendance
    if (user.role === 'student' && user.userId !== studentId) {
      return c.json({ success: false, error: 'Access denied' }, 403)
    }

    const { env } = c

    const records = await env.DB.prepare(`
      SELECT 
        a.*,
        l.title as lesson_title,
        l.lesson_number,
        c.name as cohort_name
      FROM attendance a
      LEFT JOIN lessons l ON a.lesson_id = l.id
      LEFT JOIN cohorts c ON a.cohort_id = c.id
      WHERE a.student_id = ?
      ORDER BY a.attendance_date DESC, a.lesson_id
    `).bind(studentId).all()

    return c.json({ success: true, data: records.results })
  } catch (error: any) {
    return c.json({ success: false, error: error.message }, 500)
  }
})

// ==================== PROFESSOR ENDPOINTS ====================

// Create attendance session (generates session code for QR/manual entry)
app.post('/session', requireAuth, requireProfessor, async (c) => {
  try {
    const { lessonId, duration } = await c.req.json()
    const user = c.get('user')
    const { env } = c

    // Generate random 6-digit session code
    const sessionCode = Math.floor(100000 + Math.random() * 900000).toString()

    // Calculate expiration time (default 30 minutes)
    const durationMinutes = duration || 30
    
    const result = await env.DB.prepare(`
      INSERT INTO attendance_sessions (lesson_id, session_code, created_by, expires_at)
      VALUES (?, ?, ?, datetime('now', '+' || ? || ' minutes'))
    `).bind(lessonId, sessionCode, user.userId, durationMinutes).run()

    return c.json({ 
      success: true, 
      data: { 
        sessionId: result.meta.last_row_id,
        sessionCode,
        lessonId,
        expiresIn: durationMinutes
      }
    })
  } catch (error: any) {
    return c.json({ success: false, error: error.message }, 500)
  }
})

// Get active sessions
app.get('/sessions', requireAuth, requireProfessor, async (c) => {
  try {
    const { env } = c

    const sessions = await env.DB.prepare(`
      SELECT 
        s.*,
        l.title as lesson_title,
        l.lesson_number,
        u.full_name as created_by_name
      FROM attendance_sessions s
      LEFT JOIN lessons l ON s.lesson_id = l.id
      LEFT JOIN users u ON s.created_by = u.id
      WHERE s.expires_at > datetime('now')
      ORDER BY s.created_at DESC
    `).all()

    return c.json({ success: true, data: sessions.results })
  } catch (error: any) {
    return c.json({ success: false, error: error.message }, 500)
  }
})

// Manual attendance recording by professor
app.post('/record', requireAuth, requireProfessor, async (c) => {
  try {
    const { studentId, lessonId, cohortId, status, notes } = await c.req.json()
    const user = c.get('user')
    const { env } = c

    // Check if attendance already recorded
    const existing = await env.DB.prepare(`
      SELECT id FROM attendance 
      WHERE student_id = ? AND lesson_id = ? AND attendance_date = date('now')
    `).bind(studentId, lessonId).first()

    if (existing) {
      // Update existing record
      await env.DB.prepare(`
        UPDATE attendance 
        SET status = ?, notes = ?, recorded_by = ?
        WHERE id = ?
      `).bind(status, notes || null, user.userId, existing.id).run()

      return c.json({ 
        success: true, 
        message: 'Attendance updated',
        data: { attendanceId: existing.id }
      })
    }

    // Create new record
    const result = await env.DB.prepare(`
      INSERT INTO attendance (student_id, cohort_id, lesson_id, attendance_date, status, notes, recorded_by)
      VALUES (?, ?, ?, date('now'), ?, ?, ?)
    `).bind(studentId, cohortId, lessonId, status, notes || null, user.userId).run()

    return c.json({ 
      success: true, 
      message: 'Attendance recorded',
      data: { attendanceId: result.meta.last_row_id }
    })
  } catch (error: any) {
    return c.json({ success: false, error: error.message }, 500)
  }
})

// Bulk attendance recording
app.post('/record-bulk', requireAuth, requireProfessor, async (c) => {
  try {
    const { lessonId, cohortId, attendanceRecords } = await c.req.json()
    const user = c.get('user')
    const { env } = c

    // attendanceRecords format: [{ studentId, status, notes }]
    const results = []
    
    for (const record of attendanceRecords) {
      const existing = await env.DB.prepare(`
        SELECT id FROM attendance 
        WHERE student_id = ? AND lesson_id = ? AND attendance_date = date('now')
      `).bind(record.studentId, lessonId).first()

      if (existing) {
        await env.DB.prepare(`
          UPDATE attendance 
          SET status = ?, notes = ?, recorded_by = ?
          WHERE id = ?
        `).bind(record.status, record.notes || null, user.userId, existing.id).run()
        results.push({ studentId: record.studentId, attendanceId: existing.id, action: 'updated' })
      } else {
        const result = await env.DB.prepare(`
          INSERT INTO attendance (student_id, cohort_id, lesson_id, attendance_date, status, notes, recorded_by)
          VALUES (?, ?, ?, date('now'), ?, ?, ?)
        `).bind(record.studentId, cohortId, lessonId, record.status, record.notes || null, user.userId).run()
        results.push({ studentId: record.studentId, attendanceId: result.meta.last_row_id, action: 'created' })
      }
    }

    return c.json({ 
      success: true, 
      message: `${results.length} attendance records processed`,
      data: results
    })
  } catch (error: any) {
    return c.json({ success: false, error: error.message }, 500)
  }
})

// Get attendance for a specific lesson
app.get('/lesson/:lessonId', requireAuth, requireProfessor, async (c) => {
  try {
    const lessonId = parseInt(c.req.param('lessonId'))
    const cohortId = c.req.query('cohortId')
    const { env } = c

    let query = `
      SELECT 
        a.*,
        u.full_name,
        u.student_id,
        u.email
      FROM attendance a
      LEFT JOIN users u ON a.student_id = u.id
      WHERE a.lesson_id = ?
    `
    const params = [lessonId]

    if (cohortId) {
      query += ` AND a.cohort_id = ?`
      params.push(parseInt(cohortId))
    }

    query += ` ORDER BY u.full_name`

    const records = await env.DB.prepare(query).bind(...params).all()

    return c.json({ success: true, data: records.results })
  } catch (error: any) {
    return c.json({ success: false, error: error.message }, 500)
  }
})

// Get attendance for a cohort
app.get('/cohort/:cohortId', requireAuth, requireProfessor, async (c) => {
  try {
    const cohortId = parseInt(c.req.param('cohortId'))
    const { env } = c

    const records = await env.DB.prepare(`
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
      WHERE a.cohort_id = ?
      ORDER BY a.attendance_date DESC, l.lesson_number, u.full_name
    `).bind(cohortId).all()

    return c.json({ success: true, data: records.results })
  } catch (error: any) {
    return c.json({ success: false, error: error.message }, 500)
  }
})

// Get attendance summary for a cohort
app.get('/summary/:cohortId', requireAuth, requireProfessor, async (c) => {
  try {
    const cohortId = parseInt(c.req.param('cohortId'))
    const { env } = c

    // Get all students in cohort with their attendance stats
    const summary = await env.DB.prepare(`
      SELECT 
        u.id as student_id,
        u.full_name,
        u.student_id,
        u.email,
        COUNT(CASE WHEN a.status = 'present' THEN 1 END) as present_count,
        COUNT(CASE WHEN a.status = 'absent' THEN 1 END) as absent_count,
        COUNT(CASE WHEN a.status = 'late' THEN 1 END) as late_count,
        COUNT(CASE WHEN a.status = 'excused' THEN 1 END) as excused_count,
        COUNT(a.id) as total_records,
        ROUND(
          CAST(COUNT(CASE WHEN a.status = 'present' THEN 1 END) AS FLOAT) / 
          NULLIF(COUNT(a.id), 0) * 100, 
          2
        ) as attendance_rate
      FROM users u
      INNER JOIN enrollments e ON u.id = e.student_id
      LEFT JOIN attendance a ON u.id = a.student_id AND a.cohort_id = ?
      WHERE e.cohort_id = ? AND e.status = 'active' AND u.role = 'student'
      GROUP BY u.id, u.full_name, u.student_id, u.email
      ORDER BY u.full_name
    `).bind(cohortId, cohortId).all()

    return c.json({ success: true, data: summary.results })
  } catch (error: any) {
    return c.json({ success: false, error: error.message }, 500)
  }
})

// Update attendance record
app.put('/:id', requireAuth, requireProfessor, async (c) => {
  try {
    const id = parseInt(c.req.param('id'))
    const { status, notes } = await c.req.json()
    const user = c.get('user')
    const { env } = c

    await env.DB.prepare(`
      UPDATE attendance 
      SET status = ?, notes = ?, recorded_by = ?
      WHERE id = ?
    `).bind(status, notes || null, user.userId, id).run()

    return c.json({ success: true, message: 'Attendance updated' })
  } catch (error: any) {
    return c.json({ success: false, error: error.message }, 500)
  }
})

// Delete attendance record
app.delete('/:id', requireAuth, requireProfessor, async (c) => {
  try {
    const id = parseInt(c.req.param('id'))
    const { env } = c

    await env.DB.prepare(`DELETE FROM attendance WHERE id = ?`).bind(id).run()

    return c.json({ success: true, message: 'Attendance record deleted' })
  } catch (error: any) {
    return c.json({ success: false, error: error.message }, 500)
  }
})

// Export attendance to CSV (returns data for frontend to process)
app.get('/export/:cohortId', requireAuth, requireProfessor, async (c) => {
  try {
    const cohortId = parseInt(c.req.param('cohortId'))
    const { env } = c

    const data = await env.DB.prepare(`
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
      WHERE a.cohort_id = ?
      ORDER BY u.full_name, l.lesson_number, a.attendance_date
    `).bind(cohortId).all()

    return c.json({ success: true, data: data.results })
  } catch (error: any) {
    return c.json({ success: false, error: error.message }, 500)
  }
})

export default app

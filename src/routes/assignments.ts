import { Hono } from 'hono'
import { requireAuth, requireProfessor } from '../middleware/auth'
import type { AuthBindings } from '../types'

const app = new Hono<{ Bindings: AuthBindings }>()

// ==================== PROFESSOR ROUTES ====================

// Get all assignments for admin panel (active cohort)
app.get('/admin', requireAuth, requireProfessor, async (c) => {
  try {
    const { env } = c
    
    // Get active cohort
    const cohortResult = await env.DB.prepare(`
      SELECT id FROM cohorts WHERE is_active = 1 LIMIT 1
    `).first()
    
    if (!cohortResult) {
      return c.json({ success: false, error: 'No active cohort found' }, 400)
    }

    const assignments = await env.DB.prepare(`
      SELECT a.*, 
             u.full_name as created_by_name,
             l.title as lesson_title,
             COUNT(DISTINCT s.id) as submission_count,
             COUNT(DISTINCT CASE WHEN s.status = 'graded' THEN s.id END) as graded_count
      FROM assignments a
      LEFT JOIN users u ON a.created_by = u.id
      LEFT JOIN lessons l ON a.lesson_id = l.id
      LEFT JOIN submissions s ON a.id = s.assignment_id
      WHERE a.cohort_id = ?
      GROUP BY a.id
      ORDER BY a.due_date DESC
    `).bind(cohortResult.id).all()
    
    // Map database fields to frontend expected fields
    const mappedAssignments = assignments.results?.map((a: any) => ({
      ...a,
      use_ai_grading: a.ai_grading_enabled,
      auto_grade: a.ai_grading_mode === 'auto',
      ai_rubric: a.ai_grading_prompt
    }))

    return c.json({ success: true, data: mappedAssignments })
  } catch (error) {
    console.error('Get assignments error:', error)
    return c.json({ success: false, error: 'Failed to fetch assignments' }, 500)
  }
})

// Get all assignments for a cohort
app.get('/cohort/:cohortId', requireAuth, requireProfessor, async (c) => {
  try {
    const { cohortId } = c.req.param()
    const { env } = c

    const assignments = await env.DB.prepare(`
      SELECT a.*, 
             u.full_name as created_by_name,
             l.title as lesson_title,
             COUNT(DISTINCT s.id) as submission_count,
             COUNT(DISTINCT CASE WHEN s.status = 'graded' THEN s.id END) as graded_count
      FROM assignments a
      LEFT JOIN users u ON a.created_by = u.id
      LEFT JOIN lessons l ON a.lesson_id = l.id
      LEFT JOIN submissions s ON a.id = s.assignment_id
      WHERE a.cohort_id = ?
      GROUP BY a.id
      ORDER BY a.due_date DESC
    `).bind(cohortId).all()

    return c.json({ success: true, data: assignments.results })
  } catch (error) {
    console.error('Get assignments error:', error)
    return c.json({ success: false, error: 'Failed to fetch assignments' }, 500)
  }
})

// Create assignment
app.post('/', requireAuth, requireProfessor, async (c) => {
  try {
    const user = c.get('user')
    const { env } = c
    const data = await c.req.json()
    
    // Get active cohort for professor
    const cohortResult = await env.DB.prepare(`
      SELECT id FROM cohorts WHERE is_active = 1 LIMIT 1
    `).first()
    
    if (!cohortResult) {
      return c.json({ success: false, error: 'No active cohort found' }, 400)
    }

    const result = await env.DB.prepare(`
      INSERT INTO assignments (
        cohort_id, lesson_id, title, description, type, due_date, total_points,
        ai_grading_enabled, ai_grading_mode, ai_grading_prompt, rubric_json,
        require_professor_review, created_by
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).bind(
      cohortResult.id, // Use active cohort
      data.lesson_id || null,
      data.title,
      data.description || null,
      data.type,
      data.due_date,
      data.total_points || 100,
      data.use_ai_grading ? 1 : 0,
      data.auto_grade ? 'auto' : 'assisted',
      data.ai_rubric || null,
      null, // rubric_json - can be used for structured rubrics later
      data.auto_grade ? 0 : 1, // require_professor_review = !auto_grade
      user.userId
    ).run()

    return c.json({ 
      success: true, 
      data: { assignmentId: result.meta.last_row_id }
    })
  } catch (error) {
    console.error('Create assignment error:', error)
    return c.json({ success: false, error: 'Failed to create assignment' }, 500)
  }
})

// Update assignment
app.put('/:id', requireAuth, requireProfessor, async (c) => {
  try {
    const { id } = c.req.param()
    const { env } = c
    const data = await c.req.json()

    await env.DB.prepare(`
      UPDATE assignments 
      SET title = ?, description = ?, type = ?, due_date = ?, total_points = ?,
          ai_grading_enabled = ?, ai_grading_mode = ?, ai_grading_prompt = ?,
          rubric_json = ?, require_professor_review = ?,
          updated_at = datetime('now')
      WHERE id = ?
    `).bind(
      data.title,
      data.description,
      data.type,
      data.dueDate,
      data.totalPoints,
      data.aiGradingEnabled ? 1 : 0,
      data.aiGradingMode,
      data.aiGradingPrompt,
      data.rubric ? JSON.stringify(data.rubric) : null,
      data.requireProfessorReview ? 1 : 0,
      id
    ).run()

    return c.json({ success: true })
  } catch (error) {
    console.error('Update assignment error:', error)
    return c.json({ success: false, error: 'Failed to update assignment' }, 500)
  }
})

// Delete assignment
app.delete('/:id', requireAuth, requireProfessor, async (c) => {
  try {
    const { id } = c.req.param()
    const { env } = c

    await env.DB.prepare(`DELETE FROM assignments WHERE id = ?`).bind(id).run()

    return c.json({ success: true })
  } catch (error) {
    console.error('Delete assignment error:', error)
    return c.json({ success: false, error: 'Failed to delete assignment' }, 500)
  }
})

// Get submissions for an assignment (professor view)
app.get('/:id/submissions', requireAuth, requireProfessor, async (c) => {
  try {
    const { id } = c.req.param()
    const { env } = c

    const submissions = await env.DB.prepare(`
      SELECT s.*,
             u.student_id, u.full_name, u.email,
             grader.full_name as graded_by_name
      FROM submissions s
      JOIN users u ON s.student_id = u.id
      LEFT JOIN users grader ON s.graded_by = grader.id
      WHERE s.assignment_id = ?
      ORDER BY s.submitted_at DESC
    `).bind(id).all()

    // Get files for each submission
    for (const submission of submissions.results) {
      const files = await env.DB.prepare(`
        SELECT * FROM submission_files WHERE submission_id = ?
      `).bind(submission.id).all()
      submission.files = files.results
    }

    return c.json({ success: true, data: submissions.results })
  } catch (error) {
    console.error('Get submissions error:', error)
    return c.json({ success: false, error: 'Failed to fetch submissions' }, 500)
  }
})

// ==================== STUDENT ROUTES ====================

// Get assignments for student's cohort (alias for /my-assignments)
app.get('/student', requireAuth, async (c) => {
  try {
    const user = c.get('user')
    const { env } = c

    if (user.role !== 'student') {
      return c.json({ success: false, error: 'Only students can access this' }, 403)
    }

    // Get student's cohort
    const enrollment = await env.DB.prepare(`
      SELECT cohort_id FROM enrollments 
      WHERE student_id = ? AND status = 'active'
      LIMIT 1
    `).bind(user.userId).first()

    if (!enrollment) {
      return c.json({ success: true, data: [] })
    }

    // Get assignments with submission status
    const assignments = await env.DB.prepare(`
      SELECT a.*,
             l.title as lesson_title,
             s.id as submission_id,
             s.status as submission_status,
             s.submitted_at,
             s.final_grade as grade,
             s.ai_grade,
             s.feedback,
             s.professor_comments
      FROM assignments a
      LEFT JOIN lessons l ON a.lesson_id = l.id
      LEFT JOIN submissions s ON a.id = s.assignment_id AND s.student_id = ?
      WHERE a.cohort_id = ?
      ORDER BY a.due_date ASC
    `).bind(user.userId, enrollment.cohort_id).all()

    return c.json({ success: true, data: assignments.results })
  } catch (error) {
    console.error('Get student assignments error:', error)
    return c.json({ success: false, error: 'Failed to fetch assignments' }, 500)
  }
})

// Get assignments for student's cohort
app.get('/my-assignments', requireAuth, async (c) => {
  try {
    const user = c.get('user')
    const { env } = c

    if (user.role !== 'student') {
      return c.json({ success: false, error: 'Only students can access this' }, 403)
    }

    // Get student's cohort
    const enrollment = await env.DB.prepare(`
      SELECT cohort_id FROM enrollments 
      WHERE student_id = ? AND status = 'active'
      LIMIT 1
    `).bind(user.userId).first()

    if (!enrollment) {
      return c.json({ success: true, data: [] })
    }

    // Get assignments with submission status
    const assignments = await env.DB.prepare(`
      SELECT a.*,
             l.title as lesson_title,
             s.id as submission_id,
             s.status as submission_status,
             s.submitted_at,
             s.final_grade,
             s.ai_grade,
             s.feedback,
             s.professor_comments
      FROM assignments a
      LEFT JOIN lessons l ON a.lesson_id = l.id
      LEFT JOIN submissions s ON a.id = s.assignment_id AND s.student_id = ?
      WHERE a.cohort_id = ?
      ORDER BY a.due_date ASC
    `).bind(user.userId, enrollment.cohort_id).all()

    return c.json({ success: true, data: assignments.results })
  } catch (error) {
    console.error('Get my assignments error:', error)
    return c.json({ success: false, error: 'Failed to fetch assignments' }, 500)
  }
})

// Submit assignment
app.post('/:id/submit', requireAuth, async (c) => {
  try {
    const user = c.get('user')
    const { id } = c.req.param()
    const { env } = c

    if (user.role !== 'student') {
      return c.json({ success: false, error: 'Only students can submit' }, 403)
    }

    const data = await c.req.json()

    // Check if already submitted
    const existing = await env.DB.prepare(`
      SELECT id FROM submissions WHERE assignment_id = ? AND student_id = ?
    `).bind(id, user.userId).first()

    let submissionId

    if (existing) {
      // Update existing submission
      await env.DB.prepare(`
        UPDATE submissions
        SET submission_text = ?, status = 'submitted', submitted_at = datetime('now')
        WHERE id = ?
      `).bind(data.submissionText || null, existing.id).run()
      submissionId = existing.id
    } else {
      // Create new submission
      const result = await env.DB.prepare(`
        INSERT INTO submissions (assignment_id, student_id, submission_text, status, submitted_at)
        VALUES (?, ?, ?, 'submitted', datetime('now'))
      `).bind(id, user.userId, data.submissionText || null).run()
      submissionId = result.meta.last_row_id
    }

    // Store file references (actual files handled separately)
    if (data.files && data.files.length > 0) {
      for (const file of data.files) {
        await env.DB.prepare(`
          INSERT INTO submission_files (submission_id, file_name, file_type, file_size, r2_key)
          VALUES (?, ?, ?, ?, ?)
        `).bind(submissionId, file.fileName, file.fileType, file.fileSize, file.r2Key).run()
      }
    }

    // TODO: Trigger AI grading if enabled
    // This will be implemented in the AI grading module

    return c.json({ success: true, data: { submissionId } })
  } catch (error) {
    console.error('Submit assignment error:', error)
    return c.json({ success: false, error: 'Failed to submit assignment' }, 500)
  }
})

// Get submission details (student view)
app.get('/:id/my-submission', requireAuth, async (c) => {
  try {
    const user = c.get('user')
    const { id } = c.req.param()
    const { env } = c

    if (user.role !== 'student') {
      return c.json({ success: false, error: 'Only students can access this' }, 403)
    }

    const submission = await env.DB.prepare(`
      SELECT s.*, a.title as assignment_title, a.total_points
      FROM submissions s
      JOIN assignments a ON s.assignment_id = a.id
      WHERE s.assignment_id = ? AND s.student_id = ?
    `).bind(id, user.userId).first()

    if (!submission) {
      return c.json({ success: true, data: null })
    }

    // Get files
    const files = await env.DB.prepare(`
      SELECT * FROM submission_files WHERE submission_id = ?
    `).bind(submission.id).all()

    submission.files = files.results

    // Parse AI feedback if exists
    if (submission.ai_feedback) {
      try {
        submission.ai_feedback = JSON.parse(submission.ai_feedback)
      } catch (e) {
        // Leave as string if not JSON
      }
    }

    return c.json({ success: true, data: submission })
  } catch (error) {
    console.error('Get my submission error:', error)
    return c.json({ success: false, error: 'Failed to fetch submission' }, 500)
  }
})

export default app

// Submit assignment with file uploads (multipart/form-data)
app.post('/submit', requireAuth, async (c) => {
  try {
    const user = c.get('user')
    const { env } = c

    if (user.role !== 'student') {
      return c.json({ success: false, error: 'Only students can submit' }, 403)
    }

    // Parse multipart form data
    const formData = await c.req.formData()
    const assignmentId = formData.get('assignment_id')
    const submissionText = formData.get('submission_text') || null
    const files = formData.getAll('files')

    if (!assignmentId) {
      return c.json({ success: false, error: 'Assignment ID is required' }, 400)
    }

    if (!files || files.length === 0) {
      return c.json({ success: false, error: 'At least one file is required' }, 400)
    }

    // Check if assignment exists
    const assignment = await env.DB.prepare(`
      SELECT id FROM assignments WHERE id = ?
    `).bind(assignmentId).first()

    if (!assignment) {
      return c.json({ success: false, error: 'Assignment not found' }, 404)
    }

    // Check if already submitted
    const existing = await env.DB.prepare(`
      SELECT id FROM submissions WHERE assignment_id = ? AND student_id = ?
    `).bind(assignmentId, user.userId).first()

    let submissionId

    if (existing) {
      // Update existing submission
      await env.DB.prepare(`
        UPDATE submissions
        SET submission_text = ?, status = 'submitted', submitted_at = datetime('now')
        WHERE id = ?
      `).bind(submissionText, existing.id).run()
      submissionId = existing.id
      
      // Delete old files
      await env.DB.prepare(`
        DELETE FROM submission_files WHERE submission_id = ?
      `).bind(submissionId).run()
    } else {
      // Create new submission
      const result = await env.DB.prepare(`
        INSERT INTO submissions (assignment_id, student_id, submission_text, status, submitted_at)
        VALUES (?, ?, ?, 'submitted', datetime('now'))
      `).bind(assignmentId, user.userId, submissionText).run()
      submissionId = result.meta.last_row_id
    }

    // Upload files to R2 and store references
    for (const file of files) {
      if (!(file instanceof File)) continue

      // Generate unique key for R2
      const timestamp = Date.now()
      const randomStr = Math.random().toString(36).substring(7)
      const fileExt = file.name.split('.').pop()
      const r2Key = `submissions/${submissionId}/${timestamp}-${randomStr}.${fileExt}`

      // Upload to R2
      await env.R2.put(r2Key, file.stream(), {
        httpMetadata: {
          contentType: file.type
        }
      })

      // Store file reference in database
      await env.DB.prepare(`
        INSERT INTO submission_files (submission_id, file_name, file_type, file_size, r2_key)
        VALUES (?, ?, ?, ?, ?)
      `).bind(submissionId, file.name, file.type, file.size, r2Key).run()
    }

    return c.json({
      success: true,
      data: {
        submissionId,
        filesUploaded: files.length
      }
    })
  } catch (error) {
    console.error('Submit assignment error:', error)
    return c.json({ success: false, error: 'Failed to submit assignment' }, 500)
  }
})


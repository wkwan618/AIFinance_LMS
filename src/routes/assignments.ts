import { Hono } from 'hono';
import type { JWTPayload } from '../types';
import { requireAuth, requireProfessor } from '../middleware/auth';
import { query, queryOne, execute } from '../utils/pg';
import * as fs from 'fs';
import * as path from 'path';

const app = new Hono<{ Variables: { user: JWTPayload } }>();

app.get('/admin', requireAuth, requireProfessor, async (c) => {
  try {
    const cohortResult = await queryOne<{ id: number }>(`
      SELECT id FROM cohorts WHERE is_active = true LIMIT 1
    `);
    
    if (!cohortResult) {
      return c.json({ success: false, error: 'No active cohort found' }, 400);
    }

    const assignments = await query(`
      SELECT a.*, 
             u.full_name as created_by_name,
             l.title as lesson_title,
             COUNT(DISTINCT s.id)::int as submission_count,
             COUNT(DISTINCT CASE WHEN s.status = 'graded' THEN s.id END)::int as graded_count
      FROM assignments a
      LEFT JOIN users u ON a.created_by = u.id
      LEFT JOIN lessons l ON a.lesson_id = l.id
      LEFT JOIN submissions s ON a.id = s.assignment_id
      WHERE a.cohort_id = $1
      GROUP BY a.id, u.full_name, l.title
      ORDER BY a.due_date DESC
    `, [cohortResult.id]);
    
    const mappedAssignments = assignments?.map((a: any) => ({
      ...a,
      use_ai_grading: a.ai_grading_enabled,
      auto_grade: a.ai_grading_mode === 'auto',
      ai_rubric: a.ai_grading_prompt
    }));

    return c.json({ success: true, data: mappedAssignments });
  } catch (error) {
    console.error('Get assignments error:', error);
    return c.json({ success: false, error: 'Failed to fetch assignments' }, 500);
  }
});

app.get('/cohort/:cohortId', requireAuth, requireProfessor, async (c) => {
  try {
    const { cohortId } = c.req.param();

    const assignments = await query(`
      SELECT a.*, 
             u.full_name as created_by_name,
             l.title as lesson_title,
             COUNT(DISTINCT s.id)::int as submission_count,
             COUNT(DISTINCT CASE WHEN s.status = 'graded' THEN s.id END)::int as graded_count
      FROM assignments a
      LEFT JOIN users u ON a.created_by = u.id
      LEFT JOIN lessons l ON a.lesson_id = l.id
      LEFT JOIN submissions s ON a.id = s.assignment_id
      WHERE a.cohort_id = $1
      GROUP BY a.id, u.full_name, l.title
      ORDER BY a.due_date DESC
    `, [cohortId]);

    return c.json({ success: true, data: assignments });
  } catch (error) {
    console.error('Get assignments error:', error);
    return c.json({ success: false, error: 'Failed to fetch assignments' }, 500);
  }
});

app.post('/', requireAuth, requireProfessor, async (c) => {
  try {
    const user = c.get('user');
    const data = await c.req.json();
    
    const cohortResult = await queryOne<{ id: number }>(`
      SELECT id FROM cohorts WHERE is_active = true LIMIT 1
    `);
    
    if (!cohortResult) {
      return c.json({ success: false, error: 'No active cohort found' }, 400);
    }

    const result = await execute(`
      INSERT INTO assignments (
        cohort_id, lesson_id, title, description, type, due_date, total_points,
        ai_grading_enabled, ai_grading_mode, ai_grading_prompt, rubric_json,
        require_professor_review, created_by
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13)
    `, [
      cohortResult.id,
      data.lesson_id || null,
      data.title,
      data.description || null,
      data.type,
      data.due_date,
      data.total_points || 100,
      data.use_ai_grading ? true : false,
      data.auto_grade ? 'auto' : 'assisted',
      data.ai_rubric || null,
      null,
      data.auto_grade ? false : true,
      user.userId
    ]);

    return c.json({ 
      success: true, 
      data: { assignmentId: result.insertedId }
    });
  } catch (error) {
    console.error('Create assignment error:', error);
    return c.json({ success: false, error: 'Failed to create assignment' }, 500);
  }
});

app.put('/:id', requireAuth, requireProfessor, async (c) => {
  try {
    const { id } = c.req.param();
    const data = await c.req.json();

    await execute(`
      UPDATE assignments 
      SET title = $1, description = $2, type = $3, due_date = $4, total_points = $5,
          ai_grading_enabled = $6, ai_grading_mode = $7, ai_grading_prompt = $8,
          rubric_json = $9, require_professor_review = $10,
          updated_at = NOW()
      WHERE id = $11
    `, [
      data.title,
      data.description,
      data.type,
      data.dueDate,
      data.totalPoints,
      data.aiGradingEnabled ? true : false,
      data.aiGradingMode,
      data.aiGradingPrompt,
      data.rubric ? JSON.stringify(data.rubric) : null,
      data.requireProfessorReview ? true : false,
      id
    ]);

    return c.json({ success: true });
  } catch (error) {
    console.error('Update assignment error:', error);
    return c.json({ success: false, error: 'Failed to update assignment' }, 500);
  }
});

app.delete('/:id', requireAuth, requireProfessor, async (c) => {
  try {
    const { id } = c.req.param();

    await execute('DELETE FROM assignments WHERE id = $1', [id]);

    return c.json({ success: true });
  } catch (error) {
    console.error('Delete assignment error:', error);
    return c.json({ success: false, error: 'Failed to delete assignment' }, 500);
  }
});

app.get('/:id/submissions', requireAuth, requireProfessor, async (c) => {
  try {
    const { id } = c.req.param();

    const submissions = await query(`
      SELECT s.*,
             u.student_id, u.full_name, u.email,
             grader.full_name as graded_by_name
      FROM submissions s
      JOIN users u ON s.student_id = u.id
      LEFT JOIN users grader ON s.graded_by = grader.id
      WHERE s.assignment_id = $1
      ORDER BY s.submitted_at DESC
    `, [id]);

    for (const submission of submissions) {
      const files = await query(`
        SELECT * FROM submission_files WHERE submission_id = $1
      `, [submission.id]);
      submission.files = files;
    }

    return c.json({ success: true, data: submissions });
  } catch (error) {
    console.error('Get submissions error:', error);
    return c.json({ success: false, error: 'Failed to fetch submissions' }, 500);
  }
});

app.get('/my-assignments', requireAuth, async (c) => {
  try {
    const user = c.get('user');

    if (user.role !== 'student') {
      return c.json({ success: false, error: 'Only students can access this' }, 403);
    }

    const enrollment = await queryOne<{ cohort_id: number }>(`
      SELECT cohort_id FROM enrollments 
      WHERE student_id = $1 AND status = 'active'
      LIMIT 1
    `, [user.userId]);

    if (!enrollment) {
      return c.json({ success: true, data: [] });
    }

    const assignments = await query(`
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
      LEFT JOIN submissions s ON a.id = s.assignment_id AND s.student_id = $1
      WHERE a.cohort_id = $2
      ORDER BY a.due_date ASC
    `, [user.userId, enrollment.cohort_id]);

    return c.json({ success: true, data: assignments });
  } catch (error) {
    console.error('Get my assignments error:', error);
    return c.json({ success: false, error: 'Failed to fetch assignments' }, 500);
  }
});

app.post('/:id/submit', requireAuth, async (c) => {
  try {
    const user = c.get('user');
    const { id } = c.req.param();

    if (user.role !== 'student') {
      return c.json({ success: false, error: 'Only students can submit' }, 403);
    }

    // Get student's active enrollment
    const enrollment = await queryOne<{ cohort_id: number }>(`
      SELECT cohort_id FROM enrollments 
      WHERE student_id = $1 AND status = 'active'
      LIMIT 1
    `, [user.userId]);

    if (!enrollment) {
      return c.json({ success: false, error: 'You are not enrolled in any active cohort' }, 403);
    }

    // Check if assignment exists AND belongs to student's cohort
    const assignment = await queryOne<{ id: number }>(`
      SELECT id FROM assignments WHERE id = $1 AND cohort_id = $2
    `, [id, enrollment.cohort_id]);

    if (!assignment) {
      return c.json({ success: false, error: 'Assignment not found or not available for your cohort' }, 404);
    }

    const data = await c.req.json();

    const existing = await queryOne<{ id: number }>(`
      SELECT id FROM submissions WHERE assignment_id = $1 AND student_id = $2
    `, [id, user.userId]);

    let submissionId;

    if (existing) {
      await execute(`
        UPDATE submissions
        SET submission_text = $1, status = 'submitted', submitted_at = NOW()
        WHERE id = $2
      `, [data.submissionText || null, existing.id]);
      submissionId = existing.id;
    } else {
      const result = await execute(`
        INSERT INTO submissions (assignment_id, student_id, submission_text, status, submitted_at)
        VALUES ($1, $2, $3, 'submitted', NOW())
      `, [id, user.userId, data.submissionText || null]);
      submissionId = result.insertedId;
    }

    if (data.files && data.files.length > 0) {
      for (const file of data.files) {
        await execute(`
          INSERT INTO submission_files (submission_id, file_name, file_type, file_size, r2_key)
          VALUES ($1, $2, $3, $4, $5)
        `, [submissionId, file.fileName, file.fileType, file.fileSize, file.r2Key]);
      }
    }

    return c.json({ success: true, data: { submissionId } });
  } catch (error) {
    console.error('Submit assignment error:', error);
    return c.json({ success: false, error: 'Failed to submit assignment' }, 500);
  }
});

// Alias for /my-assignments (for compatibility)
app.get('/student', requireAuth, async (c) => {
  try {
    const user = c.get('user');

    if (user.role !== 'student') {
      return c.json({ success: false, error: 'Only students can access this' }, 403);
    }

    const enrollment = await queryOne<{ cohort_id: number }>(`
      SELECT cohort_id FROM enrollments 
      WHERE student_id = $1 AND status = 'active'
      LIMIT 1
    `, [user.userId]);

    if (!enrollment) {
      return c.json({ success: true, data: [] });
    }

    const assignments = await query(`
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
      LEFT JOIN submissions s ON a.id = s.assignment_id AND s.student_id = $1
      WHERE a.cohort_id = $2
      ORDER BY a.due_date ASC
    `, [user.userId, enrollment.cohort_id]);

    return c.json({ success: true, data: assignments });
  } catch (error) {
    console.error('Get student assignments error:', error);
    return c.json({ success: false, error: 'Failed to fetch assignments' }, 500);
  }
});

// Submit assignment with file uploads (multipart/form-data)
app.post('/submit', requireAuth, async (c) => {
  try {
    const user = c.get('user');

    if (user.role !== 'student') {
      return c.json({ success: false, error: 'Only students can submit' }, 403);
    }

    const formData = await c.req.formData();
    const assignmentId = formData.get('assignment_id');
    const submissionText = formData.get('submission_text') as string || null;
    const files = formData.getAll('files');

    if (!assignmentId) {
      return c.json({ success: false, error: 'Assignment ID is required' }, 400);
    }

    // Get student's active enrollment
    const enrollment = await queryOne<{ cohort_id: number }>(`
      SELECT cohort_id FROM enrollments 
      WHERE student_id = $1 AND status = 'active'
      LIMIT 1
    `, [user.userId]);

    if (!enrollment) {
      return c.json({ success: false, error: 'You are not enrolled in any active cohort' }, 403);
    }

    // Check if assignment exists AND belongs to student's cohort
    const assignment = await queryOne<{ id: number }>(`
      SELECT id FROM assignments WHERE id = $1 AND cohort_id = $2
    `, [assignmentId, enrollment.cohort_id]);

    if (!assignment) {
      return c.json({ success: false, error: 'Assignment not found or not available for your cohort' }, 404);
    }

    // Check if already submitted
    const existing = await queryOne<{ id: number }>(`
      SELECT id FROM submissions WHERE assignment_id = $1 AND student_id = $2
    `, [assignmentId, user.userId]);

    let submissionId: number;

    if (existing) {
      // Update existing submission
      await execute(`
        UPDATE submissions
        SET submission_text = $1, status = 'submitted', submitted_at = NOW()
        WHERE id = $2
      `, [submissionText, existing.id]);
      submissionId = existing.id;
      
      // Delete old files from filesystem
      const oldFiles = await query<{ file_path: string }>(`
        SELECT file_path FROM submission_files WHERE submission_id = $1
      `, [submissionId]);
      
      for (const oldFile of oldFiles || []) {
        if (oldFile.file_path) {
          try {
            fs.unlinkSync(oldFile.file_path);
          } catch (e) {
            // File might not exist
          }
        }
      }
      
      // Delete old file records
      await execute(`
        DELETE FROM submission_files WHERE submission_id = $1
      `, [submissionId]);
    } else {
      // Create new submission
      const result = await execute(`
        INSERT INTO submissions (assignment_id, student_id, submission_text, status, submitted_at)
        VALUES ($1, $2, $3, 'submitted', NOW())
      `, [assignmentId, user.userId, submissionText]);
      submissionId = result.insertedId!;
    }

    // Save uploaded files
    const uploadsDir = path.join(process.cwd(), 'uploads', 'submissions', String(submissionId));
    if (!fs.existsSync(uploadsDir)) {
      fs.mkdirSync(uploadsDir, { recursive: true });
    }

    let filesUploaded = 0;
    for (const file of files) {
      if (!(file instanceof File)) continue;

      const timestamp = Date.now();
      const randomStr = Math.random().toString(36).substring(7);
      const fileExt = file.name.split('.').pop() || 'bin';
      const fileName = `${timestamp}-${randomStr}.${fileExt}`;
      const filePath = path.join(uploadsDir, fileName);

      // Write file to disk
      const arrayBuffer = await file.arrayBuffer();
      const buffer = Buffer.from(arrayBuffer);
      fs.writeFileSync(filePath, buffer);

      // Store file reference in database
      await execute(`
        INSERT INTO submission_files (submission_id, file_name, file_type, file_size, file_path)
        VALUES ($1, $2, $3, $4, $5)
      `, [submissionId, file.name, file.type, file.size, filePath]);
      
      filesUploaded++;
    }

    return c.json({
      success: true,
      data: {
        submissionId,
        filesUploaded
      }
    });
  } catch (error) {
    console.error('Submit assignment error:', error);
    return c.json({ success: false, error: 'Failed to submit assignment' }, 500);
  }
});

app.get('/:id/my-submission', requireAuth, async (c) => {
  try {
    const user = c.get('user');
    const { id } = c.req.param();

    if (user.role !== 'student') {
      return c.json({ success: false, error: 'Only students can access this' }, 403);
    }

    const submission = await queryOne(`
      SELECT s.*, a.title as assignment_title, a.total_points
      FROM submissions s
      JOIN assignments a ON s.assignment_id = a.id
      WHERE s.assignment_id = $1 AND s.student_id = $2
    `, [id, user.userId]);

    if (!submission) {
      return c.json({ success: true, data: null });
    }

    const files = await query(`
      SELECT * FROM submission_files WHERE submission_id = $1
    `, [submission.id]);

    submission.files = files;

    if (submission.ai_feedback) {
      try {
        submission.ai_feedback = JSON.parse(submission.ai_feedback);
      } catch (e) {
      }
    }

    return c.json({ success: true, data: submission });
  } catch (error) {
    console.error('Get my submission error:', error);
    return c.json({ success: false, error: 'Failed to fetch submission' }, 500);
  }
});

export default app;

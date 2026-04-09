import { Hono } from 'hono';
import type { JWTPayload } from '../types';
import { requireAuth, requireProfessor } from '../middleware/auth';
import { query, queryOne, execute } from '../utils/pg';
import * as fs from 'fs';
import * as path from 'path';
import { gradeSubmission, Question, Answer } from '../services/aiGrading';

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

// Rubric Templates Routes (must be before /:id routes to avoid conflict)
app.get('/rubric-templates', requireAuth, requireProfessor, async (c) => {
  try {
    const templates = await query(`
      SELECT rt.*, u.full_name as created_by_name
      FROM rubric_templates rt
      LEFT JOIN users u ON rt.created_by = u.id
      ORDER BY rt.is_default DESC, rt.name ASC
    `);
    return c.json({ success: true, data: templates });
  } catch (error) {
    console.error('Get rubric templates error:', error);
    return c.json({ success: false, error: 'Failed to fetch rubric templates' }, 500);
  }
});

app.post('/rubric-templates', requireAuth, requireProfessor, async (c) => {
  try {
    const user = c.get('user');
    const data = await c.req.json();
    
    if (data.is_default) {
      await execute(`UPDATE rubric_templates SET is_default = false WHERE is_default = true`);
    }
    
    const result = await queryOne<{ id: number }>(`
      INSERT INTO rubric_templates (name, description, prompt_text, is_default, created_by)
      VALUES ($1, $2, $3, $4, $5)
      RETURNING id
    `, [data.name, data.description || null, data.prompt_text, data.is_default || false, user.userId]);
    
    return c.json({ success: true, data: { id: result?.id } });
  } catch (error) {
    console.error('Create rubric template error:', error);
    return c.json({ success: false, error: 'Failed to create rubric template' }, 500);
  }
});

app.put('/rubric-templates/:id', requireAuth, requireProfessor, async (c) => {
  try {
    const { id } = c.req.param();
    const data = await c.req.json();
    
    if (data.is_default) {
      await execute(`UPDATE rubric_templates SET is_default = false WHERE is_default = true`);
    }
    
    await execute(`
      UPDATE rubric_templates 
      SET name = $1, description = $2, prompt_text = $3, is_default = $4, updated_at = NOW()
      WHERE id = $5
    `, [data.name, data.description || null, data.prompt_text, data.is_default || false, id]);
    
    return c.json({ success: true });
  } catch (error) {
    console.error('Update rubric template error:', error);
    return c.json({ success: false, error: 'Failed to update rubric template' }, 500);
  }
});

app.delete('/rubric-templates/:id', requireAuth, requireProfessor, async (c) => {
  try {
    const { id } = c.req.param();
    await execute(`DELETE FROM rubric_templates WHERE id = $1`, [id]);
    return c.json({ success: true });
  } catch (error) {
    console.error('Delete rubric template error:', error);
    return c.json({ success: false, error: 'Failed to delete rubric template' }, 500);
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

    let totalPoints = data.total_points || 100;
    if (data.questions_json) {
      try {
        const qs = typeof data.questions_json === 'string' ? JSON.parse(data.questions_json) : data.questions_json;
        if (Array.isArray(qs) && qs.length > 0) {
          const qSum = qs.reduce((s: number, q: any) => s + (q.points || 1), 0);
          if (qSum > 0) totalPoints = qSum;
        }
      } catch (e) {}
    }

    const result = await execute(`
      INSERT INTO assignments (
        cohort_id, lesson_id, title, description, type, due_date, total_points,
        ai_grading_enabled, ai_grading_mode, ai_grading_prompt, rubric_json,
        require_professor_review, created_by, questions_json
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14)
    `, [
      cohortResult.id,
      data.lesson_id || null,
      data.title,
      data.description || null,
      data.type,
      data.due_date,
      totalPoints,
      data.use_ai_grading ? true : false,
      data.auto_grade ? 'auto' : 'assisted',
      data.ai_rubric || null,
      null,
      data.auto_grade ? false : true,
      user.userId,
      data.questions ? JSON.stringify(data.questions) : null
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

    let totalPoints = data.total_points || data.totalPoints;
    const questionsData = data.questions || (data.questions_json ? (typeof data.questions_json === 'string' ? JSON.parse(data.questions_json) : data.questions_json) : null);
    if (questionsData && Array.isArray(questionsData) && questionsData.length > 0) {
      const qSum = questionsData.reduce((s: number, q: any) => s + (q.points || 1), 0);
      if (qSum > 0) totalPoints = qSum;
    }

    await execute(`
      UPDATE assignments 
      SET title = $1, description = $2, type = $3, due_date = $4, total_points = $5,
          ai_grading_enabled = $6, ai_grading_mode = $7, ai_grading_prompt = $8,
          rubric_json = $9, require_professor_review = $10, questions_json = $11,
          updated_at = NOW()
      WHERE id = $12
    `, [
      data.title,
      data.description,
      data.type,
      data.due_date || data.dueDate,
      totalPoints,
      data.use_ai_grading || data.aiGradingEnabled ? true : false,
      data.auto_grade ? 'auto' : (data.aiGradingMode || 'assisted'),
      data.ai_rubric || data.aiGradingPrompt,
      data.rubric ? JSON.stringify(data.rubric) : null,
      data.auto_grade === false || data.requireProfessorReview ? true : false,
      data.questions ? JSON.stringify(data.questions) : null,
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
             u.student_id, u.full_name as student_name, u.email,
             grader.full_name as graded_by_name
      FROM submissions s
      JOIN users u ON s.student_id = u.id
      LEFT JOIN users grader ON s.graded_by = grader.id
      WHERE s.assignment_id = $1
      ORDER BY s.submitted_at DESC
    `, [id]);

    for (const submission of submissions) {
      const files = await query(`
        SELECT id, submission_id, file_name, file_type, file_size, r2_key, uploaded_at, file_path
        FROM submission_files WHERE submission_id = $1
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

    let cohortId: number;
    if (user.role === 'professor') {
      const cohort = await queryOne<{ id: number }>(`SELECT id FROM cohorts WHERE is_active = true LIMIT 1`);
      if (!cohort) return c.json({ success: true, data: [] });
      cohortId = cohort.id;
    } else {
      const enrollment = await queryOne<{ cohort_id: number }>(`
        SELECT cohort_id FROM enrollments 
        WHERE student_id = $1 AND status = 'active'
        LIMIT 1
      `, [user.userId]);
      if (!enrollment) return c.json({ success: true, data: [] });
      cohortId = enrollment.cohort_id;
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
    `, [user.userId, cohortId]);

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

    let cohortId: number;
    if (user.role === 'professor') {
      const cohort = await queryOne<{ id: number }>(`SELECT id FROM cohorts WHERE is_active = true LIMIT 1`);
      if (!cohort) return c.json({ success: false, error: 'No active cohort found' }, 400);
      cohortId = cohort.id;
    } else {
      const enrollment = await queryOne<{ cohort_id: number }>(`
        SELECT cohort_id FROM enrollments 
        WHERE student_id = $1 AND status = 'active'
        LIMIT 1
      `, [user.userId]);
      if (!enrollment) return c.json({ success: false, error: 'You are not enrolled in any active cohort' }, 403);
      cohortId = enrollment.cohort_id;
    }

    // Check if assignment exists AND belongs to the cohort
    const assignment = await queryOne<{ id: number }>(`
      SELECT id FROM assignments WHERE id = $1 AND cohort_id = $2
    `, [id, cohortId]);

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

    let cohortId: number;
    if (user.role === 'professor') {
      const cohort = await queryOne<{ id: number }>(`SELECT id FROM cohorts WHERE is_active = true LIMIT 1`);
      if (!cohort) return c.json({ success: true, data: [] });
      cohortId = cohort.id;
    } else {
      const enrollment = await queryOne<{ cohort_id: number }>(`
        SELECT cohort_id FROM enrollments 
        WHERE student_id = $1 AND status = 'active'
        LIMIT 1
      `, [user.userId]);
      if (!enrollment) return c.json({ success: true, data: [] });
      cohortId = enrollment.cohort_id;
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
    `, [user.userId, cohortId]);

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

    const formData = await c.req.formData();
    const assignmentId = formData.get('assignment_id');
    const submissionText = formData.get('submission_text') as string || null;
    const files = formData.getAll('files');

    if (!assignmentId) {
      return c.json({ success: false, error: 'Assignment ID is required' }, 400);
    }

    let cohortId: number;
    if (user.role === 'professor') {
      const cohort = await queryOne<{ id: number }>(`SELECT id FROM cohorts WHERE is_active = true LIMIT 1`);
      if (!cohort) return c.json({ success: false, error: 'No active cohort found' }, 400);
      cohortId = cohort.id;
    } else {
      const enrollment = await queryOne<{ cohort_id: number }>(`
        SELECT cohort_id FROM enrollments 
        WHERE student_id = $1 AND status = 'active'
        LIMIT 1
      `, [user.userId]);
      if (!enrollment) return c.json({ success: false, error: 'You are not enrolled in any active cohort' }, 403);
      cohortId = enrollment.cohort_id;
    }

    // Check if assignment exists AND belongs to the cohort
    const assignment = await queryOne<{ id: number }>(`
      SELECT id FROM assignments WHERE id = $1 AND cohort_id = $2
    `, [assignmentId, cohortId]);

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

    const submission = await queryOne(`
      SELECT s.*, a.title as assignment_title, a.total_points, a.questions_json
      FROM submissions s
      JOIN assignments a ON s.assignment_id = a.id
      WHERE s.assignment_id = $1 AND s.student_id = $2
    `, [id, user.userId]);

    if (!submission) {
      return c.json({ success: true, data: null });
    }

    const files = await query(`
      SELECT id, submission_id, file_name, file_type, file_size, r2_key, uploaded_at, file_path
      FROM submission_files WHERE submission_id = $1
    `, [submission.id]);

    submission.files = files;

    if (submission.ai_feedback) {
      try {
        submission.ai_feedback = JSON.parse(submission.ai_feedback);
      } catch (e) {
      }
    }

    if (submission.answers_json) {
      try {
        submission.answers = JSON.parse(submission.answers_json);
      } catch (e) {
        submission.answers = [];
      }
    }

    if (submission.questions_json) {
      try {
        submission.questions = JSON.parse(submission.questions_json);
      } catch (e) {
        submission.questions = [];
      }
    }

    return c.json({ success: true, data: submission });
  } catch (error) {
    console.error('Get my submission error:', error);
    return c.json({ success: false, error: 'Failed to fetch submission' }, 500);
  }
});

app.get('/:id', requireAuth, async (c) => {
  try {
    const { id } = c.req.param();
    const user = c.get('user');
    
    const assignment = await queryOne<any>(`
      SELECT a.*, l.title as lesson_title
      FROM assignments a
      LEFT JOIN lessons l ON a.lesson_id = l.id
      WHERE a.id = $1
    `, [id]);
    
    if (!assignment) {
      return c.json({ success: false, error: 'Assignment not found' }, 404);
    }
    
    if (assignment.questions_json) {
      try {
        assignment.questions = JSON.parse(assignment.questions_json);
      } catch (e) {
        assignment.questions = [];
      }
    } else {
      assignment.questions = [];
    }
    
    const existingSubmission = await queryOne<any>(`
      SELECT * FROM submissions WHERE assignment_id = $1 AND student_id = $2
    `, [id, user.userId]);
    
    if (existingSubmission?.answers_json) {
      try {
        existingSubmission.answers = JSON.parse(existingSubmission.answers_json);
      } catch (e) {
        existingSubmission.answers = [];
      }
    }
    if (existingSubmission?.ai_feedback) {
      try {
        existingSubmission.ai_feedback = JSON.parse(existingSubmission.ai_feedback);
      } catch (e) {}
    }
    
    return c.json({ 
      success: true, 
      data: { 
        assignment, 
        submission: existingSubmission 
      } 
    });
  } catch (error) {
    console.error('Get assignment error:', error);
    return c.json({ success: false, error: 'Failed to fetch assignment' }, 500);
  }
});

app.post('/:id/submit-answers', requireAuth, async (c) => {
  try {
    const { id } = c.req.param();
    const user = c.get('user');
    
    let answers: any[];
    let notes = '';
    let files: File[] = [];
    
    const contentType = c.req.header('content-type') || '';
    if (contentType.includes('multipart/form-data')) {
      const formData = await c.req.formData();
      const answersStr = formData.get('answers') as string;
      answers = JSON.parse(answersStr || '[]');
      notes = (formData.get('notes') as string) || '';
      files = formData.getAll('files') as File[];
    } else {
      const data = await c.req.json();
      answers = data.answers;
    }
    
    const assignment = await queryOne<any>(`
      SELECT * FROM assignments WHERE id = $1
    `, [id]);
    
    if (!assignment) {
      return c.json({ success: false, error: 'Assignment not found' }, 404);
    }
    
    const existingSubmission = await queryOne<any>(`
      SELECT * FROM submissions WHERE assignment_id = $1 AND student_id = $2
    `, [id, user.userId]);
    
    let submissionId: number;
    const answersJson = JSON.stringify(answers);
    
    if (existingSubmission) {
      await execute(`
        UPDATE submissions SET answers_json = $1, notes = $2, status = 'submitted', submitted_at = NOW(), updated_at = NOW()
        WHERE id = $3
      `, [answersJson, notes || null, existingSubmission.id]);
      submissionId = existingSubmission.id;
    } else {
      const result = await execute(`
        INSERT INTO submissions (assignment_id, student_id, answers_json, notes, status, submitted_at)
        VALUES ($1, $2, $3, $4, 'submitted', NOW())
      `, [id, user.userId, answersJson, notes || null]);
      submissionId = result.insertedId as number;
    }
    
    if (files.length > 0) {
      for (const file of files) {
        const buffer = Buffer.from(await file.arrayBuffer());
        await execute(`
          INSERT INTO submission_files (submission_id, file_name, file_type, file_size, file_data)
          VALUES ($1, $2, $3, $4, $5)
        `, [submissionId, file.name, file.type, buffer.length, buffer]);
      }
    }
    
    if (assignment.ai_grading_enabled) {
      try {
        const questions: Question[] = JSON.parse(assignment.questions_json || '[]');
        const gradingAnswers: Answer[] = answers;
        
        const allMC = questions.length > 0 && questions.every((q: any) => q.correctAnswer !== undefined && q.correctAnswer !== null);
        
        if (allMC) {
          let totalScore = 0;
          const maxScore = questions.reduce((sum: number, q: any) => sum + (q.points || 1), 0);
          const results = questions.map((q: any) => {
            const studentAnswer = answers.find((a: any) => a.questionId === q.id);
            const answerText = studentAnswer?.answer || '';
            const correctIdx = typeof q.correctAnswer === 'string' ? parseInt(q.correctAnswer) : q.correctAnswer;
            const correctOptionText = q.options?.[correctIdx] || '';
            const isCorrect = answerText === correctOptionText;
            const pts = q.points || 1;
            if (isCorrect) totalScore += pts;
            return {
              questionId: q.id,
              score: isCorrect ? pts : 0,
              maxScore: pts,
              feedback: isCorrect ? 'Correct!' : `Incorrect. The correct answer is: ${correctOptionText}`
            };
          });
          const percentage = Math.round((totalScore / maxScore) * 100);
          const overallFeedback = percentage === 100 ? 'Perfect score! You have mastered this topic.' : percentage >= 70 ? 'Good job! Review the questions you missed.' : 'Keep studying and try again.';
          const gradingResult = { totalScore, maxScore, percentage, results, overallFeedback };

          await execute(`
            UPDATE submissions 
            SET ai_feedback = $1, ai_grade = $2, 
                final_grade = $3, grade = $3, status = 'graded', graded_at = NOW(), updated_at = NOW()
            WHERE id = $4
          `, [
            JSON.stringify(gradingResult),
            totalScore,
            totalScore,
            submissionId
          ]);

          return c.json({
            success: true,
            data: { submissionId, autoGraded: true, gradingResult: gradingResult }
          });
        }
        
        if (assignment.ai_grading_mode !== 'auto') {
          return c.json({ success: true, data: { submissionId } });
        }
        
        const gradingResult = await gradeSubmission(questions, answers, assignment.ai_grading_prompt);
        
        await execute(`
          UPDATE submissions 
          SET ai_feedback = $1, ai_grade = $2, 
              final_grade = $3, grade = $3, status = 'graded', graded_at = NOW(), updated_at = NOW()
          WHERE id = $4
        `, [
          JSON.stringify(gradingResult),
          gradingResult.totalScore,
          assignment.require_professor_review ? null : gradingResult.totalScore,
          submissionId
        ]);
        
        return c.json({ 
          success: true, 
          data: { 
            submissionId, 
            autoGraded: true, 
            gradingResult 
          } 
        });
      } catch (gradeError) {
        console.error('AI grading error:', gradeError);
      }
    }
    
    return c.json({ success: true, data: { submissionId, autoGraded: false } });
  } catch (error) {
    console.error('Submit answers error:', error);
    return c.json({ success: false, error: 'Failed to submit answers' }, 500);
  }
});

app.post('/submissions/:submissionId/ai-grade', requireAuth, requireProfessor, async (c) => {
  try {
    const { submissionId } = c.req.param();
    
    const submission = await queryOne<any>(`
      SELECT s.*, a.questions_json, a.ai_grading_prompt, a.total_points
      FROM submissions s
      JOIN assignments a ON s.assignment_id = a.id
      WHERE s.id = $1
    `, [submissionId]);
    
    if (!submission) {
      return c.json({ success: false, error: 'Submission not found' }, 404);
    }
    
    const questions: Question[] = JSON.parse(submission.questions_json || '[]');
    const answers: Answer[] = JSON.parse(submission.answers_json || '[]');
    
    const gradingResult = await gradeSubmission(questions, answers, submission.ai_grading_prompt);
    
    await execute(`
      UPDATE submissions 
      SET ai_feedback = $1, ai_grade = $2, final_grade = $3, grade = $3,
          status = 'graded', graded_at = NOW(), updated_at = NOW()
      WHERE id = $4
    `, [JSON.stringify(gradingResult), gradingResult.totalScore, gradingResult.totalScore, submissionId]);
    
    return c.json({ success: true, data: gradingResult });
  } catch (error) {
    console.error('AI grade error:', error);
    return c.json({ success: false, error: 'Failed to grade with AI' }, 500);
  }
});

const regradeProgress: Record<string, { total: number; graded: number; failed: number; done: boolean; error?: string }> = {};

app.post('/:id/regrade-all', requireAuth, requireProfessor, async (c) => {
  try {
    const { id } = c.req.param();
    
    const assignment = await queryOne<any>(`
      SELECT * FROM assignments WHERE id = $1
    `, [id]);
    
    if (!assignment) {
      return c.json({ success: false, error: 'Assignment not found' }, 404);
    }
    
    const questions: Question[] = JSON.parse(assignment.questions_json || '[]');
    if (questions.length === 0) {
      return c.json({ success: false, error: 'No questions defined for this assignment' }, 400);
    }
    
    const submissions = await query(`
      SELECT id, answers_json FROM submissions WHERE assignment_id = $1
    `, [id]);

    const allMC = questions.every((q: any) => q.correctAnswer !== undefined && q.correctAnswer !== null);

    regradeProgress[id] = { total: submissions.length, graded: 0, failed: 0, done: false };

    const doRegrade = async () => {
      for (const sub of submissions) {
        try {
          const answers: Answer[] = JSON.parse(sub.answers_json || '[]');
          
          if (allMC) {
            let totalScore = 0;
            const maxScore = questions.reduce((sum: number, q: any) => sum + (q.points || 1), 0);
            const qResults = questions.map((q: any) => {
              const studentAnswer = answers.find((a: any) => a.questionId === q.id);
              const answerText = studentAnswer?.answer || '';
              const correctIdx = typeof q.correctAnswer === 'string' ? parseInt(q.correctAnswer as string) : q.correctAnswer;
              const correctOptionText = q.options?.[correctIdx] || '';
              const isCorrect = answerText === correctOptionText;
              const pts = q.points || 1;
              if (isCorrect) totalScore += pts;
              return {
                questionId: q.id,
                score: isCorrect ? pts : 0,
                maxScore: pts,
                feedback: isCorrect ? 'Correct!' : `Incorrect. The correct answer is: ${correctOptionText}`
              };
            });
            const percentage = Math.round((totalScore / maxScore) * 100);
            const overallFeedback = percentage === 100 ? 'Perfect score!' : percentage >= 70 ? 'Good job! Review the questions you missed.' : 'Keep studying and try again.';
            const gradingResult = { totalScore, maxScore, percentage, results: qResults, overallFeedback };
            
            await execute(`
              UPDATE submissions 
              SET ai_feedback = $1, ai_grade = $2, final_grade = $3, grade = $3, 
                  status = 'graded', graded_at = NOW(), updated_at = NOW()
              WHERE id = $4
            `, [JSON.stringify(gradingResult), totalScore, totalScore, sub.id]);
          } else {
            const gradingResult = await gradeSubmission(questions, answers, assignment.ai_grading_prompt);
            
            await execute(`
              UPDATE submissions 
              SET ai_feedback = $1, ai_grade = $2, final_grade = $3, grade = $3, 
                  status = 'graded', graded_at = NOW(), updated_at = NOW()
              WHERE id = $4
            `, [JSON.stringify(gradingResult), gradingResult.totalScore, gradingResult.totalScore, sub.id]);
          }
          regradeProgress[id].graded++;
        } catch (e) {
          console.error(`Failed to regrade submission ${sub.id}:`, e);
          regradeProgress[id].failed++;
        }
      }
      regradeProgress[id].done = true;
      setTimeout(() => { delete regradeProgress[id]; }, 300000);
    };

    doRegrade().catch(e => {
      console.error('Regrade background error:', e);
      regradeProgress[id].done = true;
      regradeProgress[id].error = e.message;
    });

    return c.json({ success: true, data: { started: true, total: submissions.length } });
  } catch (error) {
    console.error('Regrade all error:', error);
    return c.json({ success: false, error: 'Failed to regrade submissions' }, 500);
  }
});

app.get('/:id/regrade-progress', requireAuth, requireProfessor, async (c) => {
  const { id } = c.req.param();
  const progress = regradeProgress[id];
  if (!progress) {
    return c.json({ success: true, data: { active: false } });
  }
  return c.json({ success: true, data: { active: true, ...progress } });
});

app.post('/submissions/:submissionId/finalize-grade', requireAuth, requireProfessor, async (c) => {
  try {
    const { submissionId } = c.req.param();
    const user = c.get('user');
    const data = await c.req.json();
    
    await execute(`
      UPDATE submissions 
      SET final_grade = $1, grade = $1, feedback = $2, status = 'graded', 
          graded_by = $3, graded_at = NOW(), updated_at = NOW()
      WHERE id = $4
    `, [data.score, data.feedback, user.userId, submissionId]);
    
    return c.json({ success: true });
  } catch (error) {
    console.error('Finalize grade error:', error);
    return c.json({ success: false, error: 'Failed to finalize grade' }, 500);
  }
});

app.get('/submission-files/:fileId/download', requireAuth, async (c) => {
  try {
    const fileId = parseInt(c.req.param('fileId'));
    const user = c.get('user');

    const file = await queryOne<any>(`
      SELECT sf.*, s.student_id, s.assignment_id
      FROM submission_files sf
      JOIN submissions s ON sf.submission_id = s.id
      WHERE sf.id = $1
    `, [fileId]);

    if (!file) {
      return c.json({ success: false, error: 'File not found' }, 404);
    }

    if (user.role !== 'professor' && user.userId !== file.student_id) {
      return c.json({ success: false, error: 'Not authorized' }, 403);
    }

    if (file.file_data) {
      const contentType = file.file_type || 'application/octet-stream';
      return new Response(file.file_data, {
        headers: {
          'Content-Type': contentType,
          'Content-Disposition': `inline; filename*=UTF-8''${encodeURIComponent(file.file_name)}`,
        },
      });
    }

    return c.json({ success: false, error: 'File data not available' }, 404);
  } catch (error) {
    console.error('Download submission file error:', error);
    return c.json({ success: false, error: 'Failed to download file' }, 500);
  }
});

export default app;

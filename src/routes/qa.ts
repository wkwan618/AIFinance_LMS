import { Hono } from 'hono';
import type { ApiResponse, Question, QuestionReply, Announcement, AnnouncementRead } from '../types';
import { requireAuth, requireProfessor } from '../middleware/auth';
import type { AuthContext } from '../middleware/auth';
import { query, queryOne, execute } from '../utils/pg';
import { getUncachableSendGridClient } from '../utils/sendgrid';

const qa = new Hono();

qa.use('/*', requireAuth);

async function createNotification(userId: number, type: string, message: string, referenceId?: number, referenceType?: string) {
  try {
    await execute(`
      INSERT INTO notifications (user_id, type, message, reference_id, reference_type)
      VALUES ($1, $2, $3, $4, $5)
    `, [userId, type, message, referenceId || null, referenceType || null]);
  } catch (err) {
    console.error('Failed to create notification:', err);
  }
}

qa.get('/questions', async (c: AuthContext) => {
  try {
    const user = c.get('user');
    
    const enrollment = await queryOne(
      `SELECT cohort_id FROM enrollments WHERE student_id = $1 AND status = 'active' LIMIT 1`,
      [user.userId]
    );
    
    const cohortId = enrollment?.cohort_id || null;
    
    const questions = await query(`
      SELECT 
        q.*,
        u.full_name as student_name,
        l.title as lesson_title,
        (SELECT COUNT(*) FROM question_replies WHERE question_id = q.id)::int as reply_count
      FROM questions q
      LEFT JOIN users u ON q.student_id = u.id
      LEFT JOIN lessons l ON q.lesson_id = l.id
      WHERE q.student_id = $1
         OR (q.is_public = true AND q.cohort_id = $2)
      ORDER BY q.created_at DESC
    `, [user.userId, cohortId]);
    
    for (const question of questions) {
      const replies = await query(`
        SELECT qr.*, u.full_name as author_name, u.role as author_role
        FROM question_replies qr
        LEFT JOIN users u ON qr.user_id = u.id
        WHERE qr.question_id = $1
        ORDER BY qr.created_at ASC
      `, [question.id]);
      question.replies = replies;
    }
    
    return c.json<ApiResponse>({
      success: true,
      data: { questions: questions || [] }
    });
  } catch (error) {
    console.error('Get questions error:', error);
    return c.json<ApiResponse>({ success: false, error: 'Failed to fetch questions' }, 500);
  }
});

qa.post('/questions', async (c: AuthContext) => {
  try {
    const user = c.get('user');
    const { title, content, lesson_id, is_public } = await c.req.json();
    
    if (!title || !content) {
      return c.json<ApiResponse>({ success: false, error: 'Title and content are required' }, 400);
    }
    
    const enrollment = await queryOne(
      `SELECT cohort_id FROM enrollments WHERE student_id = $1 AND status = 'active' LIMIT 1`,
      [user.userId]
    );
    
    if (!enrollment) {
      return c.json<ApiResponse>({ success: false, error: 'Student is not enrolled in any cohort' }, 400);
    }
    
    const result = await execute(`
      INSERT INTO questions (student_id, cohort_id, lesson_id, title, content, status, is_public)
      VALUES ($1, $2, $3, $4, $5, 'open', $6)
    `, [user.userId, enrollment.cohort_id, lesson_id || null, title, content, is_public ? true : false]);

    const studentInfo = await queryOne<{ full_name: string; email: string }>(
      'SELECT full_name, email FROM users WHERE id = $1', [user.userId]
    );

    const professors = await query<{ id: number }>(
      `SELECT id FROM users WHERE role IN ('professor', 'admin') AND is_active = true`
    );
    for (const prof of professors) {
      await createNotification(
        prof.id,
        'new_question',
        `New question from ${studentInfo?.full_name || 'Student'}: "${title}"`,
        result.insertedId,
        'question'
      );
    }

    const notifyEmail = process.env.PROFESSOR_NOTIFICATION_EMAIL;
    if (notifyEmail) {
      try {
        const { client, fromEmail } = await getUncachableSendGridClient();
        await client.send({
          to: notifyEmail,
          from: { email: fromEmail, name: 'Finance Course LMS' },
          subject: `[Q&A] New Question: ${title}`,
          text: `New question from ${studentInfo?.full_name || 'Student'}:\n\n${title}\n\n${content}`,
          html: `<div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <div style="background: linear-gradient(135deg, #667eea, #764ba2); padding: 15px 20px; border-radius: 8px 8px 0 0;">
              <h1 style="color: white; margin: 0; font-size: 18px;">Finance Course LMS</h1>
              <p style="color: rgba(255,255,255,0.8); margin: 4px 0 0 0; font-size: 13px;">New Student Question</p>
            </div>
            <div style="padding: 20px; border: 1px solid #e5e7eb; border-top: none; border-radius: 0 0 8px 8px;">
              <p style="color: #6b7280; margin: 0 0 8px 0;">From: <strong>${studentInfo?.full_name || 'Student'}</strong> (${studentInfo?.email || ''})</p>
              <h2 style="margin: 0 0 12px 0; color: #1f2937;">${title}</h2>
              <div style="background: #f9fafb; padding: 12px 16px; border-radius: 6px; border-left: 3px solid #6366f1;">
                ${content.replace(/\n/g, '<br>')}
              </div>
              <p style="margin-top: 16px; font-size: 13px; color: #9ca3af;">Reply via the <a href="#" style="color: #6366f1;">Admin Panel Q&A tab</a></p>
            </div>
          </div>`,
        });
      } catch (emailErr) {
        console.error('Q&A notification email failed:', emailErr);
      }
    }
    
    return c.json<ApiResponse>({
      success: true,
      data: { id: result.insertedId },
      message: 'Question created successfully'
    });
  } catch (error) {
    console.error('Create question error:', error);
    return c.json<ApiResponse>({ success: false, error: 'Failed to create question' }, 500);
  }
});

qa.post('/questions/:id/replies', async (c: AuthContext) => {
  try {
    const user = c.get('user');
    const questionId = parseInt(c.req.param('id'));
    const { content } = await c.req.json();
    
    if (!content) {
      return c.json<ApiResponse>({ success: false, error: 'Content is required' }, 400);
    }
    
    const question = await queryOne<{ id: number; student_id: number; title: string; status: string }>(
      'SELECT * FROM questions WHERE id = $1', [questionId]
    );
    if (!question) {
      return c.json<ApiResponse>({ success: false, error: 'Question not found' }, 404);
    }
    
    if (user.role === 'student' && question.student_id !== user.userId) {
      return c.json<ApiResponse>({ success: false, error: 'You can only reply to your own questions' }, 403);
    }
    
    const result = await execute(`
      INSERT INTO question_replies (question_id, user_id, content)
      VALUES ($1, $2, $3)
    `, [questionId, user.userId, content]);
    
    await execute(`UPDATE questions SET updated_at = NOW() WHERE id = $1`, [questionId]);

    if (user.role === 'student' && question.student_id === user.userId) {
      const professors = await query<{ id: number }>(
        `SELECT id FROM users WHERE role IN ('professor', 'admin') AND is_active = true`
      );
      const studentInfo = await queryOne<{ full_name: string }>(
        'SELECT full_name FROM users WHERE id = $1', [user.userId]
      );
      for (const prof of professors) {
        await createNotification(
          prof.id,
          'question_followup',
          `${studentInfo?.full_name || 'Student'} added a follow-up to: "${question.title}"`,
          questionId,
          'question'
        );
      }
    }
    
    return c.json<ApiResponse>({
      success: true,
      data: { id: result.insertedId },
      message: 'Reply added successfully'
    });
  } catch (error) {
    console.error('Add reply error:', error);
    return c.json<ApiResponse>({ success: false, error: 'Failed to add reply' }, 500);
  }
});

qa.get('/announcements', async (c: AuthContext) => {
  try {
    const user = c.get('user');
    
    const enrollment = await queryOne(
      `SELECT cohort_id FROM enrollments WHERE student_id = $1 AND status = 'active' LIMIT 1`,
      [user.userId]
    );
    
    const cohortId = enrollment?.cohort_id || null;
    
    const announcements = await query(`
      SELECT 
        a.*,
        u.full_name as author_name,
        CASE WHEN ar.id IS NOT NULL THEN true ELSE false END as is_read
      FROM announcements a
      LEFT JOIN users u ON a.author_id = u.id
      LEFT JOIN announcement_reads ar ON a.id = ar.announcement_id AND ar.user_id = $1
      WHERE a.is_global = true OR a.cohort_id = $2
      ORDER BY a.created_at DESC
    `, [user.userId, cohortId]);
    
    return c.json<ApiResponse>({
      success: true,
      data: { announcements: announcements || [] }
    });
  } catch (error) {
    console.error('Get announcements error:', error);
    return c.json<ApiResponse>({ success: false, error: 'Failed to fetch announcements' }, 500);
  }
});

qa.post('/announcements/:id/read', async (c: AuthContext) => {
  try {
    const user = c.get('user');
    const announcementId = parseInt(c.req.param('id'));
    
    const announcement = await queryOne('SELECT * FROM announcements WHERE id = $1', [announcementId]);
    if (!announcement) {
      return c.json<ApiResponse>({ success: false, error: 'Announcement not found' }, 404);
    }
    
    const existing = await queryOne(
      'SELECT id FROM announcement_reads WHERE announcement_id = $1 AND user_id = $2',
      [announcementId, user.userId]
    );
    
    if (!existing) {
      await execute(`
        INSERT INTO announcement_reads (announcement_id, user_id, read_at)
        VALUES ($1, $2, NOW())
      `, [announcementId, user.userId]);
    }
    
    return c.json<ApiResponse>({
      success: true,
      message: 'Announcement marked as read'
    });
  } catch (error) {
    console.error('Mark announcement read error:', error);
    return c.json<ApiResponse>({ success: false, error: 'Failed to mark announcement as read' }, 500);
  }
});

qa.get('/unread-count', async (c: AuthContext) => {
  try {
    const user = c.get('user');
    
    const enrollment = await queryOne(
      `SELECT cohort_id FROM enrollments WHERE student_id = $1 AND status = 'active' LIMIT 1`,
      [user.userId]
    );
    
    const cohortId = enrollment?.cohort_id || null;
    
    const unreadAnnouncementsResult = await queryOne(`
      SELECT COUNT(*)::int as count
      FROM announcements a
      WHERE (a.is_global = true OR a.cohort_id = $1)
        AND NOT EXISTS (
          SELECT 1 FROM announcement_reads ar 
          WHERE ar.announcement_id = a.id AND ar.user_id = $2
        )
    `, [cohortId, user.userId]);
    
    const unansweredQuestionsResult = await queryOne(`
      SELECT COUNT(*)::int as count
      FROM questions q
      WHERE q.student_id = $1 
        AND q.status = 'open'
        AND NOT EXISTS (
          SELECT 1 FROM question_replies qr WHERE qr.question_id = q.id
        )
    `, [user.userId]);
    
    return c.json<ApiResponse>({
      success: true,
      data: {
        unreadAnnouncements: unreadAnnouncementsResult?.count || 0,
        unansweredQuestions: unansweredQuestionsResult?.count || 0
      }
    });
  } catch (error) {
    console.error('Get unread count error:', error);
    return c.json<ApiResponse>({ success: false, error: 'Failed to fetch unread count' }, 500);
  }
});

qa.get('/notifications', async (c: AuthContext) => {
  try {
    const user = c.get('user');
    
    const notifications = await query(`
      SELECT * FROM notifications
      WHERE user_id = $1
      ORDER BY created_at DESC
      LIMIT 50
    `, [user.userId]);
    
    const unreadResult = await queryOne(`
      SELECT COUNT(*)::int as count
      FROM notifications
      WHERE user_id = $1 AND is_read = false
    `, [user.userId]);
    
    return c.json<ApiResponse>({
      success: true,
      data: {
        notifications: notifications || [],
        unreadCount: unreadResult?.count || 0
      }
    });
  } catch (error) {
    console.error('Get notifications error:', error);
    return c.json<ApiResponse>({ success: false, error: 'Failed to fetch notifications' }, 500);
  }
});

qa.get('/notifications/unread-count', async (c: AuthContext) => {
  try {
    const user = c.get('user');
    
    const result = await queryOne(`
      SELECT COUNT(*)::int as count
      FROM notifications
      WHERE user_id = $1 AND is_read = false
    `, [user.userId]);
    
    return c.json<ApiResponse>({
      success: true,
      data: { unreadCount: result?.count || 0 }
    });
  } catch (error) {
    console.error('Get notification unread count error:', error);
    return c.json<ApiResponse>({ success: false, error: 'Failed to fetch unread count' }, 500);
  }
});

qa.post('/notifications/:id/read', async (c: AuthContext) => {
  try {
    const user = c.get('user');
    const notificationId = parseInt(c.req.param('id'));
    
    await execute(`
      UPDATE notifications SET is_read = true
      WHERE id = $1 AND user_id = $2
    `, [notificationId, user.userId]);
    
    return c.json<ApiResponse>({
      success: true,
      message: 'Notification marked as read'
    });
  } catch (error) {
    console.error('Mark notification read error:', error);
    return c.json<ApiResponse>({ success: false, error: 'Failed to mark notification as read' }, 500);
  }
});

qa.post('/notifications/read-all', async (c: AuthContext) => {
  try {
    const user = c.get('user');
    
    await execute(`
      UPDATE notifications SET is_read = true
      WHERE user_id = $1 AND is_read = false
    `, [user.userId]);
    
    return c.json<ApiResponse>({
      success: true,
      message: 'All notifications marked as read'
    });
  } catch (error) {
    console.error('Mark all notifications read error:', error);
    return c.json<ApiResponse>({ success: false, error: 'Failed to mark notifications as read' }, 500);
  }
});

qa.use('/admin/*', requireProfessor);

qa.get('/admin/questions', async (c: AuthContext) => {
  try {
    const cohortId = c.req.query('cohort_id');
    const status = c.req.query('status');
    const visibility = c.req.query('visibility');
    
    let sql = `
      SELECT 
        q.*,
        u.full_name as student_name,
        l.title as lesson_title,
        c.name as cohort_name,
        (SELECT COUNT(*) FROM question_replies WHERE question_id = q.id)::int as reply_count
      FROM questions q
      LEFT JOIN users u ON q.student_id = u.id
      LEFT JOIN lessons l ON q.lesson_id = l.id
      LEFT JOIN cohorts c ON q.cohort_id = c.id
      WHERE 1=1
    `;
    const params: any[] = [];
    let paramIndex = 1;
    
    if (cohortId) {
      sql += ` AND q.cohort_id = $${paramIndex}`;
      params.push(parseInt(cohortId));
      paramIndex++;
    }
    
    if (status) {
      sql += ` AND q.status = $${paramIndex}`;
      params.push(status);
      paramIndex++;
    }
    
    if (visibility === 'public') {
      sql += ` AND q.is_public = true`;
    } else if (visibility === 'private') {
      sql += ` AND q.is_public = false`;
    }
    
    sql += ' ORDER BY q.created_at DESC';
    
    const questions = await query(sql, params);
    
    for (const question of questions) {
      const replies = await query(`
        SELECT qr.*, u.full_name as author_name, u.role as author_role
        FROM question_replies qr
        LEFT JOIN users u ON qr.user_id = u.id
        WHERE qr.question_id = $1
        ORDER BY qr.created_at ASC
      `, [question.id]);
      question.replies = replies;
    }
    
    return c.json<ApiResponse>({
      success: true,
      data: { questions: questions || [] }
    });
  } catch (error) {
    console.error('Get admin questions error:', error);
    return c.json<ApiResponse>({ success: false, error: 'Failed to fetch questions' }, 500);
  }
});

qa.post('/admin/questions/:id/replies', async (c: AuthContext) => {
  try {
    const user = c.get('user');
    const questionId = parseInt(c.req.param('id'));
    const { content } = await c.req.json();
    
    if (!content) {
      return c.json<ApiResponse>({ success: false, error: 'Content is required' }, 400);
    }
    
    const question = await queryOne<{ id: number; student_id: number; title: string; status: string }>(
      'SELECT * FROM questions WHERE id = $1', [questionId]
    );
    if (!question) {
      return c.json<ApiResponse>({ success: false, error: 'Question not found' }, 404);
    }
    
    const result = await execute(`
      INSERT INTO question_replies (question_id, user_id, content)
      VALUES ($1, $2, $3)
    `, [questionId, user.userId, content]);
    
    await execute(`UPDATE questions SET updated_at = NOW() WHERE id = $1`, [questionId]);

    const profInfo = await queryOne<{ full_name: string }>(
      'SELECT full_name FROM users WHERE id = $1', [user.userId]
    );
    await createNotification(
      question.student_id,
      'professor_reply',
      `${profInfo?.full_name || 'Professor'} replied to your question: "${question.title}"`,
      questionId,
      'question'
    );
    
    return c.json<ApiResponse>({
      success: true,
      data: { id: result.insertedId },
      message: 'Reply added successfully'
    });
  } catch (error) {
    console.error('Add admin reply error:', error);
    return c.json<ApiResponse>({ success: false, error: 'Failed to add reply' }, 500);
  }
});

qa.put('/admin/questions/:id/resolve', async (c: AuthContext) => {
  try {
    const questionId = parseInt(c.req.param('id'));
    
    const question = await queryOne<{ id: number }>('SELECT id FROM questions WHERE id = $1', [questionId]);
    if (!question) {
      return c.json<ApiResponse>({ success: false, error: 'Question not found' }, 404);
    }
    
    await execute(`
      UPDATE questions SET status = 'resolved', updated_at = NOW() WHERE id = $1
    `, [questionId]);
    
    return c.json<ApiResponse>({
      success: true,
      message: 'Question marked as resolved'
    });
  } catch (error) {
    console.error('Resolve question error:', error);
    return c.json<ApiResponse>({ success: false, error: 'Failed to resolve question' }, 500);
  }
});

qa.get('/admin/announcements', async (c: AuthContext) => {
  try {
    const announcements = await query(`
      SELECT 
        a.*,
        u.full_name as author_name,
        c.name as cohort_name,
        (SELECT COUNT(*) FROM announcement_reads WHERE announcement_id = a.id)::int as read_count
      FROM announcements a
      LEFT JOIN users u ON a.author_id = u.id
      LEFT JOIN cohorts c ON a.cohort_id = c.id
      ORDER BY a.created_at DESC
    `);
    
    return c.json<ApiResponse>({
      success: true,
      data: { announcements: announcements || [] }
    });
  } catch (error) {
    console.error('Get admin announcements error:', error);
    return c.json<ApiResponse>({ success: false, error: 'Failed to fetch announcements' }, 500);
  }
});

qa.post('/admin/announcements', async (c: AuthContext) => {
  try {
    const user = c.get('user');
    const { title, content, cohort_id, is_global } = await c.req.json();
    
    if (!title || !content) {
      return c.json<ApiResponse>({ success: false, error: 'Title and content are required' }, 400);
    }
    
    const result = await execute(`
      INSERT INTO announcements (author_id, cohort_id, title, content, is_global)
      VALUES ($1, $2, $3, $4, $5)
    `, [user.userId, cohort_id || null, title, content, is_global ? true : false]);
    
    return c.json<ApiResponse>({
      success: true,
      data: { id: result.insertedId },
      message: 'Announcement created successfully'
    });
  } catch (error) {
    console.error('Create announcement error:', error);
    return c.json<ApiResponse>({ success: false, error: 'Failed to create announcement' }, 500);
  }
});

qa.put('/admin/announcements/:id', async (c: AuthContext) => {
  try {
    const announcementId = parseInt(c.req.param('id'));
    const { title, content, cohort_id, is_global } = await c.req.json();
    
    const announcement = await queryOne('SELECT * FROM announcements WHERE id = $1', [announcementId]);
    if (!announcement) {
      return c.json<ApiResponse>({ success: false, error: 'Announcement not found' }, 404);
    }
    
    await execute(`
      UPDATE announcements 
      SET title = $1, content = $2, cohort_id = $3, is_global = $4, updated_at = NOW()
      WHERE id = $5
    `, [title, content, cohort_id || null, is_global ? true : false, announcementId]);
    
    return c.json<ApiResponse>({
      success: true,
      message: 'Announcement updated successfully'
    });
  } catch (error) {
    console.error('Update announcement error:', error);
    return c.json<ApiResponse>({ success: false, error: 'Failed to update announcement' }, 500);
  }
});

qa.delete('/admin/announcements/:id', async (c: AuthContext) => {
  try {
    const announcementId = parseInt(c.req.param('id'));
    
    const announcement = await queryOne('SELECT * FROM announcements WHERE id = $1', [announcementId]);
    if (!announcement) {
      return c.json<ApiResponse>({ success: false, error: 'Announcement not found' }, 404);
    }
    
    await execute('DELETE FROM announcements WHERE id = $1', [announcementId]);
    
    return c.json<ApiResponse>({
      success: true,
      message: 'Announcement deleted successfully'
    });
  } catch (error) {
    console.error('Delete announcement error:', error);
    return c.json<ApiResponse>({ success: false, error: 'Failed to delete announcement' }, 500);
  }
});

export default qa;

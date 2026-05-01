import { Hono } from 'hono';
import type { ApiResponse } from '../types';
import { requireAuth, requireProfessor } from '../middleware/auth';
import type { AuthContext } from '../middleware/auth';
import { query, queryOne, execute } from '../utils/pg';
import { getUncachableSendGridClient } from '../utils/sendgrid';

const email = new Hono();

email.use('/*', requireAuth);
email.use('/*', requireProfessor);

email.post('/send', async (c: AuthContext) => {
  try {
    const { subject, html_body, text_body, recipient_type, cohort_id, student_ids, cc_emails, extra_recipients } = await c.req.json();

    if (!subject || (!html_body && !text_body)) {
      return c.json<ApiResponse>({ success: false, error: 'Subject and body are required' }, 400);
    }

    let recipients: { id: number; email: string; full_name: string }[] = [];

    if (recipient_type === 'all') {
      recipients = await query<{ id: number; email: string; full_name: string }>(
        `SELECT u.id, u.email, u.full_name FROM users u WHERE u.role = 'student' AND u.is_active = true ORDER BY u.full_name`
      );
    } else if (recipient_type === 'cohort' && cohort_id) {
      recipients = await query<{ id: number; email: string; full_name: string }>(
        `SELECT u.id, u.email, u.full_name FROM users u
         JOIN enrollments e ON u.id = e.student_id AND e.status = 'active'
         WHERE e.cohort_id = $1 AND u.role = 'student' AND u.is_active = true
         ORDER BY u.full_name`,
        [cohort_id]
      );
    } else if (recipient_type === 'selected' && student_ids?.length > 0) {
      const placeholders = student_ids.map((_: number, i: number) => `$${i + 1}`).join(',');
      recipients = await query<{ id: number; email: string; full_name: string }>(
        `SELECT id, email, full_name FROM users WHERE id IN (${placeholders}) AND role = 'student' AND is_active = true`,
        student_ids
      );
    } else {
      return c.json<ApiResponse>({ success: false, error: 'Invalid recipient selection' }, 400);
    }

    if (recipients.length === 0) {
      return c.json<ApiResponse>({ success: false, error: 'No recipients found' }, 400);
    }

    if (Array.isArray(extra_recipients) && extra_recipients.length > 0) {
      for (const extraEmail of extra_recipients) {
        if (extraEmail && extraEmail.includes('@') && !extraEmail.includes('@placeholder.')) {
          recipients.push({ id: 0, email: extraEmail.trim(), full_name: extraEmail.trim() });
        }
      }
    }

    const validRecipients = recipients.filter(r => r.email && !r.email.includes('@placeholder.'));

    if (validRecipients.length === 0) {
      return c.json<ApiResponse>({ success: false, error: 'No valid email addresses found (all are placeholders)' }, 400);
    }

    const { client, fromEmail } = await getUncachableSendGridClient();

    const professorName = c.get('user')?.full_name || 'Professor';

    let bccList: string[] = [];
    if (Array.isArray(cc_emails) && cc_emails.length > 0) {
      bccList = cc_emails.filter((e: string) => e && e !== fromEmail);
    } else {
      const staffBcc = await query<{ email: string }>(
        `SELECT email FROM users WHERE role = 'professor' AND is_active = true AND email NOT LIKE '%@placeholder.%'`
      );
      bccList = staffBcc.map(s => s.email).filter(e => e !== fromEmail);
    }

    let sent = 0;
    let failed = 0;
    const errors: string[] = [];

    const batchSize = 20;
    for (let i = 0; i < validRecipients.length; i += batchSize) {
      const batch = validRecipients.slice(i, i + batchSize);

      for (const r of batch) {
        const nameParts = (r.full_name || '').split(' ');
        const isAllCapsFirst = nameParts[0] && nameParts[0] === nameParts[0].toUpperCase() && nameParts.length > 1;
        const givenName = isAllCapsFirst ? nameParts.slice(1).join(' ') : nameParts[0] || '';
        const surname = isAllCapsFirst ? nameParts[0] : (nameParts.length > 1 ? nameParts[nameParts.length - 1] : '');
        const fullName = r.full_name || '';
        const personalizedHtml = (html_body || `<p>${text_body}</p>`)
          .replace(/\{\{first_name\}\}/g, givenName)
          .replace(/\{\{surname\}\}/g, surname)
          .replace(/\{\{full_name\}\}/g, fullName)
          .replace(/\{\{email\}\}/g, r.email);
        const personalizedText = (text_body || '')
          .replace(/\{\{first_name\}\}/g, givenName)
          .replace(/\{\{surname\}\}/g, surname)
          .replace(/\{\{full_name\}\}/g, fullName)
          .replace(/\{\{email\}\}/g, r.email);

        try {
          await client.send({
            to: r.email,
            from: { email: fromEmail, name: professorName },
            subject: subject,
            text: personalizedText,
            html: personalizedHtml,
          });
          sent++;
        } catch (individualErr: any) {
          failed++;
          errors.push(`${r.email}: ${individualErr?.message || 'Failed'}`);
        }
      }
    }

    if (bccList.length > 0 && sent > 0) {
      try {
        await client.send({
          to: bccList.map(e => ({ email: e })),
          from: { email: fromEmail, name: professorName },
          subject: subject,
          text: text_body || '',
          html: html_body || `<p>${text_body}</p>`,
        });
      } catch (bccErr: any) {
        console.error('Staff copy email error:', bccErr?.message);
      }
    }

    await execute(
      `INSERT INTO email_log (sender_id, subject, body_html, recipient_count, sent_count, failed_count, recipient_type, cohort_id)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
      [c.get('user')?.id, subject, html_body || text_body, validRecipients.length, sent, failed, recipient_type, cohort_id || null]
    );

    const skippedPlaceholders = recipients.length - validRecipients.length;

    return c.json<ApiResponse>({
      success: true,
      data: {
        sent,
        failed,
        total: validRecipients.length,
        skipped_placeholder: skippedPlaceholders,
        errors: errors.length > 0 ? errors : undefined
      }
    });
  } catch (error: any) {
    console.error('Email send error:', error);
    return c.json<ApiResponse>({ success: false, error: error.message || 'Failed to send emails' }, 500);
  }
});

email.post('/missing-assignments', async (c: AuthContext) => {
  try {
    const body = await c.req.json<{
      cohort_id: number;
      only_past_due?: boolean;
      dry_run?: boolean;
      subject?: string;
      intro_html?: string;
      footer_html?: string;
      exclude_student_ids?: number[];
    }>();
    const { cohort_id, only_past_due, dry_run, subject, exclude_student_ids } = body;
    const sanitizeHtmlBlock = (s: string | undefined): string | undefined => {
      if (!s) return undefined;
      return s
        .replace(/<\s*script\b[\s\S]*?<\s*\/\s*script\s*>/gi, '')
        .replace(/<\s*script\b[^>]*>/gi, '')
        .replace(/\son[a-z]+\s*=\s*"[^"]*"/gi, '')
        .replace(/\son[a-z]+\s*=\s*'[^']*'/gi, '')
        .replace(/\son[a-z]+\s*=\s*[^\s>]+/gi, '')
        .replace(/javascript\s*:/gi, '')
        .replace(/<\s*iframe\b[\s\S]*?<\s*\/\s*iframe\s*>/gi, '')
        .replace(/<\s*iframe\b[^>]*>/gi, '');
    };
    const intro_html = sanitizeHtmlBlock(body.intro_html);
    const footer_html = sanitizeHtmlBlock(body.footer_html);

    if (!cohort_id || Number.isNaN(Number(cohort_id))) {
      return c.json<ApiResponse>({ success: false, error: 'cohort_id is required' }, 400);
    }

    const students = await query<{ id: number; email: string; full_name: string }>(
      `SELECT u.id, u.email, u.full_name FROM users u
       JOIN enrollments e ON u.id = e.student_id AND e.status = 'active'
       WHERE e.cohort_id = $1 AND u.role = 'student' AND u.is_active = true
       ORDER BY u.full_name`,
      [cohort_id]
    );

    const assignmentParams: any[] = [cohort_id];
    let assignmentWhere = 'cohort_id = $1';
    if (only_past_due) {
      assignmentWhere += ` AND due_date IS NOT NULL AND due_date < NOW()`;
    }
    const assignments = await query<{ id: number; title: string; total_points: number; due_date: string | null; type: string }>(
      `SELECT id, title, total_points, due_date, type
       FROM assignments WHERE ${assignmentWhere}
       ORDER BY due_date ASC NULLS LAST, id ASC`,
      assignmentParams
    );

    if (assignments.length === 0) {
      return c.json<ApiResponse>({ success: false, error: 'No assignments found for this cohort' }, 400);
    }

    const submissions = await query<{ assignment_id: number; student_id: number }>(
      `SELECT DISTINCT s.assignment_id, s.student_id
       FROM submissions s
       INNER JOIN assignments a ON s.assignment_id = a.id
       WHERE a.cohort_id = $1`,
      [cohort_id]
    );

    const submittedSet = new Set<string>();
    submissions.forEach(s => submittedSet.add(`${s.student_id}_${s.assignment_id}`));

    const excludeSet = new Set<number>((exclude_student_ids || []).map(Number));

    const previews: { student_id: number; full_name: string; email: string; missing: { id: number; title: string; total_points: number; due_date: string | null; past_due: boolean }[] }[] = [];

    const now = Date.now();
    for (const student of students) {
      if (excludeSet.has(student.id)) continue;
      if (!student.email || student.email.includes('@placeholder.')) continue;
      const missing = assignments
        .filter(a => !submittedSet.has(`${student.id}_${a.id}`))
        .map(a => ({
          id: a.id,
          title: a.title,
          total_points: a.total_points,
          due_date: a.due_date,
          past_due: !!(a.due_date && new Date(a.due_date).getTime() < now),
        }));
      if (missing.length > 0) {
        previews.push({
          student_id: student.id,
          full_name: student.full_name,
          email: student.email,
          missing,
        });
      }
    }

    if (previews.length === 0) {
      return c.json<ApiResponse>({ success: false, error: 'No students have missing assignments' }, 400);
    }

    const buildEmailHtml = (studentName: string, missing: typeof previews[0]['missing']) => {
      const nameParts = (studentName || '').split(' ');
      const isAllCapsFirst = nameParts[0] && nameParts[0] === nameParts[0].toUpperCase() && nameParts.length > 1;
      const givenName = isAllCapsFirst ? nameParts.slice(1).join(' ') : nameParts[0] || '';

      const rows = missing.map(m => {
        const dueText = m.due_date
          ? new Date(m.due_date).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' })
          : 'No due date';
        const dueColor = m.past_due ? '#dc2626' : '#6b7280';
        const dueLabel = m.past_due ? `<span style="color:${dueColor};font-weight:600;">PAST DUE: ${dueText}</span>` : `<span style="color:${dueColor};">Due: ${dueText}</span>`;
        return `<li style="margin-bottom:10px;">
            <div style="font-weight:600;color:#111827;">${escapeHtmlServer(m.title)}</div>
            <div style="font-size:13px;color:#6b7280;">${m.total_points} points &middot; ${dueLabel}</div>
          </li>`;
      }).join('');

      const intro = intro_html?.trim() || `<p>Hi ${escapeHtmlServer(givenName)},</p>
        <p>This is a friendly reminder that the following assignment${missing.length === 1 ? '' : 's'} for the CityU MBA "Applications of Advanced Derivatives and AI in Finance" course ${missing.length === 1 ? 'has' : 'have'} not been submitted yet:</p>`;

      const footer = footer_html?.trim() || `<p>Please submit ${missing.length === 1 ? 'it' : 'them'} as soon as possible. If you have any questions or need help, please reach out via the Q&amp;A tab on the LMS.</p>
        <p>Best regards,<br>Course Team</p>`;

      return `<div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; color: #1f2937;">
        <div style="background: linear-gradient(135deg, #667eea, #764ba2); padding: 18px 20px; border-radius: 8px 8px 0 0;">
          <h1 style="color: white; margin: 0; font-size: 18px;">Missing Assignment Reminder</h1>
        </div>
        <div style="padding: 20px; border: 1px solid #e5e7eb; border-top: none; border-radius: 0 0 8px 8px; background: #ffffff;">
          ${intro}
          <ul style="padding-left: 18px; margin: 16px 0;">${rows}</ul>
          ${footer}
        </div>
      </div>`;
    };

    if (dry_run) {
      const samplePreview = previews[0];
      const sampleHtml = buildEmailHtml(samplePreview.full_name, samplePreview.missing);
      return c.json<ApiResponse>({
        success: true,
        data: {
          recipients_count: previews.length,
          total_missing: previews.reduce((s, p) => s + p.missing.length, 0),
          previews: previews.map(p => ({
            student_id: p.student_id,
            full_name: p.full_name,
            email: p.email,
            missing_count: p.missing.length,
            missing_titles: p.missing.map(m => m.title),
          })),
          sample_email: {
            to: samplePreview.email,
            student_name: samplePreview.full_name,
            html: sampleHtml,
          },
        },
      });
    }

    const { client, fromEmail } = await getUncachableSendGridClient();
    const professorName = c.get('user')?.full_name || 'Professor';

    let sent = 0;
    let failed = 0;
    const errors: string[] = [];

    for (const p of previews) {
      const html = buildEmailHtml(p.full_name, p.missing);
      const text = html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
      const finalSubject = (subject || '').trim() || `Reminder: You have ${p.missing.length} missing assignment${p.missing.length === 1 ? '' : 's'}`;
      try {
        await client.send({
          to: p.email,
          from: { email: fromEmail, name: professorName },
          subject: finalSubject,
          text,
          html,
        });
        sent++;
      } catch (err: any) {
        failed++;
        errors.push(`${p.email}: ${err?.message || 'Failed'}`);
      }
    }

    await execute(
      `INSERT INTO email_log (sender_id, subject, body_html, recipient_count, sent_count, failed_count, recipient_type, cohort_id)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
      [
        c.get('user')?.id,
        (subject || '').trim() || `Missing assignment reminders (personalized)`,
        `<em>Per-student personalized email listing missing assignments</em>`,
        previews.length,
        sent,
        failed,
        'missing_assignments',
        cohort_id,
      ]
    );

    return c.json<ApiResponse>({
      success: true,
      data: { sent, failed, total: previews.length, errors: errors.length > 0 ? errors : undefined },
    });
  } catch (error: any) {
    console.error('Missing-assignment email error:', error);
    return c.json<ApiResponse>({ success: false, error: error.message || 'Failed to send reminders' }, 500);
  }
});

function escapeHtmlServer(s: string): string {
  return String(s || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

email.get('/staff', async (c: AuthContext) => {
  try {
    const staff = await query<{ id: number; email: string; full_name: string }>(
      `SELECT id, email, full_name FROM users WHERE role = 'professor' AND is_active = true AND email NOT LIKE '%@placeholder.%' ORDER BY full_name`
    );
    return c.json<ApiResponse>({ success: true, data: { staff } });
  } catch (error: any) {
    return c.json<ApiResponse>({ success: false, error: error.message }, 500);
  }
});

email.get('/log', async (c: AuthContext) => {
  try {
    const logs = await query(
      `SELECT * FROM email_log ORDER BY sent_at DESC LIMIT 50`
    );
    return c.json<ApiResponse>({ success: true, data: { logs } });
  } catch (error) {
    console.error('Email log error:', error);
    return c.json<ApiResponse>({ success: false, error: 'Failed to fetch email log' }, 500);
  }
});

email.post('/test', async (c: AuthContext) => {
  try {
    const body = await c.req.json().catch(() => ({}));
    const testRecipient = body.test_email?.trim();
    const customSubject = body.subject?.trim();
    const customHtml = body.html_body?.trim();
    const { client, fromEmail } = await getUncachableSendGridClient();
    const recipientEmail = testRecipient || c.get('user')?.email || fromEmail;

    const defaultHtml = `<div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <div style="background: linear-gradient(135deg, #667eea, #764ba2); padding: 20px; border-radius: 8px 8px 0 0;">
          <h1 style="color: white; margin: 0;">Finance Course LMS</h1>
        </div>
        <div style="padding: 20px; border: 1px solid #e5e7eb; border-top: none; border-radius: 0 0 8px 8px;">
          <p>This is a test email from the Finance Course LMS email system.</p>
          <p>If you received this, email sending is working correctly!</p>
          <p style="color: #6b7280; font-size: 12px;">Sent from: ${fromEmail}</p>
        </div>
      </div>`;

    await client.send({
      to: recipientEmail,
      from: { email: fromEmail, name: 'Finance Course LMS' },
      subject: customSubject || 'Test Email - Finance Course LMS',
      text: customHtml ? customHtml.replace(/<[^>]+>/g, '') : 'This is a test email from the Finance Course LMS.',
      html: customHtml || defaultHtml,
    });

    return c.json<ApiResponse>({
      success: true,
      data: { message: `Test email sent to ${recipientEmail}` }
    });
  } catch (error: any) {
    console.error('Test email error:', error?.response?.body || error);
    return c.json<ApiResponse>({
      success: false,
      error: error?.response?.body?.errors?.[0]?.message || error.message || 'Failed to send test email'
    }, 500);
  }
});

email.post('/improve', async (c: AuthContext) => {
  try {
    const { content, instruction } = await c.req.json();
    if (!content) {
      return c.json<ApiResponse>({ success: false, error: 'Content is required' }, 400);
    }

    const OpenAI = (await import('openai')).default;
    const openai = new OpenAI({
      apiKey: process.env.AI_INTEGRATIONS_OPENAI_API_KEY,
      baseURL: process.env.AI_INTEGRATIONS_OPENAI_BASE_URL,
    });

    const systemPrompt = `You are a professional email writing assistant for a university professor teaching "Applications of Advanced Derivatives and AI in Finance" at CityU MBA program. 
Your job is to improve the email content provided by the professor.
- Make the tone professional but warm and approachable
- Keep the message clear and concise
- Use proper HTML formatting (paragraphs, bold, lists where appropriate)
- Maintain any specific details (dates, assignment names, etc.) from the original
- Do NOT add a subject line — only return the email body HTML
- Do NOT wrap in <html>, <head>, or <body> tags — just the inner content
${instruction ? `Additional instruction from professor: ${instruction}` : ''}`;

    const response = await openai.chat.completions.create({
      model: process.env.AI_INTEGRATIONS_OPENAI_MODEL_ID || 'gpt-4.1-mini',
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: `Please improve this email content:\n\n${content}` }
      ],
      temperature: 0.7,
      max_tokens: 2000,
    });

    const improved = response.choices[0]?.message?.content || content;

    return c.json<ApiResponse>({
      success: true,
      data: { improved }
    });
  } catch (error: any) {
    console.error('AI improve error:', error);
    return c.json<ApiResponse>({ success: false, error: error.message || 'AI improvement failed' }, 500);
  }
});

email.get('/templates', async (c: AuthContext) => {
  try {
    const templates = await query(
      'SELECT id, name, subject, body_html, created_at, updated_at FROM email_templates ORDER BY updated_at DESC'
    );
    return c.json<ApiResponse>({ success: true, data: templates });
  } catch (error: any) {
    return c.json<ApiResponse>({ success: false, error: error.message }, 500);
  }
});

email.post('/templates', async (c: AuthContext) => {
  try {
    const user = c.get('user');
    const { name, subject, body_html } = await c.req.json();
    if (!name || !subject || !body_html) {
      return c.json<ApiResponse>({ success: false, error: 'Name, subject, and body are required' }, 400);
    }
    const result = await execute(
      'INSERT INTO email_templates (name, subject, body_html, created_by) VALUES ($1, $2, $3, $4)',
      [name, subject, body_html, user.userId]
    );
    return c.json<ApiResponse>({ success: true, data: { id: result.insertedId }, message: 'Template saved' });
  } catch (error: any) {
    return c.json<ApiResponse>({ success: false, error: error.message }, 500);
  }
});

email.put('/templates/:id', async (c: AuthContext) => {
  try {
    const id = parseInt(c.req.param('id'));
    const { name, subject, body_html } = await c.req.json();
    await execute(
      'UPDATE email_templates SET name = COALESCE($1, name), subject = COALESCE($2, subject), body_html = COALESCE($3, body_html), updated_at = CURRENT_TIMESTAMP WHERE id = $4',
      [name, subject, body_html, id]
    );
    return c.json<ApiResponse>({ success: true, message: 'Template updated' });
  } catch (error: any) {
    return c.json<ApiResponse>({ success: false, error: error.message }, 500);
  }
});

email.delete('/templates/:id', async (c: AuthContext) => {
  try {
    const id = parseInt(c.req.param('id'));
    await execute('DELETE FROM email_templates WHERE id = $1', [id]);
    return c.json<ApiResponse>({ success: true, message: 'Template deleted' });
  } catch (error: any) {
    return c.json<ApiResponse>({ success: false, error: error.message }, 500);
  }
});

export default email;

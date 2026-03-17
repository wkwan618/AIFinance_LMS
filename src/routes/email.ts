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

import { Pool } from 'pg';
import * as fs from 'fs';
import * as path from 'path';
import * as crypto from 'crypto';

async function hashPassword(password: string): Promise<string> {
  const encoder = new TextEncoder();
  const data = encoder.encode(password);
  const hashBuffer = await crypto.subtle.digest('SHA-256', data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
}

async function initDatabase() {
  const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
  });

  try {
    const tableCheck = await pool.query(
      `SELECT COUNT(*) as cnt FROM information_schema.tables WHERE table_schema='public' AND table_name='users'`
    );
    const tablesExist = parseInt(tableCheck.rows[0].cnt) > 0;

    console.log('Running schema creation...');
    const schemaPath = path.join(process.cwd(), 'src/db/schema.sql');
    const schemaSql = fs.readFileSync(schemaPath, 'utf-8');
    await pool.query(schemaSql);
    console.log('Schema created/verified.');

    console.log('Running column migrations...');
    const migrations = [
      'ALTER TABLE lesson_materials ADD COLUMN IF NOT EXISTS local_path TEXT',
      'ALTER TABLE lesson_materials ADD COLUMN IF NOT EXISTS file_data BYTEA',
      'ALTER TABLE lessons ADD COLUMN IF NOT EXISTS announcement_html TEXT',
      'ALTER TABLE users ADD COLUMN IF NOT EXISTS company TEXT',
      'ALTER TABLE users ADD COLUMN IF NOT EXISTS department TEXT',
      'ALTER TABLE users ADD COLUMN IF NOT EXISTS job_title TEXT',
      'ALTER TABLE users ADD COLUMN IF NOT EXISTS work_experience_years NUMERIC',
      'ALTER TABLE users ADD COLUMN IF NOT EXISTS photo_data BYTEA',
      'ALTER TABLE users ADD COLUMN IF NOT EXISTS photo_mime TEXT',
      'ALTER TABLE users ADD COLUMN IF NOT EXISTS notes TEXT',
      'ALTER TABLE submissions ADD COLUMN IF NOT EXISTS answers_json TEXT',
      'ALTER TABLE submissions ADD COLUMN IF NOT EXISTS notes TEXT',
      'ALTER TABLE submission_files ADD COLUMN IF NOT EXISTS file_data BYTEA',
      'ALTER TABLE questions ADD COLUMN IF NOT EXISTS is_public BOOLEAN DEFAULT false',
      `CREATE TABLE IF NOT EXISTS notifications (
        id SERIAL PRIMARY KEY,
        user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        type VARCHAR(50) NOT NULL,
        message TEXT NOT NULL,
        reference_id INTEGER,
        reference_type VARCHAR(50),
        is_read BOOLEAN DEFAULT false,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )`,
      'CREATE INDEX IF NOT EXISTS idx_notifications_user ON notifications(user_id)',
      'CREATE INDEX IF NOT EXISTS idx_notifications_unread ON notifications(user_id, is_read)',
      'CREATE INDEX IF NOT EXISTS idx_questions_public ON questions(cohort_id, is_public)',
      'ALTER TABLE submissions ADD COLUMN IF NOT EXISTS updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP',
      'ALTER TABLE submission_files ALTER COLUMN r2_key DROP NOT NULL',
      'ALTER TABLE attendance_sessions ADD COLUMN IF NOT EXISTS session_date DATE DEFAULT CURRENT_DATE',
      'ALTER TABLE attendance_sessions ADD COLUMN IF NOT EXISTS cohort_id INTEGER REFERENCES cohorts(id) ON DELETE SET NULL',
      'ALTER TABLE attendance_sessions ALTER COLUMN lesson_id DROP NOT NULL',
      'ALTER TABLE assignments ADD COLUMN IF NOT EXISTS max_attempts INTEGER DEFAULT 1',
      'ALTER TABLE submissions ADD COLUMN IF NOT EXISTS attempt_number INTEGER DEFAULT 1',
      'ALTER TABLE submissions DROP CONSTRAINT IF EXISTS submissions_assignment_id_student_id_key',
      'CREATE UNIQUE INDEX IF NOT EXISTS idx_submissions_assignment_student_attempt ON submissions(assignment_id, student_id, attempt_number)',
      'ALTER TABLE enrollments ADD COLUMN IF NOT EXISTS final_grade_override TEXT',
    ];
    for (const m of migrations) {
      try {
        await pool.query(m);
      } catch (e: any) {
        console.log(`Migration note: ${e.message}`);
      }
    }
    console.log('Column migrations applied.');

    const badHashes = await pool.query(
      `SELECT id, password_hash FROM users WHERE password_hash NOT LIKE '%:%'`
    );
    if (badHashes.rows.length > 0) {
      console.log(`Fixing ${badHashes.rows.length} unsalted password hashes...`);
      const defaultHash = await hashPassword('CityU2025!');
      for (const row of badHashes.rows) {
        await pool.query('UPDATE users SET password_hash = $1 WHERE id = $2', [defaultHash, row.id]);
      }
      console.log('Password hashes fixed.');
    }

    const userCount = await pool.query('SELECT COUNT(*) as cnt FROM users');
    if (parseInt(userCount.rows[0].cnt) > 0) {
      console.log('Database already has users, skipping seed. Loading lesson content only...');
      const kelbCheck = await pool.query(`SELECT id FROM users WHERE email = 'kelbwongenz@gmail.com'`);
      if (kelbCheck.rows.length === 0) {
        const kelbHash = await hashPassword('CityU2025!');
        const kelbResult = await pool.query(
          `INSERT INTO users (email, password_hash, full_name, role) VALUES ('kelbwongenz@gmail.com', $1, 'Kelb Wong', 'student') RETURNING id`,
          [kelbHash]
        );
        const kelbId = kelbResult.rows[0].id;
        const cohortCheck = await pool.query(`SELECT id FROM cohorts LIMIT 1`);
        if (cohortCheck.rows.length > 0) {
          await pool.query(`INSERT INTO enrollments (student_id, cohort_id) VALUES ($1, $2) ON CONFLICT DO NOTHING`, [kelbId, cohortCheck.rows[0].id]);
        }
        console.log('Added TA: kelbwongenz@gmail.com');
      }
      await loadLessonContent(pool);
      return;
    }

    console.log('Empty database detected, seeding essential data...');

    const profPassword = await hashPassword('Admin123!');
    await pool.query(
      `INSERT INTO users (email, password_hash, role, full_name)
       VALUES ($1, $2, 'professor', 'Professor')
       ON CONFLICT (email) DO NOTHING`,
      ['professor@cityu.edu.hk', profPassword]
    );

    const staffPassword = await hashPassword('CityU2025!');
    const staffAccounts = [
      { email: 'warren.kwan@cityu.edu.hk', name: 'Warren Kwan' },
      { email: 'Matthew.Liew@yahoo.com', name: 'Matthew Liew' },
      { email: 'justinify946@gmail.com', name: 'Justin Tsui' },
    ];
    for (const staff of staffAccounts) {
      await pool.query(
        `INSERT INTO users (email, password_hash, role, full_name)
         VALUES ($1, $2, 'professor', $3)
         ON CONFLICT (email) DO NOTHING`,
        [staff.email, staffPassword, staff.name]
      );
    }
    console.log('Professor and staff accounts created.');

    await pool.query(
      `INSERT INTO cohorts (name, year, is_active)
       VALUES ($1, $2, true)
       ON CONFLICT DO NOTHING`,
      ['FB6783 S61 - Advanced Derivatives & AI', 2025]
    );
    console.log('Default cohort created.');

    const lessonData = [
      { num: 1, title: 'Derivatives Language Bootcamp', module: 'Module 1: Fundamentals', order: 1 },
      { num: 2, title: "Black-Scholes: What It Is and What It Isn't", module: 'Module 1: Fundamentals', order: 2 },
      { num: 3, title: 'Monte Carlo Simulation', module: 'Module 1: Fundamentals', order: 3 },
      { num: 4, title: 'Payoff Engineering: Options & Path-Dependent Structures', module: 'Module 1: Fundamentals', order: 4 },
      { num: 5, title: 'Market Maker Hedging', module: 'Supplementary Material', order: 5 },
      { num: 6, title: 'AI-Assisted Coding for Finance', module: 'Module 2: AI in Finance', order: null },
      { num: 7, title: 'Introduction to AI-Powered Research', module: 'Module 2: AI in Finance', order: null },
      { num: 8, title: 'Fundamental Research: Mastering the 10-K with AI', module: 'Module 2: AI in Finance', order: null },
      { num: 9, title: 'The Research Report: Synthesis & Strategy', module: 'Module 2: AI in Finance', order: null },
      { num: 10, title: 'Convertible Bonds & Credit Stripping via Asset Swaps', module: 'Supplementary Material', order: null },
    ];

    for (const l of lessonData) {
      await pool.query(
        `INSERT INTO lessons (lesson_number, title, module, order_index, is_published)
         VALUES ($1, $2, $3, $4, true)
         ON CONFLICT (lesson_number) DO NOTHING`,
        [l.num, l.title, l.module, l.order]
      );
    }
    console.log('Lesson records created.');

    await loadLessonContent(pool);

    console.log('Database initialization complete.');
  } catch (error) {
    console.error('Database initialization error:', error);
    process.exit(1);
  } finally {
    await pool.end();
  }
}

async function loadLessonContent(pool: Pool) {
  const lessonsDir = path.join(process.cwd(), 'src/data/lessons');
  if (!fs.existsSync(lessonsDir)) {
    console.log('No lesson content directory found, skipping...');
    return;
  }

  const files = fs.readdirSync(lessonsDir);
  let loaded = 0;

  for (const file of files) {
    const match = file.match(/lesson(\d+)_content\.html/);
    if (match) {
      const lessonNumber = parseInt(match[1], 10);
      const content = fs.readFileSync(path.join(lessonsDir, file), 'utf-8').trim();
      if (content) {
        await pool.query(
          'UPDATE lessons SET content_html = $1, updated_at = NOW() WHERE lesson_number = $2',
          [content, lessonNumber]
        );
        loaded++;
      }
    }
  }
  console.log(`Loaded content for ${loaded} lessons.`);
}

initDatabase();

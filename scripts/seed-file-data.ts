import { Pool } from 'pg';
import * as fs from 'fs';
import * as path from 'path';

async function seedFileData() {
  const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
  });

  try {
    await pool.query('ALTER TABLE users ADD COLUMN IF NOT EXISTS company TEXT');
    await pool.query('ALTER TABLE users ADD COLUMN IF NOT EXISTS department TEXT');
    await pool.query('ALTER TABLE users ADD COLUMN IF NOT EXISTS job_title TEXT');
    await pool.query('ALTER TABLE users ADD COLUMN IF NOT EXISTS work_experience_years NUMERIC');
    await pool.query('ALTER TABLE users ADD COLUMN IF NOT EXISTS photo_data BYTEA');
    await pool.query('ALTER TABLE users ADD COLUMN IF NOT EXISTS photo_mime TEXT');
    await pool.query('ALTER TABLE users ADD COLUMN IF NOT EXISTS notes TEXT');
    await pool.query('ALTER TABLE submissions ADD COLUMN IF NOT EXISTS answers_json TEXT');
    await pool.query('ALTER TABLE submissions ADD COLUMN IF NOT EXISTS notes TEXT');
    await pool.query('ALTER TABLE submission_files ADD COLUMN IF NOT EXISTS file_data BYTEA');
    await pool.query(`CREATE TABLE IF NOT EXISTS email_log (
      id SERIAL PRIMARY KEY,
      sender_id INTEGER REFERENCES users(id),
      subject TEXT NOT NULL,
      body_html TEXT,
      recipient_count INTEGER DEFAULT 0,
      sent_count INTEGER DEFAULT 0,
      failed_count INTEGER DEFAULT 0,
      recipient_type TEXT,
      cohort_id INTEGER,
      sent_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )`);
    await pool.query(`CREATE TABLE IF NOT EXISTS email_templates (
      id SERIAL PRIMARY KEY,
      name TEXT NOT NULL,
      subject TEXT NOT NULL,
      body_html TEXT NOT NULL,
      created_by INTEGER REFERENCES users(id),
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )`);
    await pool.query('ALTER TABLE lesson_materials ADD COLUMN IF NOT EXISTS local_path TEXT');
    await pool.query('ALTER TABLE lesson_materials ADD COLUMN IF NOT EXISTS file_data BYTEA');
    await pool.query('ALTER TABLE lessons ADD COLUMN IF NOT EXISTS announcement_html TEXT');
    console.log('Schema migration: profile fields, email_log, email_templates, lesson_materials ensured');

    const result = await pool.query(
      `SELECT id, file_name, local_path FROM lesson_materials WHERE file_data IS NULL AND local_path IS NOT NULL`
    );

    if (result.rows.length === 0) {
      console.log('All files already have data in database, skipping seed.');
      return;
    }

    console.log(`Found ${result.rows.length} files without data, seeding...`);

    const uploadsDir = path.join(process.cwd(), 'uploads');

    for (const row of result.rows) {
      const filePath = path.join(process.cwd(), row.local_path);
      if (fs.existsSync(filePath)) {
        const data = fs.readFileSync(filePath);
        await pool.query(
          'UPDATE lesson_materials SET file_data = $1, file_size = $2 WHERE id = $3',
          [data, data.length, row.id]
        );
        console.log(`  Seeded: ${row.file_name} (${data.length} bytes)`);
      } else {
        console.log(`  MISSING: ${row.file_name} at ${row.local_path}`);
      }
    }

    const noPath = await pool.query(
      `SELECT id, file_name FROM lesson_materials WHERE file_data IS NULL AND local_path IS NULL`
    );
    
    if (noPath.rows.length > 0) {
      for (const row of noPath.rows) {
        const guesses = [
          path.join(process.cwd(), 'public/static/lessons', row.file_name),
          path.join(process.cwd(), 'uploads/materials', row.file_name),
        ];
        for (const guess of guesses) {
          if (fs.existsSync(guess)) {
            const data = fs.readFileSync(guess);
            await pool.query(
              'UPDATE lesson_materials SET file_data = $1, file_size = $2 WHERE id = $3',
              [data, data.length, row.id]
            );
            console.log(`  Seeded (found): ${row.file_name} (${data.length} bytes)`);
            break;
          }
        }
      }
    }

    console.log('File data seeding complete.');
  } catch (error) {
    console.error('Error seeding file data:', error);
  } finally {
    await pool.end();
  }
}

seedFileData();

import pg from 'pg';
import XLSX from 'xlsx';
import crypto from 'crypto';

const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL });

async function hashPassword(password: string): Promise<string> {
  const salt = 'default-salt';
  const encoder = new TextEncoder();
  const data = encoder.encode(password + salt);
  const hashBuffer = await crypto.subtle.digest('SHA-256', data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  const hashHex = hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
  return `${salt}:${hashHex}`;
}

async function main() {
  const client = await pool.connect();

  try {
    await client.query('BEGIN');

    const cohortResult = await client.query(
      `UPDATE cohorts SET name = $1, year = $2 WHERE id = 1 RETURNING id`,
      ['FB6783 S61 - Advanced Derivatives & AI', 2025]
    );
    let cohortId: number;
    if (cohortResult.rows.length > 0) {
      cohortId = cohortResult.rows[0].id;
      console.log(`Updated cohort ${cohortId} to "FB6783 S61 - Advanced Derivatives & AI"`);
    } else {
      const insertResult = await client.query(
        `INSERT INTO cohorts (name, year, is_active) VALUES ($1, $2, true) RETURNING id`,
        ['FB6783 S61 - Advanced Derivatives & AI', 2025]
      );
      cohortId = insertResult.rows[0].id;
      console.log(`Created cohort ${cohortId}`);
    }

    const wb = XLSX.readFile('attached_assets/FB6783_S61_re_1772511302128.xlsx');
    const ws = wb.Sheets[wb.SheetNames[0]];
    const students = XLSX.utils.sheet_to_json(ws) as any[];

    const passwordHash = await hashPassword('CityU2025!');

    let created = 0;
    let skipped = 0;

    for (const s of students) {
      const email = (s['CityUHK Email Address'] || '').trim();
      const fullName = (s['Full Name'] || '').trim();
      const studentId = String(s['Student Number'] || '').trim();
      const company = (s['Current Company Name'] || '').trim();
      const department = (s['Department'] || '').trim();
      const jobTitle = (s['Job Title'] || '').trim();
      const workExp = parseFloat(s['Years of Work Experience']) || null;

      if (!fullName) {
        console.log(`Skipping entry with no name: ${JSON.stringify(s)}`);
        skipped++;
        continue;
      }

      const effectiveEmail = (!email || email === 'NA')
        ? `${fullName.toLowerCase().replace(/\s+/g, '.')}@placeholder.cityu.edu.hk`
        : email;

      const existing = await client.query('SELECT id FROM users WHERE email = $1', [effectiveEmail]);
      if (existing.rows.length > 0) {
        console.log(`Skipping existing: ${effectiveEmail}`);
        skipped++;

        const userId = existing.rows[0].id;
        const enrollmentExists = await client.query(
          'SELECT id FROM enrollments WHERE student_id = $1 AND cohort_id = $2',
          [userId, cohortId]
        );
        if (enrollmentExists.rows.length === 0) {
          await client.query(
            'INSERT INTO enrollments (student_id, cohort_id, status) VALUES ($1, $2, $3)',
            [userId, cohortId, 'active']
          );
        }
        continue;
      }

      const userResult = await client.query(
        `INSERT INTO users (email, password_hash, role, full_name, student_id, company, department, job_title, work_experience_years)
         VALUES ($1, $2, 'student', $3, $4, $5, $6, $7, $8) RETURNING id`,
        [
          effectiveEmail,
          passwordHash,
          fullName,
          studentId || null,
          (company && company !== 'NA') ? company : null,
          (department && department !== 'NA') ? department : null,
          (jobTitle && jobTitle !== 'NA') ? jobTitle : null,
          workExp
        ]
      );

      const userId = userResult.rows[0].id;

      await client.query(
        'INSERT INTO enrollments (student_id, cohort_id, status) VALUES ($1, $2, $3)',
        [userId, cohortId, 'active']
      );

      created++;
      console.log(`Created: ${fullName} (${effectiveEmail})`);
    }

    await client.query('COMMIT');
    console.log(`\nImport complete: ${created} created, ${skipped} skipped`);
    console.log(`Total students in Excel: ${students.length}`);
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('Import failed:', error);
    throw error;
  } finally {
    client.release();
    await pool.end();
  }
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});

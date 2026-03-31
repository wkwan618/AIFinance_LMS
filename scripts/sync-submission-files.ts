import pg from 'pg';

const PROD_URL = 'https://ai-finance-lms.replit.app';

async function syncSubmissionFiles() {
  const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL });

  try {
    console.log('=== Syncing Submission Files from Production ===\n');

    const loginRes = await fetch(`${PROD_URL}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'professor@cityu.edu.hk', password: 'Admin123!' })
    });
    const loginData = await loginRes.json() as any;
    if (!loginData.success) throw new Error('Login failed');
    const token = loginData.data.token;
    console.log('Logged in to production');

    const listRes = await fetch(`${PROD_URL}/api/admin/submission-files/export`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    const listData = await listRes.json() as any;
    if (!listData.success) throw new Error('Failed to list files');
    const prodFiles = listData.data;
    console.log(`Found ${prodFiles.length} files in production\n`);

    const devResult = await pool.query('SELECT id FROM submission_files WHERE file_data IS NOT NULL');
    const devFileIds = new Set(devResult.rows.map((r: any) => r.id));

    let synced = 0, skipped = 0, errors = 0;
    for (const pf of prodFiles) {
      if (!pf.has_data) { skipped++; continue; }
      if (devFileIds.has(pf.id)) { skipped++; continue; }

      try {
        const fileRes = await fetch(`${PROD_URL}/api/admin/submission-files/export?file_id=${pf.id}`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        const fileData = await fileRes.json() as any;
        if (!fileData.success || !fileData.data.file_data_base64) {
          console.log(`  Skip ${pf.id} (${pf.file_name}): no data`);
          skipped++;
          continue;
        }

        const buf = Buffer.from(fileData.data.file_data_base64, 'base64');

        const exists = await pool.query('SELECT id FROM submission_files WHERE id = $1', [pf.id]);
        if (exists.rows.length > 0) {
          await pool.query('UPDATE submission_files SET file_data = $1 WHERE id = $2', [buf, pf.id]);
        } else {
          await pool.query(
            `INSERT INTO submission_files (id, submission_id, file_name, file_type, file_size, file_data)
             VALUES ($1, $2, $3, $4, $5, $6)
             ON CONFLICT (id) DO UPDATE SET file_data = $6`,
            [pf.id, pf.submission_id, pf.file_name, pf.file_type, pf.file_size, buf]
          );
        }
        synced++;
        console.log(`  ✓ ${pf.id}: ${pf.file_name} (${(pf.file_size / 1024).toFixed(1)} KB)`);
      } catch (e: any) {
        errors++;
        console.error(`  ✗ ${pf.id}: ${pf.file_name} - ${e.message}`);
      }
    }

    await pool.query(`SELECT setval(pg_get_serial_sequence('submission_files','id'), COALESCE((SELECT MAX(id) FROM submission_files),1))`);

    console.log(`\n=== Done: ${synced} synced, ${skipped} skipped, ${errors} errors ===`);
  } finally {
    await pool.end();
  }
}

syncSubmissionFiles().catch(console.error);

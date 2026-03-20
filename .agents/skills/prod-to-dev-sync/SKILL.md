---
name: prod-to-dev-sync
description: Sync student activity data from the production database to the development database. Use when the user asks to sync from production, pull prod data, sync activity data, or merge production changes into dev. Triggers include phrases like "sync prod", "sync production", "pull from prod", "sync activity", "sync database".
---

# Prod → Dev Database Sync

Syncs student activity data from the production (Neon) database into the development (Replit/Helium) database. Content tables (lessons, assignments, etc.) stay in dev untouched.

## Prerequisites

- Production database is only accessible **read-only** via the `executeSql({ environment: "production" })` callback in the code_execution sandbox
- Direct TCP connection to prod is not available from dev
- BYTEA columns (photo_data, file_data) are too large for SQL transfer — they are preserved in dev

## Tables

### Activity tables (synced FROM prod)

| Table | Sync Method |
|---|---|
| `users` | **Smart upsert**: updates `password_hash`, `last_login`, `is_active`, `notes` — preserves `photo_data`, `photo_mime` |
| `enrollments` | Truncate + insert |
| `progress` | Truncate + insert |
| `questions` | Truncate + insert |
| `question_replies` | Truncate + insert |
| `feedback` | Truncate + insert |
| `email_log` | Truncate + insert |
| `announcement_reads` | Truncate + insert |
| `attendance` | Truncate + insert |
| `submissions` | Truncate + insert |
| `submission_files` | Truncate + insert |

### Content tables (stay in dev, NOT synced)

`lessons`, `lesson_materials`, `assignments`, `cohorts`, `announcements`, `rubric_templates`, `attendance_sessions`, `email_templates`

## Sync Procedure

Run all code in the `code_execution` sandbox. Only `executeSql` is a pre-registered callback. You must define `parseRows` and `esc` helpers yourself.

### Step 0: Define helpers

`parseRows` and `esc` are NOT pre-registered callbacks — define them at the start of each sync session.

```javascript
function parseRows(output) {
  const lines = output.trim().split('\n');
  const rows = [];
  for (const line of lines) {
    let trimmed = line.trim();
    if (trimmed.startsWith('"') && trimmed.endsWith('"')) {
      trimmed = trimmed.slice(1, -1).replace(/""/g, '"');
    }
    if (trimmed.startsWith('{')) {
      try { rows.push(JSON.parse(trimmed)); } catch(e) {}
    }
  }
  return rows;
}

function esc(val) {
  if (val === null || val === undefined) return 'NULL';
  const s = String(val).replace(/'/g, "''");
  return `'${s}'`;
}
```

### Step 1: Sync users (smart upsert)

```javascript
async function syncUsers() {
  const cntR = await executeSql({ sqlQuery: `SELECT count(*) FROM users`, environment: "production" });
  const total = parseInt(cntR.output.trim().split('\n')[1]) || 0;
  if (total === 0) return { table: 'users', rows: 0, status: 'empty' };

  const activityFields = ['password_hash', 'last_login', 'is_active', 'notes'];
  let updated = 0, inserted = 0, errs = 0;

  const allUsers = [];
  for (let off = 0; off < total; off += 20) {
    const rr = await executeSql({
      sqlQuery: `SELECT row_to_json(t) FROM (
        SELECT id, email, password_hash, role, full_name, student_id, profile_picture,
               created_at, last_login, is_active, company, department, job_title,
               work_experience_years, photo_mime, notes
        FROM users ORDER BY id LIMIT 20 OFFSET ${off}
      ) t`,
      environment: "production"
    });
    allUsers.push(...parseRows(rr.output));
  }
  console.log(`  Fetched ${allUsers.length} users from prod`);

  for (const row of allUsers) {
    const existsR = await executeSql({
      sqlQuery: `SELECT id FROM users WHERE id=${row.id}`,
      environment: "development"
    });
    const exists = existsR.output.trim().split('\n').length > 1;

    if (exists) {
      const sets = activityFields
        .map(f => `${f}=${row[f] === null ? 'NULL' : esc(row[f])}`)
        .join(',');
      const r = await executeSql({
        sqlQuery: `UPDATE users SET ${sets} WHERE id=${row.id}`,
        environment: "development"
      });
      if (r.success) updated++; else errs++;
    } else {
      const cols = Object.keys(row);
      const vals = cols.map(c => row[c] === null ? 'NULL' : esc(row[c]));
      const r = await executeSql({
        sqlQuery: `INSERT INTO users (${cols.join(',')}) VALUES (${vals.join(',')})`,
        environment: "development"
      });
      if (r.success) inserted++; else errs++;
    }
  }

  await executeSql({
    sqlQuery: `SELECT setval(pg_get_serial_sequence('users','id'), COALESCE((SELECT MAX(id) FROM users),1))`,
    environment: "development"
  });

  return { table: 'users', updated, inserted, errors: errs };
}
```

### Step 2: Sync simple activity tables

```javascript
const SIMPLE_TABLES = [
  'enrollments', 'progress', 'questions', 'feedback', 'email_log',
  'announcement_reads', 'attendance', 'submissions',
  'question_replies', 'submission_files'
];

async function syncSimpleTable(table) {
  const cntR = await executeSql({ sqlQuery: `SELECT count(*) FROM ${table}`, environment: "production" });
  const total = parseInt(cntR.output.trim().split('\n')[1]) || 0;
  if (total === 0) return { table, rows: 0, status: 'empty' };

  await executeSql({ sqlQuery: `DELETE FROM ${table}`, environment: "development" });

  let imported = 0, errs = 0;
  for (let off = 0; off < total; off += 25) {
    const rr = await executeSql({
      sqlQuery: `SELECT row_to_json(t) FROM (SELECT * FROM ${table} ORDER BY id LIMIT 25 OFFSET ${off}) t`,
      environment: "production"
    });
    const rows = parseRows(rr.output);
    for (const row of rows) {
      const cols = Object.keys(row);
      const vals = cols.map(c => row[c] === null ? 'NULL' : esc(row[c]));
      const r = await executeSql({
        sqlQuery: `INSERT INTO ${table} (${cols.join(',')}) VALUES (${vals.join(',')})`,
        environment: "development"
      });
      if (!r.success) errs++;
      imported++;
    }
  }

  await executeSql({
    sqlQuery: `SELECT setval(pg_get_serial_sequence('${table}','id'), COALESCE((SELECT MAX(id) FROM ${table}),1))`,
    environment: "development"
  });

  return { table, rows: imported, errors: errs, status: 'done' };
}
```

### Step 3: Run both and report

```javascript
console.log('=== Prod → Dev Sync ===\n');

console.log('Syncing users (smart upsert, preserving photos)...');
const usersResult = await syncUsers();
console.log(`  Users: ${usersResult.updated} updated, ${usersResult.inserted} inserted, ${usersResult.errors} errors\n`);

console.log('Syncing activity tables...');
for (const t of SIMPLE_TABLES) {
  const r = await syncSimpleTable(t);
  const icon = r.status === 'empty' ? '○' : r.errors === 0 ? '✓' : '⚠';
  console.log(`  ${icon} ${t}: ${r.rows} rows`);
}

console.log('\n=== Sync Complete ===');
```

## Important Notes

- Always sync users FIRST (other tables have foreign keys to users)
- **NEVER use `TRUNCATE ... CASCADE`** — it will cascade-delete content tables (assignments, lesson_materials, rubric_templates, etc.) via foreign keys. Always use `DELETE FROM` instead.
- `parseRows` and `esc` are NOT pre-registered sandbox callbacks — you must define them yourself in Step 0
- `parseRows` must handle the doubled-quote format from `executeSql` output (lines wrapped in `"..."` with `""` for inner quotes)
- `esc` must handle booleans, numbers, objects (JSON.stringify), and strings with proper quote escaping
- Photos stay in dev — they were imported during initial setup and don't change in prod
- After syncing, build new content in dev, then publish to push changes to prod

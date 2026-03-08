
  // Prod-to-Dev Database Sync Script
  // This script reads all data from the production database and writes it to the dev database.
  // It runs in the code_execution sandbox using the executeSql callback.
  // Usage: Run this entire script in the code_execution environment.

  const SYNC_ORDER = [
    // Level 0: No foreign key dependencies
    'cohorts', 'lessons', 'users',
    // Level 1: Depends on level 0
    'enrollments', 'assignments', 'attendance_sessions', 'lesson_materials', 
    'progress', 'questions', 'announcements', 'email_log', 'email_templates', 
    'rubric_templates', 'feedback',
    // Level 2: Depends on level 1
    'attendance', 'submissions', 'question_replies', 'announcement_reads',
    // Level 3: Depends on level 2
    'submission_files'
  ];

  // Tables with BYTEA columns that need special handling
  const BYTEA_COLUMNS = {
    'users': ['photo_data'],
    'lesson_materials': ['file_data']
  };

  function parseExecuteSqlRows(output) {
    const lines = output.trim().split('\n');
    if (lines.length < 2) return [];
    const rows = [];
    for (let i = 1; i < lines.length; i++) {
      const line = lines[i].trim();
      if (!line) continue;
      const jsonStr = line.replace(/^"|"$/g, '').replace(/""/g, '"');
      try {
        rows.push(JSON.parse(jsonStr));
      } catch (e) {
        // For multiline JSON, accumulate lines
      }
    }
    return rows;
  }

  function escapeSQL(val) {
    if (val === null || val === undefined) return 'NULL';
    if (typeof val === 'boolean') return val ? 'true' : 'false';
    if (typeof val === 'number') return val.toString();
    // Escape single quotes
    return "'" + String(val).replace(/'/g, "''") + "'";
  }

  async function syncTable(tableName) {
    const byteaCols = BYTEA_COLUMNS[tableName] || [];
    
    // Build SELECT with BYTEA encoding
    let selectCols = '*';
    if (byteaCols.length > 0) {
      // Get column list and encode BYTEA columns as base64
      const colsResult = await executeSql({
        sqlQuery: \`SELECT column_name, data_type FROM information_schema.columns 
                   WHERE table_name = '${tableName}' AND table_schema = 'public' 
                   ORDER BY ordinal_position\`,
        environment: "production"
      });
      const colLines = colsResult.output.trim().split('\n').slice(1);
      const cols = colLines.map(l => {
        const [name, type] = l.split(',');
        return { name: name.trim(), type: type.trim() };
      });
      selectCols = cols.map(c => {
        if (byteaCols.includes(c.name)) {
          return \`encode(${c.name}, 'base64') as ${c.name}\`;
        }
        return c.name;
      }).join(', ');
    }
    
    // Read from prod - handle large tables in batches
    const countResult = await executeSql({
      sqlQuery: \`SELECT count(*) as cnt FROM ${tableName}\`,
      environment: "production"
    });
    const totalRows = parseInt(countResult.output.trim().split('\n')[1]) || 0;
    
    if (totalRows === 0) {
      return { table: tableName, rows: 0, status: 'empty' };
    }
    
    // Truncate dev table
    await executeSql({
      sqlQuery: \`TRUNCATE ${tableName} CASCADE\`,
      environment: "development"
    });
    
    // Read and insert in batches
    const BATCH_SIZE = byteaCols.length > 0 ? 5 : 50;
    let imported = 0;
    
    for (let offset = 0; offset < totalRows; offset += BATCH_SIZE) {
      const readResult = await executeSql({
        sqlQuery: \`SELECT row_to_json(t) FROM (SELECT ${selectCols} FROM ${tableName} ORDER BY id LIMIT ${BATCH_SIZE} OFFSET ${offset}) t\`,
        environment: "production"
      });
      
      const rows = parseExecuteSqlRows(readResult.output);
      
      for (const row of rows) {
        const columns = Object.keys(row);
        const values = columns.map(col => {
          const val = row[col];
          if (val === null) return 'NULL';
          if (byteaCols.includes(col) && val) {
            return \`decode('${val}', 'base64')\`;
          }
          return escapeSQL(val);
        });
        
        const insertSQL = \`INSERT INTO ${tableName} (${columns.join(', ')}) VALUES (${values.join(', ')})\`;
        const insertResult = await executeSql({ sqlQuery: insertSQL, environment: "development" });
        if (!insertResult.success) {
          console.error(\`  Failed to insert row in ${tableName}:\`, insertResult.output?.substring(0, 200));
        }
        imported++;
      }
    }
    
    // Reset sequence
    await executeSql({
      sqlQuery: \`SELECT setval(pg_get_serial_sequence('${tableName}', 'id'), COALESCE((SELECT MAX(id) FROM ${tableName}), 1))\`,
      environment: "development"
    });
    
    return { table: tableName, rows: imported, status: 'synced' };
  }

  async function runSync() {
    console.log('=== Production → Development Database Sync ===\n');
    const results = [];
    
    for (const table of SYNC_ORDER) {
      process.stdout.write(\`Syncing ${table}... \`);
      try {
        const result = await syncTable(table);
        console.log(\`✓ ${result.rows} rows\`);
        results.push(result);
      } catch (err) {
        console.log(\`✗ ERROR: ${err.message}\`);
        results.push({ table, rows: 0, status: 'error', error: err.message });
      }
    }
    
    console.log('\n=== Sync Complete ===');
    console.log('Summary:');
    results.forEach(r => {
      const icon = r.status === 'synced' ? '✓' : r.status === 'empty' ? '○' : '✗';
      console.log(\`  ${icon} ${r.table}: ${r.rows} rows (${r.status})\`);
    });
    
    return results;
  }

  // Export for reuse
  module.exports = { runSync, syncTable, SYNC_ORDER };
  
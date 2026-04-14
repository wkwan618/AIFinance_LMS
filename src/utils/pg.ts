import pg from 'pg';

const { Pool } = pg;

let pool: pg.Pool | null = null;

export function getPool(): pg.Pool {
  if (!pool) {
    pool = new Pool({
      connectionString: process.env.DATABASE_URL
    });
  }
  return pool;
}

export async function query<T = any>(sql: string, params: any[] = []): Promise<T[]> {
  const client = await getPool().connect();
  try {
    const result = await client.query(sql, params);
    return result.rows as T[];
  } finally {
    client.release();
  }
}

export async function queryOne<T = any>(sql: string, params: any[] = []): Promise<T | null> {
  const rows = await query<T>(sql, params);
  return rows[0] || null;
}

export async function withTransaction<T>(fn: (client: pg.PoolClient) => Promise<T>): Promise<T> {
  const client = await getPool().connect();
  try {
    await client.query('BEGIN');
    const result = await fn(client);
    await client.query('COMMIT');
    return result;
  } catch (e) {
    await client.query('ROLLBACK');
    throw e;
  } finally {
    client.release();
  }
}

export async function execute(sql: string, params: any[] = []): Promise<{ rowCount: number; insertedId?: number }> {
  const client = await getPool().connect();
  try {
    const result = await client.query(sql + ' RETURNING id', params);
    return {
      rowCount: result.rowCount || 0,
      insertedId: result.rows[0]?.id
    };
  } catch (e) {
    const result = await client.query(sql, params);
    return { rowCount: result.rowCount || 0 };
  } finally {
    client.release();
  }
}

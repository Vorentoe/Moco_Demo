import pg from 'pg';
import { COLLECTIONS, createTableSql, toColumn, type CollectionSpec } from './schema.ts';

export type Queryable = pg.Pool | pg.PoolClient;
export type Row = Record<string, unknown>;

export function createPool(connectionString: string): pg.Pool {
  const pool = new pg.Pool({ connectionString, max: 10, connectionTimeoutMillis: 8000 });
  // Without a listener, a dropped idle connection would crash the server.
  pool.on('error', (err) => console.error('Postgres connection error:', err.message));
  return pool;
}

export async function ensureSchema(pool: pg.Pool): Promise<void> {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    // Serialize concurrent starts: CREATE TABLE IF NOT EXISTS alone can race.
    await client.query('SELECT pg_advisory_xact_lock(720311)');
    for (const [name, spec] of Object.entries(COLLECTIONS)) {
      await client.query(createTableSql(name, spec));
    }
    await client.query('COMMIT');
  } catch (err) {
    await client.query('ROLLBACK').catch(() => {});
    throw err;
  } finally {
    client.release();
  }
}

/** All stored field names of a collection, id and server stamps included. */
export function storedFields(spec: CollectionSpec): string[] {
  const { creator, updater, updatedAt } = spec.stamps;
  return [
    'id',
    ...Object.keys(spec.fields),
    ...(creator ? [creator] : []),
    ...(updater ? [updater] : []),
    'createdAt',
    ...(updatedAt ? ['updatedAt'] : []),
  ];
}

export function toSqlValue(spec: CollectionSpec, field: string, value: unknown): unknown {
  if (value === undefined || value === null) return null;
  return spec.fields[field]?.type === 'list' ? JSON.stringify(value) : value;
}

/** Column names back to field names; empty optional columns are left out. */
export function fromRow(spec: CollectionSpec, row: Row): Row {
  const out: Row = {};
  for (const field of storedFields(spec)) {
    const value = row[toColumn(field)];
    if (value !== null && value !== undefined) out[field] = value;
  }
  return out;
}

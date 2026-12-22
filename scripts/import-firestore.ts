/**
 * One-time copy of the Firestore data into Postgres.
 *
 *   npm run import:firestore              preview only, writes nothing
 *   npm run import:firestore -- --apply   copy the records
 *
 * Needs DATABASE_URL, plus Google credentials that can read the Firebase project:
 * either `gcloud auth application-default login` or GOOGLE_APPLICATION_CREDENTIALS
 * pointing at a service account key. Firestore is only read. Records already in
 * Postgres are kept as they are, so running this twice is safe.
 */
import 'dotenv/config';
import fs from 'node:fs';
import { pathToFileURL } from 'node:url';
import { GoogleAuth } from 'google-auth-library';
import type pg from 'pg';
import { createPool, ensureSchema, storedFields, toSqlValue, type Row } from '../server/db.ts';
import { COLLECTIONS, isValidId, recordProblem, toColumn } from '../server/schema.ts';

interface FirestoreValue {
  stringValue?: string;
  booleanValue?: boolean;
  integerValue?: string;
  doubleValue?: number;
  timestampValue?: string;
  arrayValue?: { values?: FirestoreValue[] };
}

export interface FirestoreDocument {
  name: string;
  fields?: Record<string, FirestoreValue>;
  createTime?: string;
  updateTime?: string;
}

function decode(v: FirestoreValue): unknown {
  if (v.stringValue !== undefined) return v.stringValue;
  if (v.booleanValue !== undefined) return v.booleanValue;
  if (v.integerValue !== undefined) return Number(v.integerValue);
  if (v.doubleValue !== undefined) return v.doubleValue;
  if (v.timestampValue !== undefined) return v.timestampValue;
  if (v.arrayValue !== undefined) return (v.arrayValue.values ?? []).map(decode);
  return null;
}

/** Converts one document to a stored row, or explains why it cannot be stored. */
export function toRow(collection: string, doc: FirestoreDocument): { row: Row } | { problem: string } {
  const spec = COLLECTIONS[collection];
  const id = doc.name.split('/').pop() ?? '';
  const data = Object.fromEntries(Object.entries(doc.fields ?? {}).map(([k, v]) => [k, decode(v)]));
  if (!isValidId(id, spec.idMax)) return { problem: 'invalid id' };

  const row: Row = {};
  const { creator, updater, updatedAt } = spec.stamps;
  const known = new Set([...storedFields(spec), 'uid']);
  const unknown = Object.keys(data).filter((k) => !known.has(k));
  if (unknown.length) return { problem: `unexpected fields: ${unknown.join(', ')}` };

  for (const field of Object.keys(spec.fields)) row[field] = data[field];
  const problem = recordProblem(spec, row);
  if (problem) return { problem };

  row.id = id;
  for (const stamp of [creator, updater]) {
    if (!stamp) continue;
    if (!isValidId(data[stamp])) return { problem: `"${stamp}" is missing or invalid` };
    row[stamp] = data[stamp];
  }
  row.createdAt = data.createdAt ?? doc.createTime;
  if (updatedAt) row.updatedAt = data.updatedAt ?? doc.updateTime;
  return { row };
}

export async function insertRow(client: pg.PoolClient, collection: string, row: Row): Promise<boolean> {
  const spec = COLLECTIONS[collection];
  const fields = storedFields(spec);
  const result = await client.query(
    `INSERT INTO "${collection}" (${fields.map((f) => `"${toColumn(f)}"`).join(', ')})
     VALUES (${fields.map((_, i) => `$${i + 1}`).join(', ')}) ON CONFLICT ("id") DO NOTHING`,
    fields.map((f) => toSqlValue(spec, f, row[f])),
  );
  return result.rowCount === 1;
}

async function main() {
  const apply = process.argv.includes('--apply');
  if (!process.env.DATABASE_URL) throw new Error('Set DATABASE_URL to the Postgres connection string first.');
  const config = JSON.parse(
    fs.readFileSync(new URL('../firebase-applet-config.json', import.meta.url), 'utf8'),
  ) as { projectId: string; firestoreDatabaseId: string };

  const auth = new GoogleAuth({ scopes: ['https://www.googleapis.com/auth/datastore'] });
  const google = await auth.getClient();
  const base = `https://firestore.googleapis.com/v1/projects/${config.projectId}/databases/${config.firestoreDatabaseId}/documents`;

  const pool = createPool(process.env.DATABASE_URL);
  let skipped = 0;
  try {
    if (apply) await ensureSchema(pool);
    const client = await pool.connect();
    try {
      await client.query('BEGIN');
      for (const collection of Object.keys(COLLECTIONS)) {
        let found = 0;
        let ready = 0;
        let added = 0;
        let pageToken = '';
        do {
          const url = `${base}/${collection}?pageSize=300${pageToken ? `&pageToken=${encodeURIComponent(pageToken)}` : ''}`;
          const { data } = await google.request<{ documents?: FirestoreDocument[]; nextPageToken?: string }>({ url });
          for (const doc of data.documents ?? []) {
            found++;
            const result = toRow(collection, doc);
            if ('problem' in result) {
              skipped++;
              console.warn(`  skipped ${collection}/${doc.name.split('/').pop()}: ${result.problem}`);
              continue;
            }
            ready++;
            if (apply && (await insertRow(client, collection, result.row))) added++;
          }
          pageToken = data.nextPageToken ?? '';
        } while (pageToken);
        console.log(
          apply
            ? `${collection}: ${found} found, ${added} added, ${ready - added} already in Postgres`
            : `${collection}: ${found} found, ${ready} ready to copy`,
        );
      }
      await client.query('COMMIT');
    } catch (err) {
      await client.query('ROLLBACK').catch(() => {});
      throw err;
    } finally {
      client.release();
    }
  } finally {
    await pool.end();
  }
  if (!apply) console.log('\nPreview only, nothing was written. Add --apply to copy.');
  if (skipped) {
    console.warn(`\n${skipped} record(s) could not be copied. See the reasons above.`);
    process.exitCode = 1;
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().catch((err) => {
    console.error('Import failed:', err instanceof Error ? err.message : err);
    process.exit(1);
  });
}

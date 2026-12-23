import { randomUUID } from 'node:crypto';
import { isDeepStrictEqual } from 'node:util';
import express, { type NextFunction, type Request, type Response } from 'express';
import type pg from 'pg';
import {
  ANONYMOUS,
  isEditorFor,
  isReviewerFor,
  isStaffOrAdmin,
  loadAccess,
  type Access,
  type TokenVerifier,
} from './auth.ts';
import type { FeedbackAlerts } from './feedbackAlerts.ts';
import { ensureSchema, fromRow, toSqlValue, type Row } from './db.ts';
import { getCollection, isValidId, recordProblem, toColumn, type CollectionSpec } from './schema.ts';
import { contactHref } from '../src/utils/feedback.ts';

const MAX_ROWS = 200;
const MAX_WRITES = 20;

const FEEDBACK_WINDOW_MS = 60 * 60_000;
const FEEDBACK_PER_VISITOR = 5;
/** Across everyone, so a flood cannot fill the database. */
const FEEDBACK_PER_HOUR = 100;

class ApiError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

const denied = () => new ApiError(403, 'Permission denied');

interface Write {
  op: 'create' | 'update' | 'delete';
  collection: string;
  id: string;
  data: Row;
}

function parseWrites(body: unknown): Write[] {
  const writes = (body as { writes?: unknown } | undefined)?.writes;
  if (!Array.isArray(writes) || writes.length === 0 || writes.length > MAX_WRITES) {
    throw new ApiError(400, `Send between 1 and ${MAX_WRITES} writes`);
  }
  return writes.map((raw) => {
    const w = (raw ?? {}) as Record<string, unknown>;
    const spec = typeof w.collection === 'string' ? getCollection(w.collection) : undefined;
    if (!spec) throw new ApiError(400, 'Unknown collection');
    if (!isValidId(w.id, spec.idMax)) throw new ApiError(400, 'Invalid record id');
    if (w.op !== 'create' && w.op !== 'update' && w.op !== 'delete') {
      throw new ApiError(400, 'Unknown operation');
    }
    const data = w.data ?? {};
    if (typeof data !== 'object' || Array.isArray(data)) throw new ApiError(400, 'Invalid record data');
    return { op: w.op, collection: w.collection as string, id: w.id, data: data as Row };
  });
}

function assertValid(spec: CollectionSpec, data: Row) {
  const problem = recordProblem(spec, data);
  if (problem) throw new ApiError(400, `Invalid record: ${problem}`);
}

function canCreate(access: Access, spec: CollectionSpec, id: string, data: Row): boolean {
  switch (spec.policy) {
    case 'admin':
    case 'own-department':
      return access.isAdmin;
    case 'department':
      return isEditorFor(access, data.departmentId);
    case 'audit':
      return isStaffOrAdmin(access);
    case 'feedback':
      return false; // POST /feedback only, which has its own limits
    case 'staff-request':
      return access.identity?.uid === id && data.status === 'pending';
  }
}

function canUpdate(
  access: Access,
  spec: CollectionSpec,
  id: string,
  existing: Row,
  changed: string[],
): boolean {
  if (spec.policy === 'audit') return false;
  if (access.isAdmin) return true;
  if (spec.policy === 'admin' || spec.policy === 'staff-request' || spec.policy === 'feedback') return false;
  // Only an admin can reopen or adjust archived content.
  if (existing.status === 'archived') return false;
  if (spec.policy === 'own-department') return isEditorFor(access, id);
  if (isEditorFor(access, existing.departmentId)) return !changed.includes('departmentId');
  return (
    isReviewerFor(access, existing.departmentId) &&
    changed.every((field) => field === 'status' || field === 'updatedByName')
  );
}

async function createRecord(client: pg.PoolClient, access: Access, w: Write, spec: CollectionSpec) {
  const uid = access.identity!.uid;
  // Admins approve requests by email, so take it from the token rather than the form.
  const data = w.collection === 'staff_requests' ? { ...w.data, email: access.identity!.email } : w.data;
  assertValid(spec, data);
  if (!canCreate(access, spec, w.id, data)) throw denied();

  const values: Row = { id: w.id };
  for (const field of Object.keys(spec.fields)) values[field] = toSqlValue(spec, field, data[field]);
  if (spec.stamps.creator) values[spec.stamps.creator] = uid;
  if (spec.stamps.updater) values[spec.stamps.updater] = uid;

  const cols = Object.keys(values).map((f) => `"${toColumn(f)}"`);
  const params = cols.map((_, i) => `$${i + 1}`);
  const result = await client.query(
    `INSERT INTO "${w.collection}" (${cols.join(', ')}) VALUES (${params.join(', ')}) ON CONFLICT ("id") DO NOTHING`,
    Object.values(values),
  );
  // Granting admin to someone who already has it changes nothing.
  if (result.rowCount === 0 && w.collection !== 'admins') {
    throw new ApiError(409, 'That record already exists. Refresh and try again.');
  }
}

async function updateRecord(client: pg.PoolClient, access: Access, w: Write, spec: CollectionSpec) {
  const found = await client.query(`SELECT * FROM "${w.collection}" WHERE "id" = $1 FOR UPDATE`, [w.id]);
  if (found.rows.length === 0) {
    throw isStaffOrAdmin(access) ? new ApiError(404, 'That record no longer exists.') : denied();
  }
  const existing = fromRow(spec, found.rows[0]);
  const merged: Row = {};
  for (const field of Object.keys(spec.fields)) merged[field] = existing[field];
  Object.assign(merged, w.data);

  const changed = Object.keys(w.data).filter(
    (f) => !isDeepStrictEqual(w.data[f] ?? '', existing[f] ?? ''),
  );
  if (!canUpdate(access, spec, w.id, existing, changed)) throw denied();
  if (spec.updatable && !changed.every((f) => spec.updatable!.includes(f))) throw denied();
  assertValid(spec, merged);
  if (
    w.collection === 'staff_users' &&
    w.id === access.identity!.uid &&
    ((changed.includes('active') && !merged.active) ||
      (changed.includes('role') && merged.role !== 'admin'))
  ) {
    throw new ApiError(400, 'You cannot suspend or demote your own account. Ask another admin.');
  }

  const values: unknown[] = [w.id];
  const sets = Object.keys(w.data).map((field) => {
    values.push(toSqlValue(spec, field, w.data[field]));
    return `"${toColumn(field)}" = $${values.length}`;
  });
  if (spec.stamps.updater) {
    values.push(access.identity!.uid);
    sets.push(`"${toColumn(spec.stamps.updater)}" = $${values.length}`);
  }
  if (spec.stamps.updatedAt) sets.push('"updated_at" = now()');
  if (sets.length === 0) return;
  await client.query(`UPDATE "${w.collection}" SET ${sets.join(', ')} WHERE "id" = $1`, values);
}

async function deleteRecord(client: pg.PoolClient, access: Access, w: Write, spec: CollectionSpec) {
  const own = access.identity!.uid === w.id;
  const allowed =
    spec.policy === 'audit'
      ? false
      : spec.policy === 'staff-request'
        ? own || access.isAdmin
        : w.collection === 'admins'
          ? access.isAdmin && !own // admins cannot lock themselves out
          : access.isAdmin;
  if (!allowed) throw denied();
  await client.query(`DELETE FROM "${w.collection}" WHERE "id" = $1`, [w.id]);
}

export function createDataRouter(options: {
  pool: pg.Pool | null;
  verifyToken: TokenVerifier;
  alerts?: FeedbackAlerts;
}) {
  const { pool, verifyToken, alerts } = options;
  const router = express.Router();

  // Tables are created on first use and retried after a failure, so a database
  // that is slow to start never takes the public site down with it.
  let schemaReady: Promise<void> | null = null;
  async function getPool(): Promise<pg.Pool> {
    if (!pool) throw new ApiError(503, 'The content database is not configured.');
    schemaReady ??= ensureSchema(pool);
    try {
      await schemaReady;
    } catch (err) {
      schemaReady = null;
      console.error('Could not prepare the database:', err instanceof Error ? err.message : err);
      throw new ApiError(503, 'The content database is temporarily unavailable.');
    }
    return pool;
  }

  async function getAccess(db: pg.Pool, req: Request): Promise<Access> {
    const token = /^Bearer (.+)$/.exec(req.headers.authorization ?? '')?.[1];
    if (!token) return ANONYMOUS;
    let identity;
    try {
      identity = await verifyToken(token);
    } catch {
      throw new ApiError(401, 'Your sign-in has expired. Please sign in again.');
    }
    return loadAccess(db, identity);
  }

  router.use((_req, res, next) => {
    res.set('Cache-Control', 'no-store');
    next();
  });

  router.get('/me', async (req, res, next) => {
    try {
      const db = await getPool();
      const access = await getAccess(db, req);
      if (!access.verified) throw denied();
      const spec = getCollection('staff_users')!;
      const found = await db.query('SELECT * FROM "staff_users" WHERE "id" = $1', [access.identity!.uid]);
      res.json({
        isAdmin: access.isAdmin,
        profile: found.rows[0] ? fromRow(spec, found.rows[0]) : null,
        ...(access.isAdmin ? { feedbackAlerts: alerts?.configured ?? false } : {}),
      });
    } catch (err) {
      next(err);
    }
  });

  // Published rows only, unless ?all=1 is sent by someone allowed to see everything.
  router.get('/:collection', async (req, res, next) => {
    try {
      const spec = getCollection(req.params.collection);
      if (!spec) throw new ApiError(404, 'Unknown collection');
      const db = await getPool();
      const all = req.query.all === '1';
      if (all) {
        const access = await getAccess(db, req);
        if (!(spec.listAll === 'admin' ? access.isAdmin : isStaffOrAdmin(access))) throw denied();
      } else if (!spec.publicWhere) {
        throw denied();
      }
      const limit = Math.min(MAX_ROWS, Math.max(1, Number.parseInt(String(req.query.limit), 10) || MAX_ROWS));
      const found = await db.query(
        `SELECT * FROM "${req.params.collection}" ${all ? '' : `WHERE ${spec.publicWhere}`} ORDER BY ${spec.orderBy} LIMIT $1`,
        [limit],
      );
      // Ids only, so the site can hide its built-in copy of an archived item.
      // Drafts stay private, and staff get the archived rows themselves.
      const archived =
        !all && spec.fields.status
          ? await db.query(`SELECT "id" FROM "${req.params.collection}" WHERE "status" = 'archived' ORDER BY "id"`)
          : null;
      res.json({
        records: found.rows.map((row) => fromRow(spec, row)),
        ...(archived ? { archivedIds: archived.rows.map((row) => row.id) } : {}),
      });
    } catch (err) {
      next(err);
    }
  });

  // Recent sends per visitor, kept in memory only: addresses are never stored.
  const recentSends = new Map<string, number[]>();
  function visitorSends(req: Request): number[] {
    const now = Date.now();
    for (const [key, times] of recentSends) {
      if (now - times[times.length - 1] > FEEDBACK_WINDOW_MS) recentSends.delete(key);
    }
    // Railway puts the visitor's address in X-Real-IP; the socket is its proxy.
    const visitor = (req.get('x-real-ip') || req.socket.remoteAddress || 'unknown').slice(0, 64);
    const times = (recentSends.get(visitor) ?? []).filter((t) => now - t < FEEDBACK_WINDOW_MS);
    if (times.length >= FEEDBACK_PER_VISITOR) throw new ApiError(429, 'Too many notes. Please try again later.');
    times.push(now);
    recentSends.set(visitor, times);
    return times;
  }

  // The only write open to the public. It can add a note, never read or change one.
  router.post('/feedback', async (req, res, next) => {
    try {
      const body = (req.body ?? {}) as Row;
      const spec = getCollection('page_feedback')!;
      const str = (value: unknown) => (typeof value === 'string' ? value.trim() : '');
      const contact = str(body.contact);
      const data: Row = {
        pageKey: str(body.pageKey),
        pageLabel: str(body.pageLabel),
        language: str(body.language),
        message: str(body.message),
        contact: contact || null,
        status: 'new',
      };
      assertValid(spec, data);
      if (contact && !contactHref(contact)) throw new ApiError(400, 'Enter an email address or a phone number.');
      const db = await getPool();
      const times = visitorSends(req);
      try {
        const recent = await db.query(
          `SELECT count(*)::int AS n FROM "page_feedback" WHERE "created_at" > now() - interval '1 hour'`,
        );
        if (recent.rows[0].n >= FEEDBACK_PER_HOUR) throw new ApiError(429, 'Too many notes. Please try again later.');
        const fields = Object.keys(data);
        await db.query(
          `INSERT INTO "page_feedback" ("id", ${fields.map((f) => `"${toColumn(f)}"`).join(', ')})
           VALUES ($1, ${fields.map((_, i) => `$${i + 2}`).join(', ')})`,
          [randomUUID(), ...Object.values(data)],
        );
      } catch (err) {
        times.pop(); // a note that was not saved does not count against the visitor
        throw err;
      }
      alerts?.noteArrived();
      res.status(201).json({ ok: true });
    } catch (err) {
      next(err);
    }
  });

  // Applies every write or none of them.
  router.post('/commit', async (req, res, next) => {
    try {
      const db = await getPool();
      const access = await getAccess(db, req);
      if (!access.verified) throw denied();
      const writes = parseWrites(req.body);
      const client = await db.connect();
      try {
        await client.query('BEGIN');
        for (const w of writes) {
          const spec = getCollection(w.collection)!;
          if (w.op === 'create') await createRecord(client, access, w, spec);
          else if (w.op === 'update') await updateRecord(client, access, w, spec);
          else await deleteRecord(client, access, w, spec);
        }
        await client.query('COMMIT');
      } catch (err) {
        await client.query('ROLLBACK').catch(() => {});
        throw err;
      } finally {
        client.release();
      }
      res.json({ ok: true });
    } catch (err) {
      next(err);
    }
  });

  router.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
    if (err instanceof ApiError) {
      res.status(err.status).json({ error: err.message });
      return;
    }
    console.error('Data API error:', err instanceof Error ? err.message : err);
    res.status(500).json({ error: 'The content database could not complete that request.' });
  });

  return router;
}

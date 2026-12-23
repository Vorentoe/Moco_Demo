/**
 * Runs against a real Postgres. Set TEST_DATABASE_URL to an empty, disposable
 * database: every table this app owns is dropped first.
 */
import assert from 'node:assert/strict';
import type { AddressInfo } from 'node:net';
import type { Server } from 'node:http';
import { after, before, test } from 'node:test';
import express from 'express';
import { createLocalJWKSet, exportJWK, generateKeyPair, SignJWT } from 'jose';
import { createFirebaseVerifier, type Identity } from '../server/auth.ts';
import { createDataRouter } from '../server/dataApi.ts';
import { createPool } from '../server/db.ts';
import { COLLECTIONS } from '../server/schema.ts';

const url = process.env.TEST_DATABASE_URL;
if (!url) throw new Error('Set TEST_DATABASE_URL to a disposable Postgres database.');

const pool = createPool(url);
const BOSS = 'shannon@govorentoe.com';
const people: Record<string, Identity> = {
  boss: { uid: 'boss', email: BOSS, emailVerified: true },
  spoof: { uid: 'spoof', email: BOSS, emailVerified: false },
  nobody: { uid: 'nobody', email: 'nobody@example.com', emailVerified: true },
  dotEditor: { uid: 'dotEditor', email: 'e@example.com', emailVerified: true },
  dotReviewer: { uid: 'dotReviewer', email: 'r@example.com', emailVerified: true },
  inactive: { uid: 'inactive', email: 'i@example.com', emailVerified: true },
};

let server: Server;
let alertCount = 0;
let base = '';

async function call(who: string | null, path: string, body?: unknown) {
  const res = await fetch(base + path, {
    method: body ? 'POST' : 'GET',
    headers: {
      ...(who ? { Authorization: `Bearer ${who}` } : {}),
      ...(body ? { 'Content-Type': 'application/json' } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  return { status: res.status, body: (await res.json()) as any };
}

const commit = (who: string | null, ...writes: unknown[]) => call(who, '/commit', { writes });
const create = (collection: string, id: string, data: object) => ({ op: 'create', collection, id, data });
const update = (collection: string, id: string, data: object) => ({ op: 'update', collection, id, data });
const remove = (collection: string, id: string) => ({ op: 'delete', collection, id });

const news = (over: object = {}) => ({
  departmentId: 'dot', title: 'Title', deck: 'Deck', body: ['One', 'Two'], category: 'Transit',
  date: 'Dec 2026', readTime: '2 min', department: 'DOT', featured: false, status: 'published',
  updatedByName: 'Tester', ...over,
});
const alert = (over: object = {}) => ({
  level: 'Notice', title: 'Snow', detail: 'Detail', effectiveDate: 'Dec 2026', actionText: 'More',
  targetSection: '#alerts', status: 'published', updatedByName: 'Tester', ...over,
});
const staff = (over: object) => ({
  email: 'x@example.com', displayName: 'X', role: 'editor', departmentId: 'dot', active: true, ...over,
});
const revision = {
  editorName: 'T', contentType: 'news', docId: 'n1', title: 'T', action: 'published',
};

before(async () => {
  for (const name of Object.keys(COLLECTIONS)) await pool.query(`DROP TABLE IF EXISTS "${name}"`);
  const app = express();
  app.use(express.json({ limit: '256kb' }));
  app.use(createDataRouter({
    pool,
    verifyToken: async (token) => {
      if (!people[token]) throw new Error('bad token');
      return people[token];
    },
    alerts: { configured: true, noteArrived: () => { alertCount += 1; } },
  }));
  server = app.listen(0, '127.0.0.1');
  await new Promise((r) => server.once('listening', r));
  base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;

  const setup = await commit('boss',
    create('staff_users', 'dotEditor', staff({})),
    create('staff_users', 'dotReviewer', staff({ role: 'reviewer' })),
    create('staff_users', 'inactive', staff({ active: false })),
    create('cms_news', 'n1', news()),
    create('cms_news', 'draft1', news({ status: 'draft' })),
    create('cms_news', 'old', news({ status: 'archived' })),
    create('cms_news', 'hhs1', news({ departmentId: 'dhhs' })),
    create('cms_revisions', 'rev-1', revision),
  );
  assert.equal(setup.status, 200, JSON.stringify(setup.body));
});

after(async () => {
  server?.close();
  await pool.end();
});

test('1. the public sees published records only', async () => {
  const pub = await call(null, '/cms_news');
  assert.deepEqual(pub.body.records.map((r: any) => r.id).sort(), ['hhs1', 'n1']);
  for (const who of [null, 'nobody', 'spoof', 'inactive']) {
    assert.equal((await call(who, '/cms_news?all=1')).status, 403, String(who));
  }
  assert.equal((await call('dotReviewer', '/cms_news?all=1')).body.records.length, 4);
});

test('2. an unverified email is not an admin', async () => {
  const grant = create('admins', 'spoof', { email: BOSS, displayName: 'S' });
  assert.equal((await commit('spoof', grant)).status, 403);
  assert.equal((await call('spoof', '/me')).status, 403);
});

test('3. nobody can give themselves a role', async () => {
  assert.equal((await commit('nobody', create('staff_users', 'nobody', staff({ role: 'admin' })))).status, 403);
  assert.equal((await commit('dotEditor', update('staff_users', 'dotEditor', { role: 'admin' }))).status, 403);
  assert.equal((await commit('dotEditor', create('admins', 'dotEditor', { email: 'e@x.co', displayName: 'E' }))).status, 403);
});

test('4. staff details are visible to admins only', async () => {
  for (const c of ['staff_users', 'staff_requests', 'admins']) {
    assert.equal((await call(null, `/${c}`)).status, 403);
    assert.equal((await call('dotEditor', `/${c}?all=1`)).status, 403);
    assert.equal((await call('boss', `/${c}?all=1`)).status, 200);
  }
  assert.equal((await call(null, '/cms_revisions')).status, 403);
});

test('5-7. extra fields, authorship and timestamps cannot be supplied', async () => {
  for (const extra of [{ isApprovedByCouncil: true }, { authorId: 'x' }, { createdAt: '2020-01-01' }, { updatedBy: 'x' }]) {
    assert.equal((await commit('dotEditor', create('cms_news', 'x1', news(extra)))).status, 400);
    for (const who of ['dotEditor', 'boss']) {
      assert.equal((await commit(who, update('cms_news', 'n1', extra))).status, 400);
    }
  }
});

test('8. editors cannot touch another department', async () => {
  assert.equal((await commit('dotEditor', update('cms_news', 'hhs1', { title: 'No' }))).status, 403);
  assert.equal((await commit('dotEditor', create('cms_news', 'x2', news({ departmentId: 'dhhs' })))).status, 403);
  assert.equal((await commit('dotEditor', update('cms_news', 'n1', { departmentId: 'dhhs' }))).status, 403);
  assert.equal((await commit('dotEditor', create('cms_alerts', 'a1', alert()))).status, 403);
});

test('9-10. bad ids and oversized or malformed values are rejected', async () => {
  for (const id of ['a'.repeat(180), 'has space', 'a/b', '', 'x";DROP TABLE admins;--']) {
    assert.equal((await commit('boss', create('cms_news', id, news()))).status, 400, id);
  }
  const bad = [
    { title: 'x'.repeat(5000) }, { status: 'live' }, { imageUrl: 'http://x' }, { body: [1] },
    { expiresAt: 'soon' }, { featured: 'yes' }, { title: null }, { title: 'a\u0000b' },
  ];
  for (const b of bad) {
    assert.equal((await commit('boss', update('cms_news', 'n1', b))).status, 400, JSON.stringify(b));
  }
  assert.equal((await commit('boss', create('pg_user', 'x', {}))).status, 400);
  assert.equal((await call('boss', '/pg_user?all=1')).status, 404);
  assert.equal((await call('boss', '/constructor?all=1')).status, 404);
});

test('11. the audit log is append-only', async () => {
  assert.equal((await commit('boss', update('cms_revisions', 'rev-1', { title: 'Z' }))).status, 403);
  assert.equal((await commit('boss', remove('cms_revisions', 'rev-1'))).status, 403);
  assert.equal((await commit('nobody', create('cms_revisions', 'rev-2', revision))).status, 403);
  assert.equal((await commit('dotReviewer', create('cms_revisions', 'rev-2', revision))).status, 200);
  const rows = (await call('boss', '/cms_revisions?all=1')).body.records;
  assert.equal(rows.find((r: any) => r.id === 'rev-2').editorUid, 'dotReviewer');
});

test('12. only admins can reopen archived content', async () => {
  assert.equal((await commit('dotEditor', update('cms_news', 'old', { status: 'published' }))).status, 403);
  assert.equal((await commit('boss', update('cms_news', 'old', { status: 'published' }))).status, 200);
  await commit('boss', update('cms_news', 'old', { status: 'archived' }));
});

test('archiving tells the public the id only, and restoring brings the record back', async () => {
  const ids = (res: any) => res.body.records.map((r: any) => r.id);
  await commit('boss',
    create('cms_news', 'arch-1', news({ title: 'Archived secret' })),
    create('cms_news', 'arch-draft', news({ status: 'draft', title: 'Draft secret' })),
    create('cms_news', 'arch-review', news({ status: 'review', title: 'Review secret' })));
  let pub = await call(null, '/cms_news');
  assert.ok(ids(pub).includes('arch-1'));
  assert.ok(!pub.body.archivedIds.includes('arch-1'));

  await commit('boss', update('cms_news', 'arch-1', { status: 'archived' }));
  pub = await call(null, '/cms_news');
  assert.ok(!ids(pub).includes('arch-1'));
  assert.deepEqual(pub.body.archivedIds, ['arch-1', 'old']);
  assert.doesNotMatch(JSON.stringify(pub.body), /secret|arch-draft|arch-review|draft1/);

  const all = await call('dotReviewer', '/cms_news?all=1');
  assert.equal(all.body.records.find((r: any) => r.id === 'arch-1').title, 'Archived secret');

  await commit('boss', update('cms_news', 'arch-1', { status: 'published' }));
  pub = await call(null, '/cms_news');
  assert.ok(ids(pub).includes('arch-1'));
  assert.deepEqual(pub.body.archivedIds, ['old']);

  assert.equal((await call(null, '/cms_redirects')).body.archivedIds, undefined);
  await commit('boss', ...['arch-1', 'arch-draft', 'arch-review'].map((id) => remove('cms_news', id)));
});

test('editors edit, reviewers change status only, admins delete', async () => {
  assert.equal((await commit('dotEditor', update('cms_news', 'n1', { title: 'Edited' }))).status, 200);
  // The form resends every field, so unchanged ones must not count as edits.
  const current = news({ title: 'Edited', imageUrl: '', reviewDueDate: '' });
  assert.equal((await commit('dotReviewer', update('cms_news', 'n1', { ...current, departmentId: 'dot', status: 'review' }))).status, 200);
  assert.equal((await commit('dotReviewer', update('cms_news', 'n1', { title: 'No' }))).status, 403);
  assert.equal((await commit('dotEditor', remove('cms_news', 'n1'))).status, 403);
  const row = (await call('boss', '/cms_news?all=1')).body.records.find((r: any) => r.id === 'n1');
  assert.equal(row.title, 'Edited');
  assert.equal(row.authorId, 'boss');
  assert.equal(row.updatedBy, 'dotReviewer');
  assert.deepEqual(row.body, ['One', 'Two']);
  assert.ok(row.updatedAt > row.createdAt);
});

test('a failed write undoes the whole batch', async () => {
  const res = await commit('boss', create('cms_alerts', 'keep', alert()), create('cms_alerts', 'bad', alert({ level: 'X' })));
  assert.equal(res.status, 400);
  assert.equal((await call(null, '/cms_alerts')).body.records.length, 0);
  await commit('boss', create('cms_alerts', 'keep', alert()));
  assert.equal((await commit('boss', create('cms_alerts', 'keep', alert()))).status, 409);
});

test('staff request, approval and access', async () => {
  const request = { displayName: 'N', requestedDepartmentId: 'dot', reason: 'Please', status: 'pending', email: BOSS };
  assert.equal((await commit('nobody', create('staff_requests', 'someoneElse', request))).status, 403);
  assert.equal((await commit('nobody', create('staff_requests', 'nobody', { ...request, status: 'approved' }))).status, 403);
  assert.equal((await commit('nobody', create('staff_requests', 'nobody', request))).status, 200);
  const [row] = (await call('boss', '/staff_requests?all=1')).body.records;
  assert.equal(row.email, 'nobody@example.com', 'email comes from the sign-in, not the form');
  assert.equal((await commit('nobody', update('staff_requests', 'nobody', { status: 'approved' }))).status, 403);
  const admin = create('admins', 'nobody', { email: 'nobody@example.com', displayName: 'N' });
  const ok = await commit('boss', create('staff_users', 'nobody', staff({ role: 'admin' })), admin,
    update('staff_requests', 'nobody', { status: 'approved' }));
  assert.equal(ok.status, 200);
  assert.equal((await call('nobody', '/me')).body.isAdmin, true);
  assert.equal((await commit('boss', admin)).status, 200, 'granting twice is harmless');
  assert.equal((await commit('nobody', remove('admins', 'nobody'))).status, 403);
});

test('deactivated, demoted and removed admins lose admin rights', async () => {
  people.exAdmin = { uid: 'exAdmin', email: 'ex@example.com', emailVerified: true };
  const isAdmin = async () => (await call('exAdmin', '/me')).body.isAdmin;
  const grant = create('admins', 'exAdmin', { email: 'ex@example.com', displayName: 'Ex' });
  await commit('boss', create('staff_users', 'exAdmin', staff({ role: 'admin', departmentId: 'ALL' })), grant);
  assert.equal(await isAdmin(), true);

  await commit('boss', update('staff_users', 'exAdmin', { active: false }));
  assert.equal(await isAdmin(), false);
  assert.equal((await call('exAdmin', '/staff_users?all=1')).status, 403);
  assert.equal((await call('exAdmin', '/cms_news?all=1')).status, 403);
  assert.equal((await commit('exAdmin', update('staff_users', 'exAdmin', { active: true }))).status, 403);

  await commit('boss', update('staff_users', 'exAdmin', { active: true, role: 'editor', departmentId: 'dot' }));
  assert.equal(await isAdmin(), false);
  assert.equal((await commit('exAdmin', create('cms_alerts', 'ex', alert()))).status, 403);
  assert.equal((await commit('exAdmin', update('cms_news', 'n1', { deck: 'Still an editor' }))).status, 200);

  await commit('boss', update('staff_users', 'exAdmin', { role: 'admin' }));
  assert.equal(await isAdmin(), true, 'reinstating works');

  for (const change of [{ active: false }, { role: 'editor' }]) {
    const res = await commit('exAdmin', update('staff_users', 'exAdmin', change));
    assert.equal(res.status, 400, 'admins cannot lock themselves out');
  }
  assert.equal((await commit('exAdmin', update('staff_users', 'exAdmin', { displayName: 'Me' }))).status, 200);

  await commit('boss', remove('staff_users', 'exAdmin'), remove('admins', 'exAdmin'));
  assert.equal(await isAdmin(), false);
});

test('bad tokens are refused, and no database means 503', async () => {
  assert.equal((await call('garbage', '/cms_news?all=1')).status, 401);
  const app = express().use(createDataRouter({ pool: null, verifyToken: async () => people.boss }));
  const s = app.listen(0, '127.0.0.1');
  await new Promise((r) => s.once('listening', r));
  const res = await fetch(`http://127.0.0.1:${(s.address() as AddressInfo).port}/cms_news`);
  s.close();
  assert.equal(res.status, 503);
});

test('sign-in tokens must be signed for this Firebase project', async () => {
  const good = await generateKeyPair('RS256');
  const other = await generateKeyPair('RS256');
  const jwk = { ...(await exportJWK(good.publicKey)), kid: 'k', alg: 'RS256' };
  const verify = createFirebaseVerifier('proj', createLocalJWKSet({ keys: [jwk] }));
  const sign = (key: CryptoKey, aud = 'proj', exp = '1h') =>
    new SignJWT({ email: 'a@b.co', email_verified: true })
      .setProtectedHeader({ alg: 'RS256', kid: 'k' }).setSubject('u1').setIssuedAt()
      .setIssuer(`https://securetoken.google.com/${aud}`).setAudience(aud).setExpirationTime(exp).sign(key);
  assert.deepEqual(await verify(await sign(good.privateKey)), { uid: 'u1', email: 'a@b.co', emailVerified: true });
  await assert.rejects(async () => verify(await sign(other.privateKey)));
  await assert.rejects(async () => verify(await sign(good.privateKey, 'another')));
  await assert.rejects(async () => verify(await sign(good.privateKey, 'proj', '-1h')));
});

test('residents can send feedback, and only admins can read or manage it', async () => {
  people.stranger = { uid: 'stranger', email: 's@example.com', emailVerified: true };
  people.central = { uid: 'central', email: 'c@example.com', emailVerified: true };
  // Someone who edits for every department is still not an admin.
  assert.equal((await commit('boss', create('staff_users', 'central', staff({ departmentId: 'ALL' })))).status, 200);
  const note = {
    pageKey: 'transit', pageLabel: 'Transit', language: 'en',
    message: 'The bus map link is broken', contact: 'resident@example.com',
  };
  const send = async (body: object, ip: string) => {
    const res = await fetch(`${base}/feedback`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-Real-IP': ip },
      body: JSON.stringify(body),
    });
    return res.status;
  };
  // Extra fields are ignored, so nobody can preset the status or a staff note.
  assert.equal(await send({ ...note, status: 'done', staffNote: 'x' }, 'a'), 201);
  assert.equal(await send({ ...note, contact: '' }, 'a'), 201);
  for (const bad of [{ message: ' ' }, { message: 'x'.repeat(1001) }, { contact: 'call me' }, { language: 'xx' }, { message: 5 }]) {
    assert.equal(await send({ ...note, ...bad }, 'a'), 400, JSON.stringify(bad));
  }

  for (const who of [null, 'stranger', 'central', 'spoof', 'dotEditor', 'dotReviewer', 'inactive']) {
    assert.equal((await call(who, '/page_feedback?all=1')).status, 403, String(who));
    assert.equal((await call(who, '/page_feedback')).status, 403, String(who));
  }
  assert.equal(alertCount, 2, 'staff are told about saved notes only');
  assert.equal((await call('boss', '/me')).body.feedbackAlerts, true);
  assert.equal((await call('central', '/me')).body.feedbackAlerts, undefined);
  const { records } = (await call('boss', '/page_feedback?all=1')).body;
  assert.equal(records.length, 2);
  const first = records.find((r: any) => r.contact);
  assert.equal(first.status, 'new');
  assert.equal(first.staffNote, undefined);

  const change = { status: 'done', staffNote: 'Fixed the link', handledByName: 'Boss' };
  for (const who of ['stranger', 'central', 'dotEditor']) {
    assert.equal((await commit(who, update('page_feedback', first.id, change))).status, 403);
    assert.equal((await commit(who, remove('page_feedback', first.id))).status, 403);
  }
  assert.equal((await commit('boss', update('page_feedback', first.id, { message: 'edited' }))).status, 403);
  assert.equal((await commit('boss', create('page_feedback', 'x', { ...note, status: 'new' }))).status, 403);
  assert.equal((await commit('boss', update('page_feedback', first.id, change))).status, 200);
  const after = (await call('boss', '/page_feedback?all=1')).body.records;
  assert.equal(after[1].id, first.id, 'finished notes come last');
  assert.equal((await commit('boss', remove('page_feedback', first.id))).status, 200);
});

test('feedback is limited per visitor and overall', async () => {
  const send = async (ip: string) =>
    (await fetch(`${base}/feedback`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-Real-IP': ip },
      body: JSON.stringify({ pageKey: 'home', pageLabel: 'Home', language: 'es', message: 'Hola', contact: '' }),
    })).status;
  const mine = [];
  for (let i = 0; i < 6; i++) mine.push(await send('b'));
  assert.deepEqual(mine, [201, 201, 201, 201, 201, 429]);
  assert.equal(await send('c'), 201);
  await pool.query(
    `INSERT INTO "page_feedback" ("id", "page_key", "page_label", "language", "message", "status")
     SELECT 'bulk-' || i, 'home', 'Home', 'en', 'bulk', 'new' FROM generate_series(1, 100) i`,
  );
  assert.equal(await send('d'), 429);
});

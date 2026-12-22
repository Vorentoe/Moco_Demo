import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';
import { test } from 'node:test';
import type { CMSContentStore, CMSMeta } from '../src/types/cms.ts';

const FIREBASE_STUB = `data:text/javascript,${encodeURIComponent(`
  export const auth = { currentUser: null };
  export const OperationType = {};
  export function handleDataError(err) { throw err; }
`)}`;

// The app's files import images and leave off ".ts", which only Vite understands.
registerHooks({
  resolve(specifier, context, next) {
    if (specifier.endsWith('/firebase')) return { url: FIREBASE_STUB, shortCircuit: true };
    if (specifier.endsWith('.jpg')) {
      return { url: 'data:text/javascript,export default ""', shortCircuit: true };
    }
    const isBareRelative = specifier.startsWith('.') && !/\.\w+$/.test(specifier);
    return next(isBareRelative ? `${specifier}.ts` : specifier, context);
  },
});
const { loadPortalCMSContent } = await import('../src/services/cmsData.ts');
const { isPublished } = await import('../src/types/cms.ts');

const KINDS = ['alerts', 'news', 'events', 'services', 'documents'] as const;
const meta: CMSMeta = { status: 'published', updatedAt: '', updatedBy: '' };
const builtIn = (id: string) => ({ id, title: 'Built-in', name: 'Built-in', meta });
const defaults = Object.fromEntries(
  [...KINDS, 'departments', 'hubMedia', 'pageLayouts', 'revisions'].map((kind) => [
    kind,
    kind === 'revisions' ? [] : [builtIn('one'), builtIn('two')],
  ]),
) as unknown as CMSContentStore;

/** Loads the site's content with the data API answering `body` for every collection. */
async function load(body: object, { staff = false, status = 200 } = {}) {
  const realFetch = globalThis.fetch;
  globalThis.fetch = async (url) => {
    const isRevisions = String(url).includes('/cms_revisions');
    return new Response(JSON.stringify(isRevisions ? { records: [] } : body), { status });
  };
  try {
    return (await loadPortalCMSContent(defaults, staff)).store;
  } finally {
    globalThis.fetch = realFetch;
  }
}
const shown = (store: CMSContentStore, kind: (typeof KINDS)[number]) =>
  (store[kind] as { id: string; meta?: CMSMeta }[]).filter(isPublished).map((item) => item.id);

test('an archived built-in item is hidden from the public', async () => {
  const store = await load({ records: [], archivedIds: ['one'] });
  for (const kind of KINDS) assert.deepEqual(shown(store, kind), ['two'], kind);
});

test('a restored item shows again, with its stored text', async () => {
  const store = await load({
    records: [{ id: 'one', title: 'Stored', status: 'published' }],
    archivedIds: [],
  });
  for (const kind of KINDS) assert.deepEqual(shown(store, kind), ['one', 'two'], kind);
  assert.equal(store.news[0].title, 'Stored');
});

test('built-in content still shows when the server sends no archived ids or has no records', async () => {
  for (const body of [{ records: [] }, { records: [], archivedIds: [] }]) {
    const store = await load(body);
    for (const kind of KINDS) assert.deepEqual(shown(store, kind), ['one', 'two'], kind);
  }
});

test('a failed database rejects, so the page keeps its built-in content', async () => {
  await assert.rejects(load({ error: 'down' }, { status: 503 }), /down/);
});

test('staff still get the archived row, marked as archived', async () => {
  const store = await load(
    { records: [{ id: 'one', title: 'Stored', status: 'archived' }] },
    { staff: true },
  );
  assert.equal(store.news.find((n) => n.id === 'one')?.meta?.status, 'archived');
  assert.deepEqual(shown(store, 'news'), ['two']);
});

test('archived departments stay, because pages across the site link to them', async () => {
  const store = await load({ records: [], archivedIds: ['one'] });
  assert.deepEqual(store.departments.map((d) => d.id), ['one', 'two']);
});

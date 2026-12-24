import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import express from 'express';
import type { AddressInfo } from 'node:net';
import type pg from 'pg';
import { buildRules, createRedirects, findRedirect } from '../server/redirects.ts';
import { DEPARTMENT_IDS } from '../src/data/departmentIds.ts';
import { LEGACY_REDIRECTS } from '../src/data/legacyRedirects.ts';
import { RESIDENT_COLLECTIONS, RESIDENT_PAGES, RESIDENT_PATHS } from '../src/data/residentPages.ts';
import { isPagePath, locationToRoute, routeToPath, toRoute } from '../src/lib/routes.ts';

const at = (address: string) => locationToRoute(new URL(address, 'https://example.test'));
const rule = (legacyPath: string, targetRoute: string, statusCode = 301) => ({ legacyPath, targetRoute, statusCode });

test('every route key has an address that leads back to it', () => {
  const routes = [
    '#top', '#services', '#schedule', '#departments', '#mc311', '#housing', '#hhs', '#business',
    '#government-hub', '#alerts', '#transit', '#parks-rec', '#voting', '#news-events', '#staff-cms',
    '#search', '#search?q=rent%20help&type=document', '#housing/rent', '#hhs/finder',
    '#department/dot', '#news-events/news-1', '#service/property-tax',
    ...[...RESIDENT_PATHS].map((p) => `#${p}`),
  ];
  for (const route of routes) assert.equal(at(routeToPath(route)), route);
});

test('pages have plain addresses', () => {
  assert.equal(routeToPath('#housing'), '/housing');
  assert.equal(routeToPath('#hhs'), '/health');
  assert.equal(routeToPath('#housing/rent'), '/housing#rent');
  assert.equal(routeToPath('#department/dot'), '/departments/dot');
  assert.equal(routeToPath('#schedule'), '/#schedule');
  assert.equal(routeToPath('https://example.com/a#b'), 'https://example.com/a#b');
});

test('old hash links still open the right page, from any page', () => {
  assert.equal(at('/#housing'), '#housing');
  assert.equal(at('/transit#department/dot'), '#department/dot');
  assert.equal(at('/#search?q=trash'), '#search?q=trash');
});

test('in-page links stay on the page', () => {
  assert.equal(at('/transit#main-content'), '#transit');
  assert.equal(at('/ride-on/routes/1#main-content'), '#/ride-on/routes/1');
});

test('unknown addresses are not found', () => {
  for (const path of ['/nope', '/housing/nope', '/ride-on/routes/9999', '/departments/', '/departments/a/b', '/#/nope']) {
    assert.equal(at(path), '#not-found', path);
  }
  assert.equal(isPagePath('/housing'), true);
});

test('only departments with a page have an address', () => {
  const source = readFileSync(new URL('../src/data/departmentDetails.ts', import.meta.url), 'utf8');
  const ids = [...source.matchAll(/^    id: '([^']+)',$/gm)].map((m) => m[1]);
  assert.deepEqual([...DEPARTMENT_IDS].sort(), ids.sort());
  assert.equal(isPagePath('/departments/dot'), true);
  assert.equal(isPagePath('/departments/nope'), false);
  assert.deepEqual(findRedirect('/departments/DOT', buildRules()), { status: 301, location: '/departments/dot' });
});

test('staff may enter an address or a route key', () => {
  assert.equal(toRoute('/housing#rent'), '#housing/rent');
  assert.equal(toRoute('#housing'), '#housing');
  assert.equal(toRoute('//evil.example'), '//evil.example');
});

test('built-in redirects all lead to a real page', () => {
  const rules = buildRules();
  for (const { legacyPath } of LEGACY_REDIRECTS) {
    const found = findRedirect(legacyPath, rules);
    assert.equal(found?.status, 301, legacyPath);
    assert.ok(isPagePath(found!.location!.split('#')[0]), found?.location);
  }
});

test('redirects ignore case, trailing slashes and index files', () => {
  const rules = buildRules();
  for (const path of ['/DHCA/Housing/LandlordTenant', '/dhca/housing/landlordtenant/', '/DHCA/housing/landlordtenant/index.html']) {
    assert.deepEqual(findRedirect(path, rules), { status: 301, location: '/housing' }, path);
  }
  assert.deepEqual(findRedirect('/Housing/', rules), { status: 301, location: '/housing' });
});

test('staff rules work, and cannot hide a page, loop or send people somewhere unsafe', () => {
  const rules = buildRules([
    rule('/housing', '#hhs'),
    rule('/loop', '/loop'),
    rule('/evil', '//evil.example'),
    rule('/evil2', 'javascript:alert(1)'),
    rule('/evil3', '/\\evil.example'),
    rule('/gone', '#services', 410),
    rule('/temp', '#alerts', 302),
    rule('https://www.montgomerycountymd.gov/full/address.html', '#transit'),
    rule('/sws/collection', '#mc311'),
  ]);
  for (const path of ['/housing', '/loop', '/evil', '/evil2', '/evil3', '/unknown']) {
    assert.equal(findRedirect(path, rules), null, path);
  }
  assert.deepEqual(findRedirect('/gone', rules), { status: 410 });
  assert.deepEqual(findRedirect('/temp', rules), { status: 302, location: '/alerts' });
  assert.deepEqual(findRedirect('/full/address.html', rules), { status: 301, location: '/transit' });
  assert.deepEqual(findRedirect('/sws/collection', rules), { status: 301, location: '/mc311' });
});

test('the server sends stored redirects and keeps working when the database fails', async () => {
  let fail = false;
  const pool = {
    query: async () => {
      if (fail) throw new Error('down');
      return { rows: [{ legacy_path: '/old', target_route: '#transit', status_code: 301 }] };
    },
  } as unknown as pg.Pool;
  const ask = async (path: string, db: pg.Pool | null, method = 'GET') => {
    const app = express();
    app.use(createRedirects(db));
    app.use((_req, res) => void res.send('page'));
    // Not every address: another local app could hold the same port on 127.0.0.1 and answer instead.
    const server = app.listen(0, '127.0.0.1');
    await new Promise((r) => server.once('listening', r));
    try {
      const { port } = server.address() as AddressInfo;
      const res = await fetch(`http://127.0.0.1:${port}${path}`, { redirect: 'manual', method });
      return [res.status, res.headers.get('location')];
    } finally {
      server.close();
    }
  };
  assert.deepEqual(await ask('/old?x=1', pool), [301, '/transit']);
  assert.deepEqual(await ask('/old', pool, 'POST'), [200, null]);
  assert.deepEqual(await ask('/housing', pool), [200, null]);
  fail = true;
  assert.deepEqual(await ask('/old', pool), [200, null]);
  assert.deepEqual(await ask('/sws/collection', pool), [301, '/#schedule']);
  assert.deepEqual(await ask('/sws/collection', null), [301, '/#schedule']);
});

test('resident pages are complete and sit under their collection', () => {
  assert.equal(RESIDENT_PATHS.size, RESIDENT_COLLECTIONS.length + RESIDENT_PAGES.length + 2); // and the holiday and report pages
  for (const page of RESIDENT_PAGES) {
    if (page.kind === 'guide') {
      if (page.hub) assert.ok(isPagePath(routeToPath(page.hub.to)), page.path);
    } else {
      const parent = RESIDENT_COLLECTIONS.find((c) => c.kind === page.kind);
      assert.ok(parent && page.path.startsWith(`${parent.path}/`), page.path);
    }
    const sections = page.kind === 'guide' ? page.sections : [];
    const links = [page.action, page.costLink, ...(page.links ?? []), ...sections.flatMap((s) => s.links ?? [])];
    for (const link of links) {
      if (link?.url.startsWith('/')) assert.ok(isPagePath(link.url.split('#')[0]), `${page.path}: ${link.url}`);
    }
    assert.match(page.checkedOn, /^\d{4}-\d{2}-\d{2}$/);
    assert.match(page.sourceUrl, /^https:\/\/www\.montgomerycountymd\.gov\//);
  }
});

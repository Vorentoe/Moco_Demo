import assert from 'node:assert/strict';
import { test } from 'node:test';
import { lookUpPlace } from '../server/collectionDay.ts';
import { MC311_ALL_SERVICES_URL, ONLINE_REQUEST_GROUPS, REPORT_PROBLEMS, STATE_ROADS } from '../src/data/mc311Requests.ts';
import { REPORT_PAGE } from '../src/data/residentPages.ts';
import { hasToolText } from '../src/data/toolTranslations.ts';
import { isPagePath } from '../src/lib/routes.ts';
import { reportText } from '../src/utils/reportText.ts';

function county(addresses: string[], area = 'MONTGOMERY COUNTY') {
  const calls: string[] = [];
  const impl = (async (url: string) => {
    calls.push(url);
    return url.includes('GeocodeServer')
      ? Response.json({ candidates: addresses.map((address) => ({ address, score: 100, location: { x: -77, y: 39 } })) })
      : Response.json({ features: [{ attributes: { AREA_NAME: area } }] });
  }) as unknown as typeof fetch;
  return { impl, calls };
}

test('finds addresses and corners, and names the town', async () => {
  assert.deepEqual(await lookUpPlace('Georgia Ave and Colesville Rd', county(['GEORGIA AVE & COLESVILLE RD, 20910']).impl), {
    status: 'found', address: 'GEORGIA AVE & COLESVILLE RD, 20910', town: null,
  });
  assert.deepEqual(await lookUpPlace('1 Columbia Ave', county(['1 COLUMBIA AVE, TAKOMA PARK, 20912'], 'TAKOMA PARK').impl), {
    status: 'found', address: '1 COLUMBIA AVE, TAKOMA PARK, 20912', town: 'City of Takoma Park',
  });
});

test('a street name alone is not a location', async () => {
  assert.deepEqual(await lookUpPlace('Rockville Pike', county(['ROCKVILLE PIKE, 20814', 'ROCKVILLE PIKE, 20852']).impl), {
    status: 'not_found',
  });
  const { impl, calls } = county([]);
  assert.equal((await lookUpPlace('20910', impl)).status, 'not_found');
  assert.equal(calls.length, 0);
});

test('asks which corner when several match', async () => {
  const options = ['A ST & B ST, 20910', 'A ST & B ST, 20850'];
  assert.deepEqual(await lookUpPlace('A St & B St', county(options).impl), { status: 'choose', options });
});

test('only missed pickups are phone only, and every other choice opens a listed county page', () => {
  assert.deepEqual(REPORT_PROBLEMS.filter((p) => !p.url).map((p) => p.id), ['missed-pickup']);
  const known = new Set([MC311_ALL_SERVICES_URL, ...ONLINE_REQUEST_GROUPS.flatMap((g) => g.links.map((l) => l.url))]);
  for (const p of REPORT_PROBLEMS) if (p.url) assert.ok(known.has(p.url), p.id);
});

test('the page has an address, and its data is translated', () => {
  assert.ok(isPagePath(REPORT_PAGE.path));
  for (const text of [REPORT_PAGE.title, REPORT_PAGE.summary, STATE_ROADS, ...REPORT_PROBLEMS.map((p) => p.label)]) {
    assert.ok(hasToolText(text), text);
  }
});

test('the copied report leaves out empty details', () => {
  assert.equal(reportText('Pothole', ' 1 A St ', ' '), 'Problem: Pothole\nLocation: 1 A St');
  assert.equal(reportText('Pothole', '1 A St', 'Deep'), 'Problem: Pothole\nLocation: 1 A St\nDetails: Deep');
});

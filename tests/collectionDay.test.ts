import assert from 'node:assert/strict';
import { test } from 'node:test';
import { lookUpCollection } from '../server/collectionDay.ts';
import type { Weekday } from '../src/types/county.ts';
import { countyToday, nextPickup } from '../src/utils/collectionSlide.ts';

const point = { x: -77.1, y: 39.02 };
const hit = (address: string, score = 100) => ({ address, score, location: point });

/** Stands in for the county map service. Days and areas are what each layer returns. */
function county(opts: { candidates?: object[]; recycling?: string[]; trash?: string[]; areas?: string[]; status?: number; error?: boolean }) {
  const calls: string[] = [];
  const impl = (async (url: string) => {
    calls.push(url);
    if (opts.status) return new Response('busy', { status: opts.status });
    if (opts.error) return Response.json({ error: { code: 500 } });
    const rows = (field: string, values: string[] = []) =>
      Response.json({ features: values.map((v) => ({ attributes: { [field]: v } })) });
    if (url.includes('GeocodeServer')) return Response.json({ candidates: opts.candidates ?? [] });
    if (url.includes('MapServer/3')) return rows('DAYS', opts.recycling);
    if (url.includes('MapServer/1')) return rows('DAYS', opts.trash);
    return rows('AREA_NAME', opts.areas ?? ['MONTGOMERY COUNTY']);
  }) as unknown as typeof fetch;
  return { impl, calls };
}

test('returns county days for one exact address', async () => {
  const { impl } = county({
    candidates: [hit('10111 PARKWOOD DR, BETHESDA, 20814'), hit('10111 PARKWOOD TER, BETHESDA, 20814', 95.9)],
    recycling: ['TUESDAY'], trash: ['TUESDAY'],
  });
  assert.deepEqual(await lookUpCollection('10111 Parkwood Dr', impl), {
    status: 'county', address: '10111 PARKWOOD DR, BETHESDA, 20814', recyclingDay: 'tuesday', trashDay: 'tuesday',
  });
});

test('leaves trash empty where only recycling is county-run', async () => {
  const { impl } = county({ candidates: [hit('1 A ST')], recycling: ['FRIDAY'] });
  const result = await lookUpCollection('1 A St', impl);
  assert.equal(result.status === 'county' && result.trashDay, null);
});

test('asks instead of guessing between addresses', async () => {
  const tied = county({ candidates: [hit('100 MAIN ST, DAMASCUS, 20872'), hit('100 MAIN ST, GAITHERSBURG, 20878')] });
  assert.deepEqual(await lookUpCollection('100 Main St', tied.impl), {
    status: 'choose', options: ['100 MAIN ST, DAMASCUS, 20872', '100 MAIN ST, GAITHERSBURG, 20878'],
  });
  const near = county({ candidates: [hit('10111 PARKWOOD DR', 91)] });
  assert.equal((await lookUpCollection('10111 Parkwod', near.impl)).status, 'choose');
});

test('treats one home listed under several place names as one address', async () => {
  const { impl } = county({
    candidates: [
      hit('16509 MONTECREST LN, GAITHERSBURG, 20878'), hit('16509 MONTECREST LN, DARNESTOWN, 20878'),
      hit('16509 MONTECREST LN, 20878'),
    ],
    recycling: ['FRIDAY'],
  });
  assert.equal((await lookUpCollection('16509 Montecrest Ln', impl)).status, 'county');
});

test('uses the address the resident picked', async () => {
  const { impl } = county({
    candidates: [hit('100 MAIN ST, DAMASCUS, 20872'), hit('100 MAIN ST, GAITHERSBURG, 20878')], recycling: ['MONDAY'],
  });
  const result = await lookUpCollection('100 MAIN ST, GAITHERSBURG, 20878', impl);
  assert.equal(result.status === 'county' && result.address, '100 MAIN ST, GAITHERSBURG, 20878');
});

test('sends town residents to their town', async () => {
  const { impl } = county({ candidates: [hit('1 A ST')], areas: ['ROCKVILLE'] });
  const result = await lookUpCollection('1 A St', impl);
  assert.equal(result.status === 'town' && result.town, 'City of Rockville');
});

test('needs a house number, and does not call the county without one', async () => {
  const { impl, calls } = county({});
  assert.equal((await lookUpCollection('Parkwood Dr', impl)).status, 'not_found');
  assert.equal((await lookUpCollection('20910', impl)).status, 'not_found');
  assert.equal(calls.length, 0);
});

test('fails rather than reporting no service when the county data is bad', async () => {
  const candidates = [hit('1 A ST')];
  await assert.rejects(lookUpCollection('1 A St', county({ status: 429 }).impl));
  await assert.rejects(lookUpCollection('1 A St', county({ error: true }).impl));
  await assert.rejects(lookUpCollection('1 A St', county({ candidates, recycling: ['MONDAY', 'FRIDAY'] }).impl));
});

// Dates copied from the county's published holiday slide tables, Monday to Friday.
const PUBLISHED: Record<string, string[]> = {
  '2026-12-21': ['12-21', '12-22', '12-23', '12-24', '12-26'],
  '2026-12-28': ['12-28', '12-29', '12-30', '12-31', '01-02'],
  '2027-01-18': ['01-19', '01-20', '01-21', '01-22', '01-23'],
  '2027-02-15': ['02-16', '02-17', '02-18', '02-19', '02-20'],
  '2027-05-31': ['06-01', '06-02', '06-03', '06-04', '06-05'],
  '2027-06-14': ['06-14', '06-15', '06-16', '06-17', '06-18'],
  '2027-07-05': ['07-05', '07-06', '07-07', '07-08', '07-09'],
  '2027-09-06': ['09-07', '09-08', '09-09', '09-10', '09-11'],
  // The county page labels November 10 "Thursday"; it is a Wednesday, before the holiday.
  '2027-11-08': ['11-08', '11-09', '11-10', '11-12', '11-13'],
  '2027-11-22': ['11-22', '11-23', '11-24', '11-26', '11-27'],
};
const DAYS: Weekday[] = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday'];

test('matches every published holiday week', () => {
  for (const [monday, dates] of Object.entries(PUBLISHED)) {
    assert.deepEqual(DAYS.map((d) => nextPickup(d, monday)?.date.slice(5)), dates, monday);
  }
});

test('rolls to next week after pickup, and stops where the schedule ends', () => {
  assert.deepEqual(nextPickup('friday', '2026-12-26'), { date: '2026-12-26', movedByHoliday: true });
  assert.equal(nextPickup('friday', '2026-12-27')?.date, '2027-01-02');
  assert.equal(nextPickup('monday', '2027-12-29'), null);
  assert.equal(countyToday(new Date('2026-12-23T03:00:00Z')), '2026-12-22');
});

import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { OFFICIAL_EVENT_LINKS, OFFICIAL_NEWS_LINKS } from '../src/data/officialLinks.ts';
import { isUpcomingEvent } from '../src/utils/upcomingEvents.ts';

// countyData.ts imports images, which node can't load, so read it as text.
const data = readFileSync(new URL('../src/data/countyData.ts', import.meta.url), 'utf8');

test('every built-in news item and event has a county source', () => {
  const ids = (prefix: string) =>
    [...data.matchAll(new RegExp(`id: '(${prefix}-[^']+)'`, 'g'))].map((m) => m[1]).sort();
  assert.deepEqual(ids('news'), Object.keys(OFFICIAL_NEWS_LINKS).sort());
  assert.deepEqual(ids('evt'), Object.keys(OFFICIAL_EVENT_LINKS).sort());
});

test('each event date matches its weekday', () => {
  const rows = [...data.matchAll(/dateDisplay: '(\w+), Jan (\d+)',\s+isoStart: '(\d{4})(\d{2})(\d{2})T/g)];
  assert.ok(rows.length > 0);
  for (const [, weekday, day, y, m, d] of rows) {
    const date = new Date(`${y}-${m}-${d}T12:00:00Z`);
    assert.equal(Number(day), Number(d));
    assert.equal(date.toLocaleDateString('en-US', { weekday: 'short', timeZone: 'UTC' }), weekday);
  }
});

test('events disappear when they end, in county time', () => {
  const event = { isoEnd: '20270112T193000' };
  assert.equal(isUpcomingEvent(event, new Date('2027-01-13T00:29:00Z')), true);
  assert.equal(isUpcomingEvent(event, new Date('2027-01-13T00:31:00Z')), false);
  assert.equal(isUpcomingEvent({ isoEnd: '2027-01-12T19:30' }, new Date('2027-01-13T00:31:00Z')), false);
  assert.equal(isUpcomingEvent({ isoEnd: 'to be announced' }), true);
});

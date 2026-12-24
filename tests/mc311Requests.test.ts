import assert from 'node:assert/strict';
import { test } from 'node:test';
import { isPagePath } from '../src/lib/routes.ts';
import { ONLINE_REQUEST_GROUPS, REQUEST_TOPICS, findRequestTopic } from '../src/data/mc311Requests.ts';

test('buttons and everyday searches reach the right topic', () => {
  const expected: Record<string, string> = {
    'Pothole or Sidewalk Repair': 'Potholes, roads and sidewalks',
    'ADA / ASL / Translation Accommodation': 'Interpreters and disability accommodations',
    'my trash was not collected': 'Missed trash or recycling pickup',
    'bulk trash': 'Bulk trash or scrap metal pickup',
    'streetlight is out': 'Streetlights, traffic signals and signs',
    'parking ticket': 'Parking and parking tickets',
    'no heat in my apartment': 'Rental housing and tenant rights',
    'dead deer on the road, animal': 'Animals and pets',
  };
  for (const [text, title] of Object.entries(expected)) assert.equal(findRequestTopic(text)?.title, title, text);
});

test('text about nothing listed has no topic', () => {
  for (const text of ['', 'General County Question', 'location', 'adapt', 'business hours']) {
    assert.equal(findRequestTopic(text), null, text);
  }
});

test('a department name is not guessed from its words', () => {
  assert.equal(findRequestTopic('Alcohol Beverage Services', true), null);
  assert.equal(findRequestTopic('Noise Complaint', true)?.title, 'Noise');
});

test('every link is on a county, state or known partner site, and names are used once', () => {
  const links = [...ONLINE_REQUEST_GROUPS.flatMap((g) => g.links), ...REQUEST_TOPICS.flatMap((t) => t.links ?? [])];
  for (const { label, url } of links) {
    if (url.startsWith('/')) {
      assert.ok(isPagePath(url), label);
      continue;
    }
    assert.match(url, /^(https:\/\/([\w-]+\.)*(montgomerycountymd\.gov|maryland\.gov|governmentjobs\.com|etimspayments\.com|aspendiscovery\.org|myvscloud\.com)\/|mailto:)/, label);
  }
  const names = REQUEST_TOPICS.flatMap((t) => t.names);
  assert.equal(new Set(names).size, names.length);
});

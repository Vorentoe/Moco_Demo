import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { findPrograms } from '../src/data/benefitLimits.ts';
import { hasToolText, TEXT_TABLES, TOOL_TEXT, toolTranslator } from '../src/data/toolTranslations.ts';

const placeholders = (text: string) => (text.match(/\{\w+\}/g) ?? []).sort();
/** Phone numbers and other figures that must survive translation. Times and dates are written differently. */
const numbers = (text: string) => (text.match(/\d{3}-\d{3}-\d{4}|\b[2-9]11\b|\$?580/g) ?? []).map((n) => n.replace('$', '')).sort();

test('every string has all three languages, the same placeholders and the same phone numbers', () => {
  for (const [english, translations] of Object.entries(TOOL_TEXT)) {
    assert.equal(translations.length, 3, english);
    for (const text of translations) {
      assert.ok(text.trim(), english);
      assert.deepEqual(placeholders(text), placeholders(english), english);
      assert.deepEqual(numbers(text), numbers(english), text);
    }
  }
});

test('no wording is listed in two tables', () => {
  const seen = new Map<string, string>();
  for (const [table, rows] of Object.entries(TEXT_TABLES)) {
    for (const english of Object.keys(rows)) {
      assert.equal(seen.get(english), undefined, `"${english}" is in ${seen.get(english)} and ${table}`);
      seen.set(english, table);
    }
  }
});

// These files import images, which node can't load, so read them as text.
const source = (path: string) => readFileSync(new URL(`../src/${path}`, import.meta.url), 'utf8');

test('built-in service cards on the topic pages are translated', () => {
  const services = source('data/countyData.ts').split('export const COUNTY_DEPARTMENTS')[0].split(/^  \{$/m);
  const field = (service: string, name: string) => service.match(new RegExp(`^    ${name}: '(.+)',$`, 'm'))?.[1];
  /** The page that shows each category, and the fields its cards use. */
  const shown: Record<string, string[]> = {
    transit: ['title', 'shortDesc', 'estimatedTime', 'fee'],
    parks: ['title', 'shortDesc', 'departmentName', 'fee'],
    business: ['title', 'shortDesc', 'categoryLabel', 'estimatedTime'],
    jobs: ['title', 'shortDesc', 'categoryLabel', 'estimatedTime'],
  };
  let count = 0;
  for (const service of services) {
    for (const name of shown[field(service, 'category') ?? ''] ?? []) {
      const text = field(service, name);
      assert.ok(text && hasToolText(text), `${field(service, 'id')} ${name}: ${text}`);
      count++;
    }
  }
  assert.ok(count >= 36, String(count));
});

test('the leadership offices on the government page are translated', () => {
  const offices = source('data/countyData.ts').split('export const LEADERSHIP_OFFICES')[1];
  const texts = [...offices.matchAll(/^    (?:role|summary): '(.+)',$/gm)].map((m) => m[1]);
  assert.equal(texts.length, 8);
  assert.deepEqual(texts.filter((text) => !hasToolText(text)), []);
});

test('built-in photo captions and descriptions on the topic pages are translated', () => {
  const texts = [...source('lib/countyMedia.ts').matchAll(/^    (?:defaultAlt|caption): '(.+)',$/gm)].map((m) => m[1]);
  assert.ok(texts.length > 15);
  // The home and alerts pages use these two, and handle them on their own.
  assert.deepEqual(texts.filter((text) => !hasToolText(text)), [
    'Montgomery County civic building and landscaped public plaza in Rockville.',
    'Planned schedules for county offices, Ride On, libraries, and trash pickup.',
  ]);
});

test('every benefits finder result is translated', () => {
  for (const isPregnant of [true, false]) {
    const programs = findPrograms({ size: 3, monthlyIncome: 0, hasChildUnder19: true, hasChildUnder5: true, isPregnant });
    assert.equal(programs.length, 4);
    for (const p of programs) {
      for (const text of [p.name, p.note, p.period, p.applyLabel, ...p.limits.map((l) => l.label)]) {
        assert.ok(TOOL_TEXT[text], text);
      }
    }
  }
});

test('fills in values', () => {
  assert.match(
    toolTranslator('es')('Most licensed rentals at least 23 years old are rent-stabilized. Right now their rent can go up by {cap}% at most.', { cap: 5.2 }),
    /5\.2%/,
  );
});

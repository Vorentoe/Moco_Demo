import assert from 'node:assert/strict';
import { test } from 'node:test';
import { TRANSLATIONS } from '../src/data/translations.ts';
import { pickupNotice } from '../src/utils/pickupNotice.ts';

const detail = (today: string, language: 'en' | 'es' = 'en') =>
  pickupNotice(TRANSLATIONS[language], language, today)?.detail;

test('names the holiday and the new pickup date', () => {
  assert.equal(
    detail('2026-12-23'),
    'Christmas Day: Friday pickup moves to Saturday, December 26. New Year’s Day: Friday pickup moves to Saturday, January 2.',
  );
  assert.match(detail('2026-12-23', 'es') ?? '', /Navidad.*sábado, 26 de diciembre/);
  assert.equal(
    detail('2027-01-16'),
    'Martin Luther King Jr. Day: pickups from Monday on move one day later. The last one is Saturday, January 23.',
  );
});

test('goes away once the moved pickup has passed', () => {
  assert.match(detail('2026-12-26') ?? '', /^Christmas Day/);
  assert.match(detail('2026-12-27') ?? '', /^New Year/);
  assert.equal(detail('2027-01-03'), undefined);
});

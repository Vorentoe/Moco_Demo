import assert from 'node:assert/strict';
import { test } from 'node:test';
import { findRedirect, buildRules } from '../server/redirects.ts';
import { COUNTY_HOLIDAYS, HOLIDAYS_KNOWN_THROUGH, NOT_ANNOUNCED, TRIPS_STORE_HOLIDAYS } from '../src/data/countyHolidays.ts';
import { MC311_LANGUAGES } from '../src/data/mc311Languages.ts';
import { HOLIDAY_PAGE } from '../src/data/residentPages.ts';
import { TOOL_TEXT } from '../src/data/toolTranslations.ts';
import { TRANSLATIONS } from '../src/data/translations.ts';
import { isPagePath } from '../src/lib/routes.ts';
import { pickupChange } from '../src/utils/serviceStatus.ts';

test('the old holiday pages and the 311 how-to lead to their replacements', () => {
  assert.ok(isPagePath(HOLIDAY_PAGE.path));
  const rules = buildRules();
  for (const { path } of HOLIDAY_PAGE.replaces) {
    assert.deepEqual(findRedirect(path, rules), { status: 301, location: '/holidays' });
  }
  assert.deepEqual(findRedirect('/mc311-contact-center/about-mc311/how-create-request-service', rules), {
    status: 301,
    location: '/mc311',
  });
});

test('holiday data covers known days only, and every closing day has a plan', () => {
  const dates = Object.keys(COUNTY_HOLIDAYS);
  assert.deepEqual(dates, [...dates].sort());
  assert.equal(dates.at(-1), HOLIDAYS_KNOWN_THROUGH);
  for (const date of [...TRIPS_STORE_HOLIDAYS.short, ...TRIPS_STORE_HOLIDAYS.closed]) {
    assert.ok(COUNTY_HOLIDAYS[date], date);
  }
  for (const [date, holiday] of Object.entries(COUNTY_HOLIDAYS)) {
    if (holiday.officesClosed) assert.ok(holiday.rideOn && holiday.parking, date);
    // Both come from the same county page, so neither can be known without the other.
    assert.equal(holiday.rideOn === NOT_ANNOUNCED, holiday.parking === NOT_ANNOUNCED, date);
  }
});

test('pickup changes name the first day that moves', () => {
  assert.equal(pickupChange('2026-12-25', TRANSLATIONS.en, 'en'), 'Friday pickups move to Saturday');
  assert.equal(pickupChange('2027-01-18', TRANSLATIONS.es, 'es').includes('lunes'), true);
});

test('the page title and summary are translated', () => {
  assert.ok(TOOL_TEXT[HOLIDAY_PAGE.title] && TOOL_TEXT[HOLIDAY_PAGE.summary]);
});

test('every language version of the 311 help has the numbers residents need', () => {
  for (const { lang, rtl, text } of MC311_LANGUAGES) {
    if (rtl) assert.ok(text.join(' ').includes('\u2066240-777-0311\u2069'), `${lang}: number would show backwards`);
    for (const number of ['311', '240-777-0311', '911', '150']) assert.ok(text.join(' ').includes(number), `${lang}: ${number}`);
  }
});

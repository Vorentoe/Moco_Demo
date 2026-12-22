import assert from 'node:assert/strict';
import { test } from 'node:test';
import { toWeatherAlerts } from '../server/weatherAlerts.ts';
import { COUNTY_HOLIDAYS } from '../src/data/countyHolidays.ts';
import { COUNTY_HOLIDAY_SOURCES } from '../src/data/officialLinks.ts';
import { TRANSLATIONS } from '../src/data/translations.ts';
import { plannedServices } from '../src/utils/serviceStatus.ts';

type Strings = Record<string, string>;

/** The pack's alert strings, with the terms map flattened in. */
function alertStrings(pack: object): Strings {
  const { alertsTerms, ...rest } = Object.fromEntries(
    Object.entries(pack).filter(([key]) => /^(alerts|weather)/.test(key)),
  );
  const terms = Object.entries(alertsTerms as Strings).map(([key, value]) => [`term: ${key}`, value]);
  return { ...rest, ...Object.fromEntries(terms) };
}

const placeholders = (text: string) => (text.match(/\{\w+\}/g) ?? []).sort();
const english = alertStrings(TRANSLATIONS.en);

for (const [language, pack] of Object.entries(TRANSLATIONS)) {
  test(`${language} has every alert string, filled in`, () => {
    const strings = alertStrings(pack);
    assert.deepEqual(Object.keys(strings).sort(), Object.keys(english).sort());
    for (const [key, text] of Object.entries(strings)) {
      assert.ok(text.trim(), key);
      assert.deepEqual(placeholders(text), placeholders(english[key]), key);
    }
  });
}

test('covers every holiday, schedule, link label and forecast area in the data', () => {
  const area = (UGC: string[]) =>
    toWeatherAlerts(
      [
        {
          properties: {
            id: 'a', event: 'Flood Watch', status: 'Actual', messageType: 'Alert', urgency: 'Future',
            expires: '2026-12-23T00:00:00Z', geocode: { UGC },
          },
        },
      ],
      0,
    )[0].area;
  const used = [
    ...Object.values(COUNTY_HOLIDAYS).flatMap((h) => [h.name, h.rideOn ?? []].flat()),
    ...COUNTY_HOLIDAY_SOURCES.map((s) => s.label),
    ...[['MDC031'], ['MDZ503'], ['MDZ504']].map(area),
    'Weekday schedule', 'Saturday schedule', 'Sunday schedule',
  ];
  for (const term of used) assert.ok(TRANSLATIONS.en.alertsTerms[term], term);
});

test('writes the planned schedule in the chosen language', () => {
  const [offices, , , trash] = plannedServices('2026-12-22', TRANSLATIONS.es, 'es');
  assert.deepEqual(offices.upcoming, ['viernes, 25 de diciembre: Cerradas (Navidad)']);
  assert.equal(trash.today, 'Esta semana: las recolecciones del viernes pasan al sábado');
});

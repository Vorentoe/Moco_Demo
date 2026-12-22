import assert from 'node:assert/strict';
import { test } from 'node:test';
import { TRANSLATIONS } from '../src/data/translations.ts';

/** Every string in a pack, with nested maps such as the weekday names flattened in. */
function strings(pack: object): Record<string, string> {
  return Object.fromEntries(
    Object.entries(pack).flatMap(([key, value]) =>
      typeof value === 'string'
        ? [[key, value]]
        : Object.entries(value as Record<string, string>).map(([inner, text]) => [`${key}.${inner}`, text]),
    ),
  );
}

const placeholders = (text: string) => (text.match(/\{\w+\}/g) ?? []).sort();
const english = strings(TRANSLATIONS.en);

for (const [language, pack] of Object.entries(TRANSLATIONS)) {
  test(`${language} has every string, filled in, with the same placeholders`, () => {
    const translated = strings(pack);
    assert.deepEqual(Object.keys(translated).sort(), Object.keys(english).sort());
    for (const [key, text] of Object.entries(translated)) {
      assert.ok(text.trim(), key);
      assert.deepEqual(placeholders(text), placeholders(english[key]), key);
    }
  });
}

test('every language says the site is unofficial', () => {
  const unofficial = { en: /unofficial/i, es: /no oficial/i, fr: /non officiel/i, zh: /非官方/ };
  for (const [language, pattern] of Object.entries(unofficial)) {
    const { footerNote, footerDisclaimer } = TRANSLATIONS[language as keyof typeof unofficial];
    assert.match(footerNote, pattern, language);
    assert.match(footerDisclaimer, pattern, language);
  }
});

test('no translation tells people to dial "MC311" instead of 311', () => {
  for (const pack of Object.values(TRANSLATIONS).slice(1)) {
    for (const key of ['callMc311', 'noResults'] as const) assert.match(pack[key].replace('MC311', ''), /311/, key);
  }
});

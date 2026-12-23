import assert from 'node:assert/strict';
import { test } from 'node:test';
import { findPrograms } from '../src/data/benefitLimits.ts';
import { TOOL_TEXT, toolTranslator } from '../src/data/toolTranslations.ts';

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

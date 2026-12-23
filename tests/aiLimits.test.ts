import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { Request } from 'express';
import { createAiLimits } from '../server/aiLimits.ts';

const from = (address: string) => ({ get: () => address, socket: {} }) as unknown as Request;
const MINUTE = 60_000;
const NOON = Date.parse('2026-12-23T12:00:00-05:00');

test('a visitor can ask again an hour after their first question, and others are not held up', () => {
  let time = NOON;
  const limits = createAiLimits({ AI_VISITOR_LIMIT_PER_HOUR: '2' }, () => time);
  assert.equal(limits.take(from('a')), null);
  time += 30 * MINUTE;
  assert.equal(limits.take(from('a')), null);
  assert.equal(limits.take(from('a')), 'visitor');
  assert.equal(limits.take(from('b')), null);
  time += 30 * MINUTE;
  assert.equal(limits.take(from('a')), null);
  assert.equal(limits.take(from('a')), 'visitor');
});

test('the daily limit covers everyone and resets at midnight in the county', () => {
  let time = Date.parse('2026-12-23T23:30:00-05:00');
  const limits = createAiLimits({ AI_DAILY_LIMIT: '2', AI_VISITOR_LIMIT_PER_HOUR: '1' }, () => time);
  assert.equal(limits.take(from('a')), null);
  assert.equal(limits.take(from('a')), 'visitor', 'a refused question does not use up the day');
  assert.equal(limits.take(from('b')), null);
  assert.equal(limits.take(from('c')), 'day');
  time += 31 * MINUTE;
  assert.equal(limits.take(from('c')), null);
});

test('a missing or mistyped setting keeps the default, and 0 turns AI off', () => {
  for (const value of [undefined, '', 'lots', '-1', '1.5']) {
    const limits = createAiLimits({ AI_VISITOR_LIMIT_PER_HOUR: value }, () => NOON);
    for (let i = 0; i < 30; i++) assert.equal(limits.take(from('a')), null);
    assert.equal(limits.take(from('a')), 'visitor', String(value));
  }
  const limits = createAiLimits({}, () => NOON);
  for (let i = 0; i < 500; i++) assert.equal(limits.take(from(`v${i}`)), null);
  assert.equal(limits.take(from('late')), 'day');
  assert.equal(createAiLimits({ AI_DAILY_LIMIT: '0' }, () => NOON).take(from('a')), 'day');
});

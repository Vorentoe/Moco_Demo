import assert from 'node:assert/strict';
import { test } from 'node:test';
import { checkRent } from '../src/utils/rentCheck.ts';

test('the limit shown is never over the cap', () => {
  assert.equal(checkRent('1800', '1894')?.capRent, 1893.6);
  for (let rent = 500; rent < 4000; rent += 7) {
    const limit = checkRent(String(rent), '1')!.capRent;
    assert.equal(checkRent(String(rent), limit.toFixed(2))?.overCap, false, String(rent));
    assert.equal(checkRent(String(rent), (limit + 0.01).toFixed(2))?.overCap, true, String(rent));
  }
});

test('checks the voluntary guideline separately', () => {
  const check = checkRent('2000', '2080');
  assert.equal(check?.overCap, false);
  assert.equal(check?.overGuideline, true);
  assert.equal(check?.guidelineRent, 2066);
});

test('gives no result until both rents are real amounts', () => {
  for (const [a, b] of [['', ''], ['1800', ''], ['', '1900'], ['0', '100'], ['-5', '100'], ['abc', '100']]) {
    assert.equal(checkRent(a, b), null, `${a}/${b}`);
  }
  assert.equal(checkRent('$1,800', '1,850.50')?.change, 50.5);
});

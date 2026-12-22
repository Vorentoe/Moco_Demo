import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  findPrograms,
  incomeLimit,
  MEDICAID_PREGNANT_LIMITS,
  SNAP_LIMITS,
  type HouseholdAnswers,
} from '../src/data/benefitLimits.ts';

const household = (answers: Partial<HouseholdAnswers>): HouseholdAnswers => ({
  size: 1,
  monthlyIncome: 0,
  hasChildUnder19: false,
  hasChildUnder5: false,
  isPregnant: false,
  ...answers,
});
const names = (answers: Partial<HouseholdAnswers>) =>
  findPrograms(household(answers)).map((p) => p.name);

test('reads listed sizes and extends past eight people', () => {
  assert.equal(incomeLimit(SNAP_LIMITS, 1), 2660);
  assert.equal(incomeLimit(SNAP_LIMITS, 8), 9287);
  assert.equal(incomeLimit(MEDICAID_PREGNANT_LIMITS, 9), 13511);
});

test('a limit includes the exact amount and excludes one dollar more', () => {
  assert.ok(names({ size: 2, monthlyIncome: 3607 }).includes('Food (SNAP)'));
  assert.deepEqual(names({ size: 2, monthlyIncome: 3608 }), []);
});

test('Medicaid lists only the groups within their own limit', () => {
  const medicaid = findPrograms(
    household({ size: 3, monthlyIncome: 6500, hasChildUnder19: true, isPregnant: true }),
  ).find((p) => p.name.startsWith('Health coverage'));
  assert.deepEqual(medicaid?.limits, [
    { label: 'Children under 19 (MCHP)', amount: 7332 },
    { label: 'Pregnant, counting one expected baby', amount: 7260 },
  ]);
});

test('a pregnant person living alone is counted as two for Medicaid', () => {
  assert.ok(
    names({ monthlyIncome: 4763, isPregnant: true }).includes('Health coverage (Medicaid / MCHP)'),
  );
});

test('WIC needs a pregnancy or a child under 5', () => {
  const wic = 'WIC Nutrition Program';
  assert.ok(!names({ size: 3, monthlyIncome: 1000, hasChildUnder19: true }).includes(wic));
  assert.ok(names({ size: 3, monthlyIncome: 1000, hasChildUnder5: true }).includes(wic));
});

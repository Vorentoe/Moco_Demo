import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';
import { test } from 'node:test';

// The app's data files import images and leave off ".ts", which only Vite understands.
registerHooks({
  resolve(specifier, context, next) {
    if (specifier.endsWith('.jpg')) {
      return { url: 'data:text/javascript,export default ""', shortCircuit: true };
    }
    const isBareRelative = specifier.startsWith('.') && !/\.\w+$/.test(specifier);
    return next(isBareRelative ? `${specifier}.ts` : specifier, context);
  },
});
const { findSiteAnswers } = await import('../src/utils/answerFinder.ts');
const ids = (query: string) => findSiteAnswers(query, 3).map((a) => a.id);

test('SNAP and food stamp questions get the SNAP answer, never a Medicaid one', () => {
  for (const query of [
    'snap work rules',
    'SNAP work requirements',
    'food stamps work rules',
    'food stamp hours',
    'Do the new SNAP rules apply to me?',
    'What counts toward 80 hours for SNAP?',
  ]) {
    const found = ids(query);
    assert.equal(found[0], 'hhs-snap-hours', query);
    assert.ok(!found.some((id) => id.startsWith('hhs-medicaid')), query);
  }
});

test('Medicaid questions get a Medicaid answer, never the SNAP one', () => {
  for (const [query, first] of [
    ['Medicaid work rules', 'hhs-medicaid-rules'],
    ['Do the new Medicaid rules apply to me?', 'hhs-medicaid-rules'],
    ['What counts toward 80 hours for Medicaid?', 'hhs-medicaid-hours'],
  ]) {
    const found = ids(query);
    assert.equal(found[0], first, query);
    assert.ok(!found.includes('hhs-snap-hours'), query);
  }
});

test('a question that names neither program shows both, Medicaid first', () => {
  assert.deepEqual(ids('What counts toward 80 hours?').slice(0, 2), [
    'hhs-medicaid-hours',
    'hhs-snap-hours',
  ]);
});

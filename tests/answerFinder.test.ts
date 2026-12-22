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
const { incomeLimit, MEDICAID_ADULT_LIMITS, SNAP_LIMITS } = await import(
  '../src/data/benefitLimits.ts'
);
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

const first = (query: string) => findSiteAnswers(query, 3)[0];
const PROGRAM_IDS = /^hhs-(snap|medicaid)/;
const dollars = (amount: number) => `$${amount.toLocaleString('en-US')}`;

test('people looking for food get county food help first, never work rules', () => {
  for (const query of [
    'food near me',
    'food pantry',
    'food bank',
    'I need food',
    'free food',
    'hungry',
    'where can I get free groceries',
  ]) {
    const answer = first(query);
    assert.equal(answer?.id, 'hhs-food-help', query);
    assert.match(answer.answer, /240-777-0311/);
    assert.match(answer.officialLink?.url ?? '', /^https:\/\/www\.montgomerycountymd\.gov\//);
    assert.ok(!ids(query).some((id) => PROGRAM_IDS.test(id)), query);
  }
});

test('other searches do not get the food help answer', () => {
  for (const query of [
    'food truck license',
    'I need a food service permit',
    'food scraps',
    'donate to a food bank',
    'food stamps',
    'food assistance work rules',
    'snap work rules',
    'Medicaid work rules',
    'trash pickup day',
    'energy or food assistance',
  ]) {
    assert.ok(!ids(query).includes('hhs-food-help'), query);
  }
});

test('income limit questions get the published limits for the right program', () => {
  for (const query of ['what is the income limit for SNAP for 3 people', 'snap income limit']) {
    const answer = first(query);
    assert.equal(answer?.id, 'hhs-snap-income', query);
    assert.ok(answer.answer.includes(`3 people ${dollars(incomeLimit(SNAP_LIMITS, 3))}`));
    assert.ok(!ids(query).some((id) => id.startsWith('hhs-medicaid')), query);
  }
  const medicaid = first('Medicaid income limit');
  assert.equal(medicaid?.id, 'hhs-medicaid-income');
  assert.ok(medicaid.answer.includes(`1 person ${dollars(incomeLimit(MEDICAID_ADULT_LIMITS, 1))}`));
  assert.ok(!ids('Medicaid income limit').some((id) => id.startsWith('hhs-snap')));
});

test('questions about losing benefits or the bus fare get answers on that topic', () => {
  const benefits = ids('will I lose my benefits');
  assert.ok(benefits.length > 0 && benefits.every((id) => PROGRAM_IDS.test(id)));
  for (const query of ['how much is the bus', 'bus fare', 'is the bus free']) {
    assert.equal(first(query)?.id, 'bus-fare', query);
  }
  assert.ok(!ids('school bus').includes('bus-fare'));
});

test('questions in other languages get the named program or nothing', () => {
  for (const [query, id] of [
    ['¿Cuáles son las reglas de trabajo de SNAP?', 'hhs-snap-hours'],
    ['¿Voy a perder mis cupones de alimentos?', 'hhs-snap-hours'],
    ['Quelles sont les règles de travail pour Medicaid ?', 'hhs-medicaid-rules'],
    ['límite de ingresos de Medicaid', 'hhs-medicaid-income'],
    ['SNAP 工作规定是什么?', 'hhs-snap-hours'],
  ]) {
    assert.equal(first(query)?.id, id, query);
    assert.ok(ids(query).every((found) => found.startsWith(id.slice(0, 8))), query);
  }
  for (const query of [
    '¿Cuándo recogen la basura?',
    'ayuda con la renta',
    'Quand ramasse-t-on les ordures ?',
    'comment payer mes impôts',
    '垃圾收运日',
  ]) {
    assert.deepEqual(ids(query), [], query);
  }
});

test('words match with common endings but not inside other words', () => {
  for (const [query, id] of [
    ['permits', 'svc-building-permits'],
    ['recycle', 'collection-day'],
    ['evicted', 'tool-eviction-help'],
    ['trash pickup day', 'collection-day'],
    ['20850', 'collection-day'],
    ['library hours', 'library-hours'],
  ]) {
    assert.equal(first(query)?.id, id, query);
  }
  assert.ok(ids('permit').includes('svc-building-permits'));
  assert.ok(!ids('parks').some((id) => id.includes('parking')));
  assert.ok(!ids('bus').some((id) => /^biz|fraud/.test(id)));
  assert.ok(!ids('volunteer').some((id) => PROGRAM_IDS.test(id)));
});

test('the work rule answers say what happens next', () => {
  for (const query of ['Medicaid work rules', 'What counts toward 80 hours for Medicaid?']) {
    assert.match(first(query).answer, /still ask you to verify, so answer any letter/);
  }
  assert.match(first('snap work rules').answer, /next recertification/);
});

test('the rent answer says when the 3.3% guideline is required', () => {
  const { id, answer } = first('rent increase');
  assert.equal(id, 'tool-rent-cap');
  assert.match(answer, /3\.3% rent guideline is voluntary/);
  assert.match(answer, /required for MPDUs/);
});

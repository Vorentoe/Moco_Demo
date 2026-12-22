import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';
import { test } from 'node:test';
import { safeHref, todayLine, verifiedPhone } from '../src/utils/aiReplyChecks.ts';
import {
  buildCountyRagChunks,
  retrieveCountyKnowledgeForQuery,
} from '../src/utils/countyKnowledgeBuilder.ts';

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
const { findQuickAnswers } = await import('../src/utils/quickAnswers.ts');
const { ALL_DEPARTMENTS } = await import('../src/data/departmentDetails.ts');

const chunks = buildCountyRagChunks({
  alerts: [],
  services: [],
  departments: ALL_DEPARTMENTS,
  news: [],
  events: [],
});
const record = (context: string, label: string) =>
  context.split('\n').find((line) => line.startsWith(`- ${label} WORK RULES`)) ?? '';

test('benefit questions carry separate SNAP and Medicaid rules with their own dates', () => {
  for (const query of [
    'snap work rules',
    'will I lose food stamps',
    'do the new Medicaid rules apply to me',
    'what counts toward 80 hours',
    "I'm on both SNAP and Medicaid, when do I have to work",
    '¿Cuáles son las reglas de trabajo de SNAP?',
  ]) {
    const context = retrieveCountyKnowledgeForQuery(query, chunks);
    const snap = record(context, 'SNAP');
    const medicaid = record(context, 'MEDICAID');
    assert.match(snap, /since November 1, 2025 .*ages 18 to 64.*next recertification.*three months/, query);
    assert.match(snap, /3 people \$4,553/, query);
    assert.doesNotMatch(snap, /January 1, 2027/, query);
    assert.match(medicaid, /Start January 1, 2027 .*ages 19 to 64.*still ask.*through June 30, 2027/, query);
    assert.doesNotMatch(medicaid, /November 1, 2025|three months/, query);
  }
});

test('library questions carry branch hours and holiday closures', () => {
  const context = retrieveCountyKnowledgeForQuery('is the Silver Spring library open', chunks);
  assert.match(context, /McGee Library \(Silver Spring\): Until January 8, 2027/);
  assert.match(context, /2026-12-25 Christmas Day \(county offices closed, libraries closed/);
});

test('phone numbers must be in the source text or be 911, 988 or 311', () => {
  const source = 'Call 240-777-0311 or 1-800-332-6347.';
  for (const ok of ['240-777-0311', '(240) 777-0311', '+1 240.777.0311', '800-332-6347', '911', '988', '311 or 240-777-0311']) {
    assert.equal(verifiedPhone(ok, source), ok);
  }
  for (const bad of ['240-777-9999', '999', '311 or 240-777-9999', '240-777-0311 ext 5', '', 'none']) {
    assert.equal(verifiedPhone(bad, source), '', bad);
  }
});

test('links must be real site routes', () => {
  for (const ok of ['#hhs', '#transit', '#parks-rec', '#voting', '#department/dhhs', '#service/ride-on-transit']) {
    assert.equal(safeHref(ok), ok);
  }
  for (const bad of ['#hhs-evil', '#department/', '#department/x/y', 'https://example.com', 'javascript:alert(1)', '']) {
    assert.equal(safeHref(bad), '#mc311', bad);
  }
});

test('the date is the county date, not the UTC date', () => {
  assert.equal(todayLine(new Date('2027-01-01T03:00:00Z')), 'Today is Thursday, December 31, 2026.');
});

test('work-rule questions show one card per program when both could apply', () => {
  const ids = (query: string) => findQuickAnswers(query).map((a) => a.id);
  const program = (id: string) => (id.startsWith('hhs-snap') ? 'snap' : 'medicaid');
  for (const query of ['what counts toward 80 hours', "I'm on both SNAP and Medicaid, when do I have to work"]) {
    assert.deepEqual(ids(query).map(program).sort(), ['medicaid', 'snap'], query);
  }
  assert.deepEqual(ids('snap work rules'), ['hhs-snap-hours']);
  assert.deepEqual(ids('do the new Medicaid rules apply to me'), ['hhs-medicaid-rules']);
  assert.equal(ids('trash pickup 20850').length, 1);
});

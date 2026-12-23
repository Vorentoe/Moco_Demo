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
const county = await import('../src/data/countyData.ts');
const { ALL_DEPARTMENTS } = await import('../src/data/departmentDetails.ts');
const { DEFAULT_COUNTY_DOCUMENTS } = await import('../src/types/cms.ts');
const { buildUnifiedSearchIndex, scoreSearchDocument } = await import('../src/utils/portalSearchIndex.ts');

const index = buildUnifiedSearchIndex({
  services: county.COUNTY_SERVICES,
  departments: ALL_DEPARTMENTS,
  news: [],
  events: [],
  alerts: [],
  documents: DEFAULT_COUNTY_DOCUMENTS,
});
const topics = index.filter((doc) => doc.mc311);

const search = (query: string) =>
  index
    .map((doc) => ({ doc, score: scoreSearchDocument(doc, query) }))
    .filter((hit) => hit.score > 0)
    .sort((a, b) => b.score - a.score || a.doc.title.localeCompare(b.doc.title))
    .map((hit) => hit.doc);

test('all 100 topics are in search, each with its own id', () => {
  assert.equal(topics.length, 100);
  assert.equal(new Set(index.map((doc) => doc.id)).size, index.length);
});

test('everyday searches find the topics this site has no page for', () => {
  const expected: Record<string, string> = {
    'bus tracker': 'See when your Ride On bus is coming',
    'when is my bus coming': 'See when your Ride On bus is coming',
    'lost my phone on the bus': 'Find something you lost on a Ride On bus',
    'my recycling cart is broken': 'Fix a broken recycling cart',
    'birth certificate': 'Get a birth or death certificate',
    'abandoned car': 'Report an abandoned vehicle',
    'building without a permit': 'Report a building or zoning violation',
    'tax refund': 'Get a refund for overpaid property tax',
  };
  for (const [query, title] of Object.entries(expected)) assert.equal(search(query)[0]?.title, title, query);
});

test('a topic without a page here comes up in the top three for each of its keywords', () => {
  for (const { id, mc311 } of topics) {
    if (mc311?.coverage !== 'no') continue;
    for (const keyword of mc311.keywords) {
      assert.ok(search(keyword).slice(0, 3).some((doc) => doc.id === id), `${mc311.title}: ${keyword}`);
    }
  }
});

test('one shared word is not enough to bring in a topic', () => {
  for (const query of ['report fraud', 'business grants', 'swimming pool hours']) {
    assert.deepEqual(search(query).filter((doc) => doc.mc311).map((doc) => doc.title), [], query);
  }
});

test('results link to official sites and never show staff notes', () => {
  for (const { title, summary, target, mc311 } of topics) {
    if (target.kind === 'external') {
      assert.match(target.url, /^https:\/\/([\w-]+\.)*(montgomerycountymd|dc|princegeorgescountymd)\.gov(\/|$)/, title);
    }
    if (mc311?.note) assert.ok(!summary.includes(mc311.note), title);
  }
});

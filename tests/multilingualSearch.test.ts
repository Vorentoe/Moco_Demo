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
const { buildUnifiedSearchIndex, scoreSearchDocument, weakMatchCutoff } = await import('../src/utils/portalSearchIndex.ts');
const { SEARCH_TOPICS, foldForSearch, translateSearch } = await import('../src/utils/searchTerms.ts');

// News, events and alerts change often, so these tests cover the lasting pages only.
const index = buildUnifiedSearchIndex({
  services: county.COUNTY_SERVICES,
  departments: ALL_DEPARTMENTS,
  news: [],
  events: [],
  alerts: [],
  documents: DEFAULT_COUNTY_DOCUMENTS,
});

const search = (query: string) =>
  index
    .map((doc) => ({ id: doc.id, title: doc.title, score: scoreSearchDocument(doc, query) }))
    .filter((hit) => hit.score > 0)
    .sort((a, b) => b.score - a.score || a.title.localeCompare(b.title))
    .map((hit) => hit.id);

const FIRST_RESULT: Record<string, string[]> = {
  'svc-property-tax': ['impuestos', 'pagar impuestos', 'impôts', 'impots', 'taxe foncière', '缴税', '房产税', '繳稅'],
  'hub-voting': ['votar', 'votar por correo', 'élections', 'elecciones', 'comment voter', '投票', '選舉'],
  'svc-trash-recycling': ['basura', 'ordures', 'déchets', 'dechets', '垃圾', '回收', 'reciclaje'],
  'svc-library-card': ['biblioteca', 'bibliothèque', '图书馆', '圖書館', '图书馆工作时间', 'biblioteca Wheaton'],
  'svc-county-jobs': ['empleo', 'emploi', '招聘', 'trabajos'],
  'svc-pothole-road': ['baches', 'nid-de-poule', 'nids-de-poule', '路面坑洞'],
  'svc-parking-ticket': ['multa de estacionamiento', 'amende de stationnement', '停车罚单', '停車罰單'],
  'svc-ride-on-transit': ['autobús', 'autobus', 'bus', 'horario de bus', 'arrêt de bus', '公交', '公車', '버스'],
  'svc-building-permits': ['permiso de construcción', 'permis de construire', '建筑许可', '许可证'],
  'svc-health-assistance': ['luz', 'recibo de la luz', "facture d'électricité", 'facture d’électricité', '电费'],
  'svc-gilchrist-center': ['permiso de trabajo', 'permis de travail', '工作许可', 'deportación', '驱逐出境'],
  'hub-housing': ['desalojo', 'expulsion', "avis d'expulsion", '驱逐', '驅逐'],
};

test('common Spanish, French and Chinese searches find the right page first', () => {
  for (const [id, queries] of Object.entries(FIRST_RESULT)) {
    for (const query of queries) assert.equal(search(query)[0], id, `${query}: ${search(query).slice(0, 3)}`);
  }
});

test('rent searches lead with the rent guide or housing hub', () => {
  for (const query of ['renta', 'alquiler', 'loyer', '房租', '¿Cuál es el límite de aumento de renta este año?']) {
    assert.deepEqual(search(query).slice(0, 2).sort(), ['doc-doc-rent-stabilization-guide', 'hub-housing'], query);
  }
});

const FOOD = ['cupones de alimentos', 'aide alimentaire', 'bons alimentaires', '食品券', '食物', 'comida'];
const HEALTH = ['医疗补助', '醫療補助', '白卡', 'asistencia médica', 'seguro médico', 'assurance maladie', '医疗保险'];
const HELP_PAGES = [
  'doc-doc-snap-medicaid-checklist', 'hub-hhs', 'svc-health-assistance', 'dept-dhhs',
  'mc311-apply-for-or-renew-snap-cash-help-or-medicaid', 'mc311-holiday-food-and-gift-help',
  'page-/health/benefits', 'page-/health/food',
];

test('food and health coverage searches find only food and health pages', () => {
  for (const query of [...FOOD, ...HEALTH]) {
    const found = search(query);
    assert.ok(found.includes('hub-hhs') && found.includes('svc-health-assistance'), query);
    for (const id of found) assert.ok(HELP_PAGES.includes(id), `${query} found ${id}`);
  }
});

const topics = (query: string) => translateSearch(query)?.topics.map((topic) => topic.id).sort() ?? [];

test('SNAP and Medicaid words stay apart', () => {
  assert.deepEqual(topics('cupones de alimentos'), ['snap']);
  assert.deepEqual(topics('食品券'), ['snap']);
  assert.deepEqual(topics('asistencia médica'), ['medicaid']);
  assert.deepEqual(topics('医疗补助'), ['medicaid']);
  assert.deepEqual(topics('requisitos de trabajo de SNAP'), ['snap']);
  assert.deepEqual(topics('Medicaid 工作要求'), ['medicaid']);
  assert.deepEqual(topics('SNAP y Medicaid'), ['medicaid', 'snap']);
});

test('searches for things the county does not run find nothing', () => {
  for (const query of [
    'impuesto sobre la renta', 'impôt sur le revenu', '所得税', 'licencia de conducir', 'permis de conduire',
    '驾照', 'seguro social', '联邦医疗保险', 'multa de tránsito',
  ]) {
    assert.deepEqual(search(query), [], query);
  }
});

test('foreign words do not match inside English words', () => {
  for (const query of ['bachelor', 'parental leave', 'La Plata']) assert.deepEqual(search(query), [], query);
  for (const query of ['home health aide', 'property taxes', 'pay property taxes', 'rental', 'work permit', 'business']) {
    assert.equal(translateSearch(query), null, query);
  }
});

const ENGLISH_FIRST: Record<string, string> = {
  trash: 'hub-schedule',
  'bulk pickup': 'svc-trash-recycling',
  'property tax': 'svc-property-tax',
  'pay property taxes': 'svc-property-tax',
  vote: 'hub-voting',
  'ride on': 'svc-ride-on-transit',
  SNAP: 'doc-doc-snap-medicaid-checklist',
  Medicaid: 'doc-doc-snap-medicaid-checklist',
  rent: 'hub-housing',
  eviction: 'hub-housing',
  pothole: 'svc-pothole-road',
  library: 'hub-parks-rec',
  'parking ticket': 'svc-parking-ticket',
  'county jobs': 'svc-county-jobs',
  'building permit': 'svc-building-permits',
  business: 'hub-business',
};

test('English searches keep their first result', () => {
  for (const [query, id] of Object.entries(ENGLISH_FIRST)) assert.equal(search(query)[0], id, query);
});

test('resident guides are found by what people call them', () => {
  const expected: Record<string, string> = {
    'tenant rights': 'page-/housing/tenant-rights',
    'security deposit': 'page-/housing/tenant-rights',
    'behind on rent': 'page-/housing/rent-help',
    'food pantry': 'page-/health/food',
    'permit fees': 'page-/permits/status-inspections-fees',
    'bus fares': 'page-/ride-on/fares',
    'citizenship class': 'page-/immigrants',
    'apply for snap': 'page-/health/benefits',
    'recycling bin': 'page-/trash/recycling',
    'mattress': 'page-/trash/bulk-pickup',
    'homestead credit': 'page-/taxes/property-tax',
    'pet license': 'page-/pets',
    'lost dog': 'page-/pets',
    'library hours': 'page-/libraries',
    'emergency alerts': 'page-/alerts/sign-up',
    'parking permit': 'page-/parking/rates-and-permits',
    'snow plow': 'page-/roads/snow',
    'icy sidewalk': 'page-/roads/snow',
    'tree stump': 'page-/roads/trees',
    'street light out': 'page-/roads/lights-signals-signs',
    'speed hump': 'page-/roads/speeding',
    'no heat': 'page-/housing/report-a-problem',
    'mold': 'page-/housing/report-a-problem',
    'mpdu': 'page-/housing/affordable-homes',
    'contractor scam': 'page-/safety/consumer-complaints',
  };
  for (const [query, id] of Object.entries(expected)) assert.ok(search(query).slice(0, 5).includes(id), `${query}: ${search(query).slice(0, 5)}`);
});

test('unrelated pages that share one common word are left out', () => {
  const shown = (query: string) => {
    const scores = index.map((doc) => ({ id: doc.id, score: scoreSearchDocument(doc, query) }));
    const cutoff = weakMatchCutoff(Math.max(...scores.map((hit) => hit.score)));
    return scores.filter((hit) => hit.score > 0 && hit.score >= cutoff).map((hit) => hit.id);
  };
  const trash = shown('trash pickup');
  assert.ok(trash.includes('hub-schedule') && trash.includes('svc-trash-recycling'));
  for (const id of ['svc-library-card', 'svc-building-permits', 'svc-ride-on-transit']) {
    assert.ok(!trash.includes(id), id);
  }
  assert.ok(shown('pay property tax').length > 1);
});

test('every term is written the way it is matched and belongs to one topic', () => {
  const seen = new Set<string>();
  for (const topic of SEARCH_TOPICS) {
    for (const term of [...(topic.words ?? []), ...(topic.cjk ?? [])]) {
      assert.equal(term, foldForSearch(term), term);
      assert.ok(!seen.has(term), `${term} is listed twice`);
      seen.add(term);
      assert.ok(topics(term).includes(topic.id), term);
    }
  }
});

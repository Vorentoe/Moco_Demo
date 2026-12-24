import type { CMSDocument, CMSPageLayout } from '../types/cms';
import type {
  CountyAlert,
  CountyDepartment,
  CountyEvent,
  CountyService,
  NewsItem,
} from '../types/county';
import type { Mc311Topic } from '../data/mc311Topics';
import { buildMc311Documents, scoreMc311Topic } from './mc311Search';
import { COUNTY_HOLIDAYS } from '../data/countyHolidays.ts';
import { REPORT_PROBLEMS } from '../data/mc311Requests.ts';
import { HOLIDAY_PAGE, REPORT_PAGE, RESIDENT_COLLECTIONS, RESIDENT_PAGES } from '../data/residentPages.ts';
import { dropForeignFiller, foldForSearch, translateSearch, type TranslatedSearch } from './searchTerms';

export type SearchResultType = 'service' | 'department' | 'document' | 'news' | 'event' | 'hub' | 'alert' | 'mc311';

export type SearchAudienceFilter = 'all' | 'online' | 'residents' | 'business';

export interface UnifiedSearchDocument {
  /** Below 1 ranks a page under others that match as well. */
  weight?: number;
  id: string;
  type: SearchResultType;
  typeLabel: string;
  title: string;
  summary: string;
  departmentId: string;
  departmentName: string;
  metaLine: string;
  dateLabel?: string;
  sortDate: number;
  onlineAvailable: boolean;
  audiences: ('residents' | 'business')[];
  searchText: string;
  target:
    | { kind: 'service'; service: CountyService }
    | { kind: 'department'; departmentId: string }
    | { kind: 'document'; document: CMSDocument }
    | { kind: 'route'; hash: string }
    | { kind: 'external'; url: string };
  /** Set on County 311 results, which are scored by their own rules. */
  mc311?: Mc311Topic;
}

const HUB_DOCUMENTS: Omit<UnifiedSearchDocument, 'searchText'>[] = [
  {
    id: 'hub-housing',
    type: 'hub',
    typeLabel: 'Hub & Guide',
    title: 'Housing Support & Rent Cap Calculator',
    summary:
      'Eviction prevention, tenant-landlord complaint guidance, MPDU affordable housing, and the 5.2% rent stabilization calculator.',
    departmentId: 'dhca',
    departmentName: 'Housing & Community Affairs (DHCA)',
    metaLine: 'Hub · DHCA & DHHS · Tool included',
    sortDate: 20261201,
    onlineAvailable: true,
    audiences: ['residents'],
    target: { kind: 'route', hash: '#housing' },
  },
  {
    id: 'hub-hhs',
    type: 'hub',
    typeLabel: 'Hub & Guide',
    title: 'Food, Health & Help with Bills (HHS)',
    summary:
      'Benefits screener for SNAP, Medicaid, WIC, energy assistance (MEAP), emergency food, and 24/7 crisis support.',
    departmentId: 'dhhs',
    departmentName: 'Health & Human Services (DHHS)',
    metaLine: 'Hub · DHHS · Benefits finder',
    sortDate: 20261201,
    onlineAvailable: true,
    audiences: ['residents'],
    target: { kind: 'route', hash: '#hhs' },
  },
  {
    id: 'hub-business',
    type: 'hub',
    typeLabel: 'Hub & Guide',
    title: 'Businesses, Jobs & County Contracts',
    summary:
      'MOVE grants, Business Center licensing, WorkSource Montgomery jobs, careers, and open county procurement bids.',
    departmentId: 'business',
    departmentName: 'Business & Economic Development',
    metaLine: 'Hub · Grants, procurement & careers',
    sortDate: 20261201,
    onlineAvailable: true,
    audiences: ['business', 'residents'],
    target: { kind: 'route', hash: '#business' },
  },
  {
    id: 'hub-government',
    type: 'hub',
    typeLabel: 'Hub & Guide',
    title: 'Government, Council & Civic Transparency',
    summary:
      'Find your Councilmember, explore open budgets, review dataMontgomery datasets, legislation, and report fraud to the OIG.',
    departmentId: 'pio',
    departmentName: 'County Government & Council',
    metaLine: 'Hub · Council, open data & oversight',
    sortDate: 20261201,
    onlineAvailable: true,
    audiences: ['residents', 'business'],
    target: { kind: 'route', hash: '#government-hub' },
  },
  {
    id: 'hub-schedule',
    type: 'hub',
    typeLabel: 'Hub & Guide',
    title: 'Trash, Recycling & Holiday Slide Schedule',
    summary:
      'Look up your weekly pickup day by street address, check yard trim and recycling rules, and verify holiday collection slides.',
    departmentId: 'dep',
    departmentName: 'Environmental Protection (DEP)',
    metaLine: 'Tool · Pickup day lookup',
    sortDate: 20261201,
    onlineAvailable: true,
    audiences: ['residents'],
    target: { kind: 'route', hash: '#schedule' },
  },
  {
    id: 'hub-mc311',
    type: 'hub',
    typeLabel: 'Hub & Guide',
    title: 'MC311: Report a Problem or Ask for Help',
    summary:
      'Find the county’s online request pages, such as potholes and streetlights, check the status of a service request, or call 311 / 240-777-0311 (TTY 301-251-4850). Report missed trash pickup by phone.',
    departmentId: 'mc311',
    departmentName: 'MC311 Customer Service Center',
    metaLine: '24/7 online · 150+ languages',
    sortDate: 20261201,
    onlineAvailable: true,
    audiences: ['residents', 'business'],
    target: { kind: 'route', hash: '#mc311' },
  },
  {
    id: 'hub-alerts',
    type: 'hub',
    typeLabel: 'Hub & Guide',
    title: 'County Operating Status & Emergency Alerts',
    summary:
      'Live county operating status, weather and transit advisories, emergency hotlines (911/988/Crisis Center), utility outage numbers, and Alert Montgomery sign-up.',
    departmentId: 'oemhs',
    departmentName: 'Emergency Management (OEMHS)',
    metaLine: 'Hub · Live status & Alert Montgomery',
    sortDate: 20261201,
    onlineAvailable: true,
    audiences: ['residents', 'business'],
    target: { kind: 'route', hash: '#alerts' },
  },
  {
    id: 'hub-transit',
    type: 'hub',
    typeLabel: 'Hub & Guide',
    title: 'Transit, Ride On Bus & Roads Hub',
    summary:
      'Ride On bus routes, zero-fare rides for everyone, Flash BRT, public parking garages, Vision Zero, and pothole/streetlight/snow reporting.',
    departmentId: 'dot',
    departmentName: 'Department of Transportation (MCDOT)',
    metaLine: 'Hub · Ride On, parking & road repairs',
    sortDate: 20261201,
    onlineAvailable: true,
    audiences: ['residents', 'business'],
    target: { kind: 'route', hash: '#transit' },
  },
  {
    id: 'hub-parks-rec',
    type: 'hub',
    typeLabel: 'Hub & Guide',
    title: 'Libraries, Parks & Recreation Hub',
    summary:
      '21 MCPL public library branches, free library cards, recreation & aquatic centers, Rec Assist scholarships, senior centers, and CUPF community room permits.',
    departmentId: 'mcpl',
    departmentName: 'Libraries (MCPL), Recreation & CUPF',
    metaLine: 'Hub · Libraries, pools, classes & permits',
    sortDate: 20261201,
    onlineAvailable: true,
    audiences: ['residents'],
    target: { kind: 'route', hash: '#parks-rec' },
  },
  {
    id: 'hub-voting',
    type: 'hub',
    typeLabel: 'Hub & Guide',
    title: 'Elections & Voting Hub',
    summary:
      'Voter registration lookup, mail-in ballot requests, early voting & ballot drop boxes, accessible voting devices, and paid Election Judge applications.',
    departmentId: 'elections',
    departmentName: 'Board of Elections',
    metaLine: 'Hub · Voter checklist & polling lookup',
    sortDate: 20261201,
    onlineAvailable: true,
    audiences: ['residents'],
    target: { kind: 'route', hash: '#voting' },
  },
];

function parseNumericDate(label: string): number {
  const digits = label.replace(/\D/g, '');
  if (digits.length >= 8) {
    return Number(digits.slice(0, 8));
  }
  const parsed = Date.parse(label);
  if (!Number.isNaN(parsed)) {
    const d = new Date(parsed);
    return d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate();
  }
  return 20260101;
}

function resolvePageLayoutHash(pageId: string): string {
  if (pageId === 'home') return '#top';
  if (pageId.startsWith('dept-')) return `#department/${pageId.slice(5)}`;
  return `#${pageId}`;
}

export function buildUnifiedSearchIndex(input: {
  services: CountyService[];
  departments: CountyDepartment[];
  news: NewsItem[];
  events: CountyEvent[];
  alerts: CountyAlert[];
  documents?: CMSDocument[];
  pageLayouts?: CMSPageLayout[];
}): UnifiedSearchDocument[] {
  const docs: UnifiedSearchDocument[] = [];

  for (const hub of HUB_DOCUMENTS) {
    docs.push({
      ...hub,
      searchText: `${hub.title} ${hub.summary} ${hub.departmentName} ${hub.metaLine}`.toLowerCase(),
    });
  }

  const holidayNames = [...new Set(Object.values(COUNTY_HOLIDAYS).map((h) => h.name))].join(' ');
  docs.push({
    id: `page-${HOLIDAY_PAGE.path}`,
    type: 'hub',
    typeLabel: 'Page',
    title: HOLIDAY_PAGE.title,
    summary: HOLIDAY_PAGE.summary,
    departmentId: 'pio',
    departmentName: 'Montgomery County',
    metaLine: 'Page',
    sortDate: 20261223,
    onlineAvailable: true,
    audiences: ['residents'],
    searchText: `${HOLIDAY_PAGE.title} ${HOLIDAY_PAGE.summary} holidays closures ${holidayNames}`.toLowerCase(),
    target: { kind: 'route', hash: `#${HOLIDAY_PAGE.path}` },
  });

  docs.push({
    id: `page-${REPORT_PAGE.path}`,
    type: 'hub',
    typeLabel: 'Page',
    title: REPORT_PAGE.title,
    summary: REPORT_PAGE.summary,
    departmentId: 'mc311',
    departmentName: 'MC311 Customer Service Center',
    metaLine: 'Page',
    sortDate: 20261223,
    onlineAvailable: true,
    audiences: ['residents'],
    searchText: `${REPORT_PAGE.title} ${REPORT_PAGE.summary} ${REPORT_PROBLEMS.map((p) => p.label).join(' ')}`.toLowerCase(),
    target: { kind: 'route', hash: `#${REPORT_PAGE.path}` },
  });

  for (const page of [...RESIDENT_COLLECTIONS, ...RESIDENT_PAGES]) {
    const details =
      page.kind === 'bus-route' && 'stops' in page
        ? `ride on bus ${page.stops.join(' ')}`
        : page.kind === 'parking' && 'address' in page
          ? `parking garage ${page.area} ${page.address}`
          : 'searchTerms' in page
            ? page.searchTerms
            : '';
    const departmentId = 'departmentId' in page ? page.departmentId : page.kind === 'home-permit' ? 'dps' : 'dot';
    docs.push({
      id: `page-${page.path}`,
      // A guide covers one task, so the main page on the same subject comes first.
      weight: 'searchTerms' in page ? 0.6 : undefined,
      type: 'hub',
      typeLabel: 'Page',
      title: page.title,
      summary: page.summary,
      departmentId,
      departmentName: input.departments.find((d) => d.id === departmentId)?.name ?? 'Montgomery County',
      metaLine: 'Page',
      sortDate: 20261222,
      onlineAvailable: true,
      audiences: ['residents'],
      searchText: `${page.title} ${page.summary} ${details}`.toLowerCase(),
      target: { kind: 'route', hash: `#${page.path}` },
    });
  }

  for (const svc of input.services) {
    const audiences: ('residents' | 'business')[] =
      svc.category === 'business'
        ? ['business', 'residents']
        : svc.category === 'jobs'
          ? ['residents', 'business']
          : ['residents'];
    docs.push({
      id: `svc-${svc.id}`,
      type: 'service',
      typeLabel: 'Service',
      title: svc.title,
      summary: svc.shortDesc,
      departmentId: svc.departmentId,
      departmentName: svc.departmentName,
      metaLine: `${svc.categoryLabel} · ${svc.estimatedTime} · ${svc.fee}`,
      sortDate: 20261115,
      onlineAvailable: svc.onlineAvailable,
      audiences,
      searchText: [
        svc.title,
        svc.shortDesc,
        svc.summary,
        svc.categoryLabel,
        svc.departmentName,
        svc.departmentId,
        svc.fee,
        svc.phone,
        ...(svc.keywords || []),
      ]
        .join(' ')
        .toLowerCase(),
      target: { kind: 'service', service: svc },
    });
  }

  for (const dept of input.departments) {
    const isBiz =
      dept.category.toLowerCase().includes('business') ||
      dept.category.toLowerCase().includes('economic') ||
      dept.id === 'procurement' ||
      dept.id === 'dps';
    docs.push({
      id: `dept-${dept.id}`,
      type: 'department',
      typeLabel: 'Department',
      title: `${dept.name} (${dept.abbreviation})`,
      summary: dept.mission,
      departmentId: dept.id,
      departmentName: dept.name,
      metaLine: `${dept.category} · ${dept.phone}`,
      sortDate: 20261101,
      onlineAvailable: true,
      audiences: isBiz ? ['residents', 'business'] : ['residents'],
      searchText: [
        dept.name,
        dept.abbreviation,
        dept.mission,
        dept.category,
        dept.phone,
        dept.address,
        dept.overview || '',
        ...(dept.divisions || []).map((div) => div.name),
      ]
        .join(' ')
        .toLowerCase(),
      target: { kind: 'department', departmentId: dept.id },
    });
  }

  for (const item of input.news) {
    docs.push({
      id: `news-${item.id}`,
      type: 'news',
      typeLabel: 'News',
      title: item.title,
      summary: item.deck,
      departmentId: item.department.toLowerCase().replace(/[^a-z0-9-]+/g, '-'),
      departmentName: item.department,
      metaLine: `${item.category} · ${item.date} · ${item.readTime}`,
      dateLabel: item.date,
      sortDate: parseNumericDate(item.date),
      onlineAvailable: false,
      audiences: item.category.toLowerCase().includes('business')
        ? ['business', 'residents']
        : ['residents'],
      searchText: [item.title, item.deck, item.category, item.department, ...(item.body || [])]
        .join(' ')
        .toLowerCase(),
      target: { kind: 'route', hash: `#news-events/${encodeURIComponent(item.id)}` },
    });
  }

  for (const evt of input.events) {
    docs.push({
      id: `evt-${evt.id}`,
      type: 'event',
      typeLabel: 'Event',
      title: evt.title,
      summary: evt.summary,
      departmentId: 'pio',
      departmentName: evt.categoryLabel,
      metaLine: `${evt.dateDisplay} · ${evt.timeDisplay} · ${evt.location}`,
      dateLabel: evt.dateDisplay,
      sortDate: parseNumericDate(evt.isoStart || evt.dateDisplay),
      onlineAvailable: false,
      audiences: ['residents'],
      searchText: [evt.title, evt.summary, evt.location, evt.categoryLabel, evt.accessibility]
        .join(' ')
        .toLowerCase(),
      target: { kind: 'route', hash: '#news-events' },
    });
  }

  for (const alert of input.alerts) {
    docs.push({
      id: `alert-${alert.id}`,
      type: 'alert',
      typeLabel: alert.level,
      title: alert.title,
      summary: alert.detail,
      departmentId: 'pio',
      departmentName: 'Montgomery County Alerts',
      metaLine: `${alert.level} · Effective ${alert.effectiveDate}`,
      dateLabel: alert.effectiveDate,
      sortDate: parseNumericDate(alert.effectiveDate),
      onlineAvailable: true,
      audiences: ['residents', 'business'],
      searchText: `${alert.title} ${alert.detail} ${alert.level} ${alert.effectiveDate}`.toLowerCase(),
      target: { kind: 'route', hash: alert.targetSection || '#alerts' },
    });
  }

  for (const docItem of input.documents || []) {
    const labelMap: Record<CMSDocument['docType'], string> = {
      pdf: 'PDF Guide',
      form: 'Form',
      policy: 'Policy',
      media: 'Media',
    };
    docs.push({
      id: `doc-${docItem.id}`,
      type: 'document',
      typeLabel: labelMap[docItem.docType],
      title: docItem.title,
      summary: docItem.summary,
      departmentId: docItem.departmentId,
      departmentName: docItem.departmentName,
      metaLine: [
        labelMap[docItem.docType],
        docItem.fileSizeLabel || (docItem.wcagVerified ? 'WCAG verified' : ''),
      ]
        .filter(Boolean)
        .join(' · '),
      dateLabel: docItem.meta?.updatedAt,
      sortDate: parseNumericDate(docItem.meta?.updatedAt || '20261201'),
      onlineAvailable: Boolean(docItem.fileUrl),
      audiences: ['residents', 'business'],
      searchText: [
        docItem.title,
        docItem.summary,
        docItem.extractedText,
        docItem.departmentName,
        docItem.departmentId,
        docItem.fileName || '',
        docItem.altText,
      ]
        .join(' ')
        .toLowerCase(),
      target: { kind: 'document', document: docItem },
    });
  }

  for (const layout of input.pageLayouts || []) {
    const visibleBlocks = (layout.blocks || []).filter((b) => b.visible);
    const routeHash = resolvePageLayoutHash(layout.id);
    for (const block of visibleBlocks) {
      const faqText = (block.faqs || [])
        .map((fq) => `${fq.question} ${fq.answer}`)
        .join(' ');
      const linkText = (block.links || [])
        .map((lk) => `${lk.title} ${lk.description}`)
        .join(' ');
      const statText = (block.stats || [])
        .map((st) => `${st.value} ${st.label} ${st.note || ''}`)
        .join(' ');
      const bulletText = (block.bullets || []).join(' ');
      const combinedSummary =
        block.body?.trim() ||
        block.faqs?.[0]?.answer ||
        block.links?.[0]?.description ||
        block.bullets?.[0] ||
        `Published section on ${layout.pageTitle}`;
      docs.push({
        id: `cms-${layout.id}-${block.id}`,
        type: 'hub',
        typeLabel: 'Page Section',
        title: block.title || layout.pageTitle,
        summary: combinedSummary,
        departmentId: layout.departmentId || 'pio',
        departmentName: layout.pageTitle,
        metaLine: `${layout.pageTitle} · ${block.eyebrow || 'Published guide'}`,
        dateLabel: layout.meta?.updatedAt,
        sortDate: parseNumericDate(layout.meta?.updatedAt || '20261201'),
        onlineAvailable: true,
        audiences: ['residents', 'business'],
        searchText: [
          layout.pageTitle,
          block.eyebrow || '',
          block.title,
          block.body || '',
          bulletText,
          faqText,
          linkText,
          statText,
        ]
          .join(' ')
          .toLowerCase(),
        target: layout.id.startsWith('dept-')
          ? { kind: 'department', departmentId: layout.id.slice(5) }
          : { kind: 'route', hash: routeHash },
      });
    }
  }

  docs.push(...buildMc311Documents(input.departments));

  return docs;
}

const SEARCH_STOP_WORDS = new Set([
  'a',
  'an',
  'the',
  'and',
  'or',
  'for',
  'with',
  'that',
  'this',
  'from',
  'have',
  'has',
  'had',
  'what',
  'when',
  'where',
  'who',
  'why',
  'how',
  'can',
  'could',
  'does',
  'do',
  'did',
  'is',
  'are',
  'was',
  'were',
  'be',
  'been',
  'you',
  'your',
  'my',
  'me',
  'i',
  'we',
  'our',
  'us',
  'in',
  'on',
  'at',
  'to',
  'of',
  'by',
  'about',
  'into',
  'need',
  'want',
  'get',
  'find',
  'tell',
  'know',
  'any',
  'not',
  'but',
  'all',
  'may',
  'will',
  'would',
  'should',
  'there',
  'here',
  'please',
  'montgomery',
  'county',
]);

const SEARCH_SYNONYM_BRIDGES: [RegExp, string[]][] = [
  [/\b(kids|children|child|student|students|teen|youth)\b/i, ['youth', 'student', 'child', 'family']],
  [/\b(bus|buses|metro|commute|transit|rideon)\b/i, ['ride', 'transit', 'bus', 'mcdot', 'smartrip']],
  [/\b(trash|garbage|rubbish|waste|bin|bins|pickup)\b/i, ['trash', 'recycling', 'schedule', 'collection']],
  [/\b(rent|rental|lease|apartment|landlord|tenant|evict|eviction)\b/i, ['rent', 'housing', 'dhca', 'stabilization']],
  [/\b(food|hungry|groceries|stamps|ebt|snap|wic)\b/i, ['snap', 'food', 'hhs', 'benefits']],
  [/\b(doctor|clinic|insurance|medicaid|health|hospital|bills)\b/i, ['medicaid', 'health', 'hhs', 'dhhs']],
  [/\b(pothole|potholes|road|roads|street|streetlight|snow|sidewalk)\b/i, ['pothole', 'road', 'transit', 'dot', 'mc311']],
  [/\b(vote|voting|ballot|election|elections|polling)\b/i, ['voting', 'ballot', 'elections', 'voter']],
  [/\b(book|books|library|libraries|pool|pools|swim|park|parks|camp)\b/i, ['library', 'mcpl', 'parks', 'recreation']],
];

function extractMeaningfulTokens(query: string): {
  coreTokens: string[];
  expandedTokens: string[];
} {
  const cleaned = query
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/['’]/g, '')
    .replace(/[^a-z0-9\s-]/g, ' ')
    .split(/\s+/)
    .filter((tok) => tok.length >= 2);

  const nonStop = dropForeignFiller(cleaned).filter((tok) => !SEARCH_STOP_WORDS.has(tok));
  const coreTokens = Array.from(new Set(nonStop.length > 0 ? nonStop : cleaned));

  const expanded = new Set<string>(coreTokens);
  for (const [pattern, extras] of SEARCH_SYNONYM_BRIDGES) {
    if (pattern.test(query)) {
      for (const extra of extras) expanded.add(extra);
    }
  }
  return { coreTokens, expandedTokens: Array.from(expanded) };
}

// Every document is scored against the same query, so keep the last translation.
let lastTranslation: { query: string; result: TranslatedSearch | null } | null = null;

function translateOnce(query: string): TranslatedSearch | null {
  if (lastTranslation?.query !== query) lastTranslation = { query, result: translateSearch(query) };
  return lastTranslation.result;
}

const hasPhrase = (text: string, phrase: string) =>
  ['', 's', 'es'].some((plural) => ` ${text} `.includes(` ${phrase}${plural} `));

/** Scores a non-English query by its topics. Whole words only, so "bus" never finds "business". */
function scoreTranslatedSearch(
  doc: UnifiedSearchDocument,
  query: string,
  search: TranslatedSearch,
): number {
  const title = foldForSearch(doc.title);
  const summary = foldForSearch(doc.summary);
  const all = foldForSearch(`${doc.departmentName} ${doc.searchText}`);
  const weigh = (phrase: string) =>
    hasPhrase(title, phrase) ? 40 : hasPhrase(summary, phrase) ? 16 : hasPhrase(all, phrase) ? 6 : 0;

  // Staff can publish pages in other languages, so the original words count too.
  const original = foldForSearch(query);
  const isSpaced = /^[a-z0-9 ]+$/.test(original);
  let score = isSpaced ? weigh(original) : title.includes(original) ? 40 : all.includes(original) ? 6 : 0;
  for (const topic of search.topics) {
    const found = topic.find.reduce((sum, phrase) => sum + weigh(phrase), 0);
    if (found === 0) continue;
    score += found + (topic.boost ?? []).reduce((sum, phrase) => sum + weigh(phrase) / 4, 0);
  }
  if (score === 0) return 0;

  score += search.extraWords.reduce((sum, word) => sum + weigh(word) / 2, 0);
  return score + (doc.type === 'service' ? 4 : doc.type === 'hub' ? 3 : doc.type === 'department' ? 2 : 0);
}

/**
 * Lowest score worth showing next to a best match of `topScore`. Without it, "trash pickup" also
 * lists libraries and building permits, which share only a word like "schedule".
 */
export function weakMatchCutoff(topScore: number): number {
  return Math.min(topScore * 0.22, 20);
}

export function scoreSearchDocument(doc: UnifiedSearchDocument, query: string): number {
  return scoreDocument(doc, query) * (doc.weight ?? 1);
}

function scoreDocument(doc: UnifiedSearchDocument, query: string): number {
  const q = query.trim().toLowerCase();
  if (!q) return doc.type === 'hub' ? 12 : doc.type === 'service' ? 10 : doc.type === 'department' ? 8 : 5;

  const translated = translateOnce(q);
  if (translated) return scoreTranslatedSearch(doc, q, translated) * (doc.mc311 ? 0.5 : 1);

  const { coreTokens, expandedTokens } = extractMeaningfulTokens(q);
  if (doc.mc311) return scoreMc311Topic(doc.mc311, q, coreTokens);

  const titleLower = doc.title.toLowerCase();
  const summaryLower = doc.summary.toLowerCase();
  const deptLower = doc.departmentName.toLowerCase();

  let score = 0;
  if (titleLower === q) score += 120;
  else if (titleLower.startsWith(q)) score += 75;
  else if (titleLower.includes(q)) score += 50;

  if (summaryLower.includes(q)) score += 24;
  if (deptLower.includes(q)) score += 18;

  // Match core query terms with strong weighting
  let matchedCore = 0;
  for (const token of coreTokens) {
    if (titleLower.includes(token)) {
      score += 22;
      matchedCore++;
    } else if (deptLower.includes(token)) {
      score += 14;
      matchedCore++;
    } else if (summaryLower.includes(token)) {
      score += 10;
      matchedCore++;
    } else if (doc.searchText.includes(token)) {
      score += 6;
      matchedCore++;
    }
  }

  // Add light semantic/synonym bridge score for natural-language & multilingual queries
  let matchedExpanded = 0;
  for (const token of expandedTokens) {
    if (coreTokens.includes(token)) continue;
    if (titleLower.includes(token)) {
      score += 10;
      matchedExpanded++;
    } else if (summaryLower.includes(token) || doc.searchText.includes(token)) {
      score += 5;
      matchedExpanded++;
    }
  }

  // If the query has multiple core tokens, reward higher coverage rather than dropping partial hits
  if (coreTokens.length >= 2) {
    const coverage = matchedCore / coreTokens.length;
    if (matchedCore === 0 && matchedExpanded === 0) return 0;
    if (coverage >= 0.99) score += 24;
    else if (coverage >= 0.6) score += 12;
    else if (matchedCore === 1 && score < 12 && matchedExpanded === 0) return 0;
  } else if (matchedCore === 0 && matchedExpanded === 0 && score === 0) {
    return 0;
  }

  // ZIP code searches strongly promote Schedule Hub
  if (/\b20\d{3}\b/.test(q) && doc.id === 'hub-schedule') {
    score += 45;
  }

  if (score > 0) {
    if (doc.type === 'service') score += 4;
    if (doc.type === 'hub') score += 3;
    if (doc.type === 'department') score += 2;
  }

  return score;
}

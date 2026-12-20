import type { CMSDocument } from '../types/cms';
import type {
  CountyAlert,
  CountyDepartment,
  CountyEvent,
  CountyService,
  NewsItem,
} from '../types/county';

export type SearchResultType = 'service' | 'department' | 'document' | 'news' | 'event' | 'hub' | 'alert';

export type SearchAudienceFilter = 'all' | 'online' | 'residents' | 'business';

export interface UnifiedSearchDocument {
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
    | { kind: 'route'; hash: string };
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
      'Look up your weekly pickup day by ZIP code, check yard trim and recycling rules, and verify holiday collection slides.',
    departmentId: 'dep',
    departmentName: 'Environmental Protection (DEP)',
    metaLine: 'Tool · ZIP code schedule lookup',
    sortDate: 20261201,
    onlineAvailable: true,
    audiences: ['residents'],
    target: { kind: 'route', hash: '#schedule' },
  },
  {
    id: 'hub-mc311',
    type: 'hub',
    typeLabel: 'Hub & Guide',
    title: 'MC311 Service Center & Request Tracker',
    summary:
      'Submit non-emergency service requests online, report potholes or missed trash, or reach MC311 at 311 / 240-777-0311 (TTY 301-251-4850).',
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
      'Ride On bus routes, Zero-Fare Youth & Senior passes, Flash BRT, public parking garages, Vision Zero, and pothole/streetlight/snow reporting.',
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

export function buildUnifiedSearchIndex(input: {
  services: CountyService[];
  departments: CountyDepartment[];
  news: NewsItem[];
  events: CountyEvent[];
  alerts: CountyAlert[];
  documents?: CMSDocument[];
}): UnifiedSearchDocument[] {
  const docs: UnifiedSearchDocument[] = [];

  for (const hub of HUB_DOCUMENTS) {
    docs.push({
      ...hub,
      searchText: `${hub.title} ${hub.summary} ${hub.departmentName} ${hub.metaLine}`.toLowerCase(),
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

  return docs;
}

export function scoreSearchDocument(doc: UnifiedSearchDocument, query: string): number {
  const q = query.trim().toLowerCase();
  if (!q) return doc.type === 'hub' ? 12 : doc.type === 'service' ? 10 : doc.type === 'department' ? 8 : 5;

  const tokens = q.split(/\s+/).filter(Boolean);
  const titleLower = doc.title.toLowerCase();
  const summaryLower = doc.summary.toLowerCase();
  const deptLower = doc.departmentName.toLowerCase();

  let score = 0;
  if (titleLower === q) score += 100;
  else if (titleLower.startsWith(q)) score += 60;
  else if (titleLower.includes(q)) score += 40;

  if (summaryLower.includes(q)) score += 20;
  if (deptLower.includes(q)) score += 15;

  let matchedTokens = 0;
  for (const token of tokens) {
    if (titleLower.includes(token)) {
      score += 18;
      matchedTokens++;
    } else if (deptLower.includes(token)) {
      score += 10;
      matchedTokens++;
    } else if (summaryLower.includes(token)) {
      score += 8;
      matchedTokens++;
    } else if (doc.searchText.includes(token)) {
      score += 4;
      matchedTokens++;
    }
  }

  // Require all multi-word tokens to appear somewhere for precision at scale
  if (tokens.length > 1 && matchedTokens < tokens.length) {
    return 0;
  }

  if (score > 0) {
    if (doc.type === 'service') score += 4;
    if (doc.type === 'hub') score += 3;
    if (doc.type === 'department') score += 2;
  }

  return score;
}

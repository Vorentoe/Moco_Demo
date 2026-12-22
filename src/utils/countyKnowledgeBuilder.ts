import { COLLECTION_SCHEDULES } from '../data/countyData';
import type { CMSDocument, CMSPageLayout } from '../types/cms';
import type {
  CountyAlert,
  CountyDepartment,
  CountyEvent,
  CountyService,
  NewsItem,
} from '../types/county';

export interface RagKnowledgeChunk {
  id: string;
  kind: 'core' | 'hub' | 'alert' | 'schedule' | 'service' | 'department' | 'document' | 'news' | 'event';
  title: string;
  route: string;
  text: string;
  searchTokens: string;
  alwaysInclude?: boolean;
}

// Lightweight multilingual concept bridge so Spanish, French, Korean, and Chinese queries
// retrieve the exact matching English Montgomery County chunks and PDFs.
const MULTILINGUAL_BRIDGE: [RegExp, string][] = [
  [/renta|alquiler|desalojo|casero|inquilino|loyer|임대|집세|房租|租房/i, 'rent housing stabilization landlord tenant eviction dhca 5.2%'],
  [/basura|reciclaje|recolección|déchets|ordures|쓰레기|재활용|垃圾|回收/i, 'trash recycling yard trim schedule pickup zip dep'],
  [/comida|alimentos|beneficios|medicaid|snap|energía|salud|santé|건강|의료|식품|갱신|医疗|食物|福利/i, 'hhs dhhs snap medicaid food energy ohep meap crisis benefits renewal'],
  [/impuesto|impuestos|propiedad|multa|estacionamiento|taxe|세금|재산세|주차|税|房产税|停车/i, 'property tax finance parking ticket payments credit'],
  [/permiso|construcción|inspección|licencia|negocio|trabajo|empleo|permis|허가|사업|일자리|许可|商业|工作/i, 'dps building permit business license move grant jobs procurement'],
  [/biblioteca|libro|parque|recreación|bibliothèque|도서관|공원|图书馆|公园/i, 'library mcpl parks recreation senior center'],
  [/autobús|transporte|bache|calle|bus|버스|교통|도로|公交|交通/i, 'ride on bus transit dot pothole streetlight road'],
  [/emergencia|policía|bomberos|crisis|alerta|urgence|응급|경찰|위기|紧急|报警/i, '911 emergency alert montgomery crisis 240-777-4000 police fire'],
  [/intérprete|discapacidad|ada|accesibilidad|traducción|장애|통역|无障碍|翻译/i, 'ada asl interpreter translation accommodation language access mc311'],
];

const CORE_CONTACT_BLOCK = [
  'CORE EMERGENCY & CONTACT NUMBERS:',
  '- Life-threatening emergencies: 911',
  '- Mental health crisis center: 240-777-4000 (or call/text 988)',
  '- Police non-emergency: 301-279-8000',
  '- MC311 Customer Service Center: 311 inside county | 240-777-0311 | TTY 301-251-4850 | Mon-Fri 7 AM - 7 PM | 150+ languages | Route: #mc311',
  '- OIG Fraud, Waste & Abuse Hotline: 240-777-7644 | Route: #department/oig',
  '- Full Search & Documents Directory: Route #search',
].join('\n');

export function buildCountyRagChunks(data: {
  alerts: CountyAlert[];
  services: CountyService[];
  departments: CountyDepartment[];
  news: NewsItem[];
  events: CountyEvent[];
  documents?: CMSDocument[];
  pageLayouts?: CMSPageLayout[];
}): RagKnowledgeChunk[] {
  const chunks: RagKnowledgeChunk[] = [];

  const hubs: { id: string; title: string; route: string; text: string }[] = [
    {
      id: 'hub-housing',
      title: 'Housing & Rent Support Hub',
      route: '#housing',
      text: 'Route #housing — Housing & Rent Support: Eviction emergency help (DHCA 240-777-0311), Montgomery County Rent Stabilization cap (5.2% standard / 3.3% qualifying landlords in FY26-FY27), 90-day written notice rule, complaint finder covering County vs Rockville/Gaithersburg/Takoma Park carve-outs, MPDU affordable housing, landlord-tenant rights.',
    },
    {
      id: 'hub-hhs',
      title: 'Food, Health & Bills (DHHS) Hub',
      route: '#hhs',
      text: 'Route #hhs — Food, Health & Bills (DHHS): SNAP food assistance, Medicaid renewal notice (new Jan 1, 2027 federal rules context), WIC, energy/utility bill help (OHEP/MEAP), Stay Covered health check, Crisis Center 240-777-4000.',
    },
    {
      id: 'hub-business',
      title: 'Businesses, Jobs & Bids Hub',
      route: '#business',
      text: 'Route #business — Businesses, Jobs & Bids: County jobs & careers, MOVE business grants, procurement & vendor bidding, Business Center licensing, permitting (DPS).',
    },
    {
      id: 'hub-gov',
      title: 'Government, Council & Transparency Hub',
      route: '#government-hub',
      text: 'Route #government-hub — Government, Council & Transparency: Find my Councilmember, Open Budget, County Executive & Council, OIG, public records (MPIA).',
    },
    {
      id: 'hub-schedule',
      title: 'Trash & Recycling Schedule Hub',
      route: '#schedule',
      text: 'Route #schedule — Trash, Recycling, Yard Trim & Bulk Pickup Schedule lookup by ZIP code and holiday slide schedule.',
    },
    {
      id: 'hub-mc311',
      title: 'MC311 Service Request Hub',
      route: '#mc311',
      text: 'Route #mc311 — MC311 Service Request form (26 categories, direct routing, ADA/ASL/language accommodation requests, 311 / 240-777-0311 / TTY 301-251-4850).',
    },
    {
      id: 'hub-alerts',
      title: 'County Status & Emergency Alerts Hub',
      route: '#alerts',
      text: 'Route #alerts — County Operating Status & Emergency Alerts: Current county office/transit/library/trash operating status, active advisories, Alert Montgomery free SMS/email alerts, emergency hotlines (911, 988, Crisis Center 240-777-4000), and utility outage contacts (Pepco, BGE, WSSC Water).',
    },
    {
      id: 'hub-transit',
      title: 'Transit, Ride On & Roads Hub',
      route: '#transit',
      text: 'Route #transit — Transit, Ride On & Roads (MCDOT): Ride On bus routes, free Youth Cruiser and Senior/Disability SmarTrip fares, Flash BRT on US 29, Ride On Flex & Call-n-Ride, Bethesda/Silver Spring/Wheaton public parking garages (free Sundays & county holidays), pothole, streetlight, sidewalk, and snow plowing requests.',
    },
    {
      id: 'hub-parks-rec',
      title: 'Libraries, Parks & Recreation Hub',
      route: '#parks-rec',
      text: 'Route #parks-rec — Libraries, Parks & Recreation: 21 MCPL public library branches (free cards, no overdue fines, Wi-Fi hotspots, study rooms), County Recreation (free resident fitness passes, pools, senior centers, Rec Assist financial aid), and CUPF school/community space permits.',
    },
    {
      id: 'hub-voting',
      title: 'Elections & Voting Hub',
      route: '#voting',
      text: 'Route #voting — Elections & Voting (Board of Elections, 240-777-8500): Check voter registration, request a mail-in ballot, locate early voting centers and 24/7 ballot drop boxes, accessible voting machines & curbside voting, and paid Election Judge / student helper applications.',
    },
  ];

  for (const h of hubs) {
    chunks.push({
      id: h.id,
      kind: 'hub',
      title: h.title,
      route: h.route,
      text: h.text,
      searchTokens: `${h.title} ${h.text}`.toLowerCase(),
      alwaysInclude: true,
    });
  }

  for (const a of data.alerts.slice(0, 6)) {
    const text = `[ACTIVE ${a.level.toUpperCase()}] ${a.title}: ${a.detail} (Effective ${a.effectiveDate}, Route: ${a.targetSection})`;
    chunks.push({
      id: `alert-${a.id}`,
      kind: 'alert',
      title: a.title,
      route: a.targetSection || '#alerts',
      text,
      searchTokens: text.toLowerCase(),
      alwaysInclude: true,
    });
  }

  for (const s of COLLECTION_SCHEDULES) {
    const text = `ZIP ${s.zip} (${s.community}) Trash & Recycling Schedule: Trash ${s.trashDay}, Recycling ${s.recyclingDay}, Yard trim ${s.yardTrimDay}. Bulk pickup: ${s.bulkPickupInfo}. Drop-off: ${s.dropOffCenter}. Route: #schedule`;
    chunks.push({
      id: `sched-${s.zip}`,
      kind: 'schedule',
      title: `Collection Schedule ZIP ${s.zip} (${s.community})`,
      route: '#schedule',
      text,
      searchTokens: text.toLowerCase(),
    });
  }

  for (const s of data.services) {
    const stepsText = (s.steps || []).slice(0, 4).join(' | ');
    const text = `SERVICE: ${s.title} (${s.categoryLabel}, ${s.departmentName}, Route: #services, Office: #department/${s.departmentId}). ${s.shortDesc} Summary: ${s.summary} Fee: ${s.fee}. Estimated time: ${s.estimatedTime}. Phone: ${s.phone}. Hours: ${s.hours}. Steps: ${stepsText}`;
    chunks.push({
      id: `svc-${s.id}`,
      kind: 'service',
      title: s.title,
      route: '#services',
      text,
      searchTokens: `${text} ${(s.keywords || []).join(' ')}`.toLowerCase(),
    });
  }

  for (const d of data.departments) {
    const divText = (d.divisions || []).map((div) => div.name).slice(0, 6).join(', ');
    const text = `DEPARTMENT: ${d.name} (${d.abbreviation}, Route: #department/${d.id}). Mission: ${d.mission} Phone: ${d.phone}, TTY: ${d.tty}, Hours: ${d.hours}, Address: ${d.address}.${divText ? ` Divisions: ${divText}.` : ''}`;
    chunks.push({
      id: `dept-${d.id}`,
      kind: 'department',
      title: `${d.name} (${d.abbreviation})`,
      route: `#department/${d.id}`,
      text,
      searchTokens: `${text} ${d.category} ${d.overview || ''}`.toLowerCase(),
    });
  }

  for (const docItem of data.documents || []) {
    const excerpt = (docItem.extractedText || '').slice(0, 900);
    const text = `DOCUMENT (${docItem.docType.toUpperCase()}): ${docItem.title} (${docItem.departmentName}, Office: #department/${docItem.departmentId}, Search route: #search). Summary: ${docItem.summary}${excerpt ? ` Extracted guide text: ${excerpt}` : ''}`;
    chunks.push({
      id: `doc-${docItem.id}`,
      kind: 'document',
      title: docItem.title,
      route: '#search',
      text,
      searchTokens: `${text} ${docItem.fileName || ''} ${docItem.altText}`.toLowerCase(),
    });
  }

  for (const n of data.news) {
    const text = `NEWS (${n.department}, ${n.date}, Route: #news-events): ${n.title} — ${n.deck}`;
    chunks.push({
      id: `news-${n.id}`,
      kind: 'news',
      title: n.title,
      route: '#news-events',
      text,
      searchTokens: `${text} ${n.category} ${(n.body || []).slice(0, 2).join(' ')}`.toLowerCase(),
    });
  }

  for (const e of data.events) {
    const text = `EVENT (${e.dateDisplay}, ${e.timeDisplay}, ${e.location}, Route: #news-events): ${e.title} — ${e.summary} Accessibility: ${e.accessibility}`;
    chunks.push({
      id: `evt-${e.id}`,
      kind: 'event',
      title: e.title,
      route: '#news-events',
      text,
      searchTokens: `${text} ${e.categoryLabel}`.toLowerCase(),
    });
  }

  for (const layout of data.pageLayouts || []) {
    const route =
      layout.id === 'home'
        ? '#top'
        : layout.id.startsWith('dept-')
          ? `#department/${layout.id.slice(5)}`
          : `#${layout.id}`;
    for (const block of (layout.blocks || []).filter((b) => b.visible)) {
      const details = [
        block.body || '',
        ...(block.bullets || []),
        ...(block.faqs || []).map((fq) => `Q: ${fq.question} A: ${fq.answer}`),
        ...(block.stats || []).map((st) => `${st.value} ${st.label} (${st.note || ''})`),
        ...(block.links || []).map((lk) => `${lk.title}: ${lk.description}`),
      ]
        .filter(Boolean)
        .join(' ')
        .slice(0, 900);
      const text = `PAGE SECTION (${layout.pageTitle}, Route: ${route}): ${block.title} — ${details}`;
      chunks.push({
        id: `cms-${layout.id}-${block.id}`,
        kind: 'hub',
        title: `${block.title} (${layout.pageTitle})`,
        route,
        text,
        searchTokens: text.toLowerCase(),
      });
    }
  }

  return chunks;
}

/**
 * Retrieves the highest-relevance Montgomery County chunks (services, departments,
 * schedules, alerts, news, events, and extracted PDF/document passages) for a resident query.
 */
export function retrieveCountyKnowledgeForQuery(
  queryText: string,
  chunks: RagKnowledgeChunk[],
  maxRetrieved = 14,
): string {
  const expandedParts = [queryText];
  for (const [pattern, englishHints] of MULTILINGUAL_BRIDGE) {
    if (pattern.test(queryText)) {
      expandedParts.push(englishHints);
    }
  }
  const expanded = expandedParts.join(' ').toLowerCase();
  const tokens = Array.from(
    new Set(
      expanded
        .replace(/[^a-z0-9\s-]/g, ' ')
        .split(/\s+/)
        .filter((t) => t.length >= 2),
    ),
  );

  const alwaysIncluded = chunks.filter((c) => c.alwaysInclude);
  const candidates = chunks.filter((c) => !c.alwaysInclude);

  const scored = candidates
    .map((chunk) => {
      let score = 0;
      const titleLower = chunk.title.toLowerCase();
      for (const token of tokens) {
        if (/^\d{5}$/.test(token) && chunk.id === `sched-${token}`) {
          score += 80;
        }
        if (titleLower.includes(token)) score += 12;
        else if (chunk.searchTokens.includes(token)) score += 4;
      }
      if (score > 0 && chunk.kind === 'document') score += 5;
      if (score > 0 && chunk.kind === 'service') score += 4;
      return { chunk, score };
    })
    .filter((entry) => entry.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, maxRetrieved);

  // Fallback top services & documents if query was very general or non-Latin without bridge hit
  const selected =
    scored.length > 0
      ? scored.map((s) => s.chunk)
      : candidates
          .filter((c) => c.kind === 'service' || c.kind === 'document')
          .slice(0, 10);

  const lines: string[] = [CORE_CONTACT_BLOCK];

  lines.push('\nCORE PORTAL HUBS & ACTIVE ALERTS:');
  for (const c of alwaysIncluded) {
    lines.push(`- ${c.text}`);
  }

  lines.push(`\nRETRIEVED COUNTY RECORDS & DOCUMENTS (${selected.length} top matches):`);
  for (const c of selected) {
    lines.push(`- ${c.text}`);
  }

  return lines.join('\n').slice(0, 28000);
}

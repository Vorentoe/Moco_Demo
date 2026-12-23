import { dropForeignFiller, foldForSearch, translateSearch } from './searchTerms.ts';
import { MEDICAID_ADULT_LIMITS, SNAP_LIMITS, type IncomeLimitTable } from '../data/benefitLimits.ts';
import { COUNTY_HOLIDAYS } from '../data/countyHolidays.ts';
import { countyToday } from './collectionSlide.ts';
import { plannedServices } from './serviceStatus.ts';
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
  [/intérprete|discapacidad|\bada\b|accesibilidad|traducción|장애|통역|无障碍|翻译/i, 'ada asl interpreter translation accommodation language access mc311'],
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

function limitsText(table: IncomeLimitTable): string {
  const sizes = table.bySize.map(
    (amount, i) => `${i + 1} ${i ? 'people' : 'person'} $${amount.toLocaleString('en-US')}`,
  );
  return `${sizes.join(', ')}, each extra person add $${table.perExtraPerson.toLocaleString('en-US')}`;
}

function holidayText(): string {
  return Object.entries(COUNTY_HOLIDAYS)
    .map(([date, h]) => {
      const changes = [
        h.officesClosed && 'county offices closed',
        h.libraries === 'closed' && 'libraries closed',
        h.libraries === 'early' && 'libraries close by 6 PM',
        h.rideOn && `Ride On: ${h.rideOn}`,
        h.parking === 'Free' && 'county parking free',
      ].filter(Boolean);
      return `${date} ${h.name} (${changes.join(', ')})`;
    })
    .join('; ');
}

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

  // Rent figures, checked Dec 22, 2026:
  // https://www.montgomerycountymd.gov/department-housing-community-affairs/rent-stabilization/rent-stabilization-increases-limitations
  const hubs: { id: string; title: string; route: string; text: string }[] = [
    {
      id: 'hub-housing',
      title: 'Housing & Rent Support Hub',
      route: '#housing',
      text: 'Route #housing — Housing & Rent Support: Eviction emergency help (DHCA 240-777-0311), Montgomery County Rent Stabilization cap (5.2% for rent-stabilized units, July 1, 2026 to June 30, 2027; units exempt from rent stabilization are not under this cap, and the county encourages their landlords to stay within the 3.3% Voluntary Rent Guideline, which is required for MPDUs and other regulatory agreements), 90-day written notice rule, complaint finder covering County vs Rockville/Gaithersburg/Takoma Park carve-outs, MPDU affordable housing, landlord-tenant rights.',
    },
    {
      id: 'hub-hhs',
      title: 'Food, Health & Bills (DHHS) Hub',
      route: '#hhs',
      text: 'Route #hhs — Food, Health & Bills (DHHS): SNAP food assistance, Medicaid (SNAP and Medicaid have separate work rules; see the two WORK RULES records), WIC, energy/utility bill help (OHEP/MEAP), Stay Covered health check, Crisis Center 240-777-4000.',
    },
    // SNAP and Medicaid work rules, checked Dec 22, 2026. Keep them as two records so the AI
    // never answers about one program with the other's rules.
    // SNAP, including when current recipients are covered: https://dhs.maryland.gov/important-changes-snap-benefits/
    // SNAP pregnancy and student exemptions: sources beside 'hhs-snap-hours' in answerFinder.ts
    // Medicaid: https://www.marylandhealthconnection.gov/checkin/ and MEDICAID_DELAY_URL in HHSPage.tsx
    {
      id: 'rules-snap',
      title: 'SNAP (food stamps, EBT) work rules and income limits',
      route: '#hhs',
      text: `SNAP WORK RULES (SNAP only, NOT Medicaid. Route #hhs): In effect since November 1, 2025 for some adults ages 18 to 64. New applicants are covered right away; people who were getting SNAP before November 1, 2025 come under the rules at their next recertification. To meet them: 20 hours a week (80 a month) of paid work, volunteering, or job search or job training programs, or earnings of at least $217.50 a week. Someone who is covered, is not exempt and does not meet the rules can get SNAP for only three months. The Medicaid protection through June 30, 2027 does NOT apply to SNAP. Reasons the state may exempt someone include being pregnant, living with a child under 14, caring for someone who cannot care for themselves, having a disability, or being in school at least half-time (college students must also meet separate SNAP student rules). Other reasons exist, and the state decides. SNAP INCOME LIMIT before taxes, per month, ${SNAP_LIMITS.period}: ${limitsText(SNAP_LIMITS)}. Households with someone 60 or older or disabled may qualify above this limit. SNAP questions: Maryland DHS, 1-800-332-6347.`,
    },
    {
      id: 'rules-medicaid',
      title: 'Medicaid work rules and income limits',
      route: '#hhs',
      text: `MEDICAID WORK RULES (Medicaid only, NOT SNAP. Route #hhs): Start January 1, 2027 for some adults ages 19 to 64. Maryland will still ask people to verify, but will not end or deny Medicaid for not meeting the work rules through June 30, 2027. People should still answer every letter and renew on time. Ways to meet them in a month: 80 hours of any mix of paid work, school, job training and volunteering; earning at least $580 from a job; or school at least half-time. Reasons the state may exempt someone include being pregnant, caring for a child under 14 or a person with a disability, or a health condition that limits work. Maryland Health Connection decides. MEDICAID INCOME LIMIT for adults 19 to 64 before taxes, per month, ${MEDICAID_ADULT_LIMITS.period}: ${limitsText(MEDICAID_ADULT_LIMITS)}. Children, pregnant people, and people 65 or older, blind or disabled have different limits. Medicaid questions: Maryland Health Connection, 1-855-642-8572.`,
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
      text: 'Route #schedule — Trash, Recycling, Yard Trim & Bulk Pickup Schedule. Pickup days depend on street address; residents can enter their address on this page to see their day and any holiday change. Never state a pickup day for a ZIP code or neighborhood; send the resident to the address lookup. Rockville, Gaithersburg, Takoma Park, and some smaller towns run their own collection.',
    },
    {
      id: 'hub-mc311',
      title: 'How to contact MC311',
      route: '#mc311',
      text: 'Route #mc311 — How to contact MC311: links to the county’s own online request pages (potholes, streetlights, trees, bulk trash, housing complaints and more), the county’s request status page, and phone numbers (311 / 240-777-0311 / TTY 301-251-4850). This site cannot send a request to the county. Missed trash pickup is reported by phone.',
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
      text: 'Route #transit — Transit, Ride On & Roads (MCDOT): Ride On, Ride On extRa, Flex, and Flash buses are free for everyone with no card needed; Metrobus still charges a fare, with free rides on select routes for youth, seniors 65+, and riders with disabilities who tap an eligible SmarTrip card. Ride On bus routes, Flash BRT on US 29, Ride On Flex & Call-n-Ride, Bethesda/Silver Spring/Wheaton public parking garages (free Sundays & county holidays), pothole, streetlight, sidewalk, and snow plowing requests.',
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

  const holidays = `COUNTY HOLIDAY CLOSURES AND SCHEDULE CHANGES (Route: #alerts): ${holidayText()}.`;
  chunks.push({
    id: 'holidays',
    kind: 'schedule',
    title: 'County holiday closures for offices, libraries and Ride On',
    route: '#alerts',
    text: holidays,
    searchTokens: `${holidays} library open hours`.toLowerCase(),
  });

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
    const siteHours = (d.locations || []).map((l) => `${l.name}: ${l.hours}`).join('; ');
    const text = `DEPARTMENT: ${d.name} (${d.abbreviation}, Route: #department/${d.id}). Mission: ${d.mission} Phone: ${d.phone}, TTY: ${d.tty}, Hours: ${d.hours}, Address: ${d.address}.${divText ? ` Divisions: ${divText}.` : ''}${siteHours ? ` Hours at some locations: ${siteHours}.` : ''}`;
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
  const topics = translateSearch(queryText)?.topics ?? [];
  const expandedParts = [foldForSearch(queryText), ...topics.flatMap((t) => [...t.find, ...(t.boost ?? [])])];
  for (const [pattern, englishHints] of MULTILINGUAL_BRIDGE) {
    if (pattern.test(queryText)) {
      expandedParts.push(englishHints);
    }
  }
  const expanded = expandedParts.join(' ').toLowerCase();
  const tokens = Array.from(
    new Set(
      dropForeignFiller(expanded.replace(/[^a-z0-9\s-]/g, ' ').split(/\s+/)).filter((t) => t.length >= 2),
    ),
  );

  const alwaysIncluded = chunks.filter((c) => c.alwaysInclude);
  const candidates = chunks.filter((c) => !c.alwaysInclude);

  const scored = candidates
    .map((chunk) => {
      let score = 0;
      const titleLower = chunk.title.toLowerCase();
      for (const token of tokens) {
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

  const today = countyToday();
  lines.push(`\nPLANNED COUNTY SERVICES FOR ${today} (not a live open or closed signal):`);
  for (const s of plannedServices(today)) {
    const upcoming = s.upcoming.length ? ` Next 7 days: ${s.upcoming.join('; ')}.` : '';
    lines.push(`- ${s.service}: ${s.today}. ${s.detail}${upcoming} Route: ${s.route}`);
  }

  lines.push(`\nRETRIEVED COUNTY RECORDS & DOCUMENTS (${selected.length} top matches):`);
  for (const c of selected) {
    lines.push(`- ${c.text}`);
  }

  return lines.join('\n').slice(0, 28000);
}

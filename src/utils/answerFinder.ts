import { COUNTY_EVENTS, COUNTY_SERVICES, NEWS_ITEMS } from '../data/countyData';
import { isUpcomingEvent } from './upcomingEvents';
import { ALL_DEPARTMENTS } from '../data/departmentDetails';
import type { CountyService } from '../types/county';

export interface SiteAnswer {
  id: string;
  question: string;
  answer: string;
  sourceLabel: string;
  actionLabel: string;
  target:
    | { kind: 'service'; service: CountyService }
    | { kind: 'department'; id: string }
    | {
        kind: 'route';
        hash:
          | '#housing'
          | '#hhs'
          | '#business'
          | '#government-hub'
          | '#news-events'
          | '#schedule'
          | '#mc311'
          | '#alerts';
      };
  score: number;
}

interface IndexedEntry {
  id: string;
  title: string;
  answer: string;
  sourceLabel: string;
  actionLabel: string;
  searchText: string;
  target: SiteAnswer['target'];
  boost?: number;
  /** Set when the answer is true for only one of these programs. */
  program?: BenefitProgram;
}

type BenefitProgram = 'snap' | 'medicaid';

/** The program a question is about, when it names exactly one. */
function namedProgram(query: string): BenefitProgram | null {
  const snap = /\b(snap|food\s*stamps?|ebt)\b/i.test(query);
  const medicaid = /\bmedicaid\b/i.test(query);
  if (snap === medicaid) return null;
  return snap ? 'snap' : 'medicaid';
}

const STOP_WORDS = new Set([
  'do',
  'to',
  'me',
  'the',
  'and',
  'for',
  'with',
  'that',
  'this',
  'from',
  'have',
  'what',
  'when',
  'where',
  'who',
  'how',
  'can',
  'does',
  'are',
  'you',
  'your',
  'our',
  'was',
  'were',
  'will',
  'would',
  'should',
  'about',
  'into',
  'need',
  'want',
  'help',
  'get',
  'find',
  'tell',
  'know',
  'any',
  'not',
  'but',
  'all',
  'may',
  'use',
  'has',
  'had',
  'there',
  'here',
  'they',
  'them',
  'their',
  'much',
  'many',
  'please',
  'county',
  'montgomery',
]);

function tokenize(input: string): string[] {
  return input
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter((tok) => tok.length >= 2 && !STOP_WORDS.has(tok));
}

let cachedIndex: IndexedEntry[] | null = null;

function buildIndex(): IndexedEntry[] {
  if (cachedIndex) return cachedIndex;
  const entries: IndexedEntry[] = [];

  // 1. High-value interactive Housing & Rent tools
  entries.push(
    {
      id: 'tool-rent-cap',
      title: 'Is my rent increase allowed? (5.2% Rent Stabilization cap)',
      answer:
        'Most licensed rentals 23+ years old are rent-stabilized and capped at a 5.2% increase from July 1, 2026 to June 30, 2027 (never more than 6%). Newer/exempt units follow the 3.3% Voluntary Rent Guideline.',
      sourceLabel: 'Housing Support · Rent Calculator',
      actionLabel: 'Check my rent increase',
      searchText:
        'rent increase raise stabilization cap 5.2 3.3 landlord percentage lease allowed limit apartment renew too high',
      target: { kind: 'route', hash: '#housing' },
      boost: 6,
    },
    {
      id: 'tool-eviction-help',
      title: 'Eviction notice, behind on rent, or utility shutoff',
      answer:
        'Call 311 or 240-777-0311 (weekdays 7 AM–7 PM) and say "housing emergency" to connect with eviction prevention, rental relief, and tenant legal referrals through DHCA and HHS.',
      sourceLabel: 'Housing Support · Emergency Help',
      actionLabel: 'Open Housing Support',
      searchText:
        'eviction notice behind on rent cant pay shutoff utility disconnect homeless emergency shelter court date assistance relief',
      target: { kind: 'route', hash: '#housing' },
      boost: 6,
    },
    {
      id: 'tool-housing-complaint',
      title: 'Where to report repairs, heat, mold, pests, or deposit disputes',
      answer:
        'Use the 4-question Housing Complaint Finder to see whether to file with Montgomery County DHCA, or directly with the City of Rockville, Gaithersburg, or Takoma Park.',
      sourceLabel: 'Housing Support · Complaint Finder',
      actionLabel: 'Find where to file',
      searchText:
        'landlord repair no heat mold pests roaches mice leak deposit security lease complaint rockville gaithersburg takoma park code violation',
      target: { kind: 'route', hash: '#housing' },
      boost: 5,
    },
    {
      id: 'tool-languages-ada',
      title: 'How to get translation (150+ languages), ASL, or ADA accommodations',
      answer:
        'Call 311 (or 240-777-0311) and press 2 for Spanish, or stay on the line for free live interpretation in 150+ languages. For ASL, CART, Braille, or large print, call ADA Title II Compliance at 240-777-6197 (TTY 301-251-4850).',
      sourceLabel: 'Accessibility & Language Support',
      actionLabel: 'Open General Services & ADA',
      searchText:
        'language translate translation spanish french chinese amharic interpreter asl deaf hearing tty braille large print cart caption wheelchair ada accommodation',
      target: { kind: 'department', id: 'dgs' },
      boost: 4,
    },
    {
      id: 'hhs-medicaid-rules',
      program: 'medicaid',
      title: 'Do the new 2027 Medicaid work rules apply to me?',
      answer:
        'Maryland announced that adults will not lose or be denied Medicaid through June 30, 2027 for not meeting the new work-reporting rules. Other changes begin Jan 1, 2027—use the Stay Covered Check on the HHS page to check exemptions.',
      sourceLabel: 'HHS · Food, Health & Bills',
      actionLabel: 'Open Stay Covered check',
      searchText:
        'medicaid work rules requirements 2027 reporting 80 hours hours exempt exemptions lose coverage health insurance renewal',
      target: { kind: 'route', hash: '#hhs' },
      boost: 6,
    },
    // Medicaid and SNAP have separate work rules. Checked Dec 22, 2026:
    // https://www.marylandhealthconnection.gov/checkin/
    // https://dhs.maryland.gov/important-changes-snap-benefits/
    // SNAP pregnancy and student exemptions: Maryland DHS Action Transmittal 26-09, page 7,
    // https://dhs.maryland.gov/documents/FIA/Action%20Transmittals-AT%20-%20Information%20Memo-IM/AT-IM2026/26-09%20AT%20H.R.%201%202025%20Modifications%20to%20SNAP%20Work%20Requirements%20for%20ABAWD%20combined%20new.pdf
    // and https://www.fns.usda.gov/snap/work-requirements (parts of that page show older rules).
    {
      id: 'hhs-medicaid-hours',
      program: 'medicaid',
      title: 'What counts toward 80 monthly hours for Medicaid?',
      answer:
        'Any mix of paid work, school, job training and volunteering counts. Earning at least $580 a month from a job or attending school at least half-time also meets the rule. The rules start January 1, 2027 for some adults ages 19 to 64, but no one will lose or be denied Medicaid through June 30, 2027 for not meeting them. You may be exempt if you are pregnant, care for a child under 14 or a person with a disability, or have a health condition that limits work.',
      sourceLabel: 'HHS · Medicaid Work Rules',
      actionLabel: 'Open Stay Covered check',
      searchText:
        '80 hours medicaid health insurance volunteer volunteering work training school job benefits count',
      target: { kind: 'route', hash: '#hhs' },
      boost: 6,
    },
    {
      id: 'hhs-snap-hours',
      program: 'snap',
      title: 'SNAP work rules: what counts toward 80 monthly hours?',
      answer:
        'Paid work, volunteering, and job search or job training programs count. You need 20 hours a week (80 a month), or earnings of at least $217.50 a week. These rules have applied since November 1, 2025 to some adults ages 18 to 64. If they apply to you and you do not meet them, you can get SNAP for only three months. You may be exempt if you are pregnant, live with a child under 14, care for someone who cannot care for themselves, have a disability, or are in school at least half-time. College students must also meet separate SNAP student rules.',
      sourceLabel: 'HHS · SNAP Work Rules',
      actionLabel: 'Open HHS Benefits page',
      searchText:
        '80 hours snap food stamps ebt requirements exempt exemptions volunteer volunteering lost snap get it back work training school benefits count',
      target: { kind: 'route', hash: '#hhs' },
      boost: 6,
    },
    {
      id: 'biz-bids-grants',
      title: 'How to start a business, apply for MOVE grants, or bid on county contracts',
      answer:
        'Visit the Businesses, Jobs & Procurement hub for Business Center counseling, MOVE expansion grants, WorkSource hiring help, permits, and open Office of Procurement solicitations (240-740-7600).',
      sourceLabel: 'Businesses & Procurement Hub',
      actionLabel: 'Open Businesses & Jobs',
      searchText:
        'business start expand move grant procurement bids contracts solicitation rfp vendor mcedc worksource license',
      target: { kind: 'route', hash: '#business' },
      boost: 6,
    },
    {
      id: 'gov-councilmember',
      title: 'How to find my Councilmember, Council meetings, Open Budget, or dataMontgomery',
      answer:
        'Open the Government & Civic Transparency page for County Executive Will Jawando, County Council & Concejo del Condado links, district lookup guidance, Open Budget, dataMontgomery, and CountyStat.',
      sourceLabel: 'Government & Transparency',
      actionLabel: 'Open Government page',
      searchText:
        'councilmember council district legislation budget open budget datamontgomery countystat will jawando executive meeting hearing',
      target: { kind: 'route', hash: '#government-hub' },
      boost: 5,
    },
    {
      id: 'gov-oig-fraud',
      title: 'How to report fraud, waste, or abuse in county government',
      answer:
        'Contact the independent Office of the Inspector General (OIG) Fraud Hotline at 240-777-7644 or email ig@montgomerycountymd.gov. Reports can be made confidentially.',
      sourceLabel: 'Inspector General (OIG)',
      actionLabel: 'Open OIG office page',
      searchText:
        'fraud waste abuse report inspector general oig hotline corruption complaint confidential',
      target: { kind: 'department', id: 'oig' },
      boost: 5,
    },
    {
      id: 'alert-montgomery-faq',
      title: 'How to sign up for Alert Montgomery emergency text & weather alerts',
      answer:
        'Subscribe to free text, email, or voice alerts for severe weather, traffic closures, and public safety advisories tailored to your ZIP code through Alert Montgomery (OEMHS).',
      sourceLabel: 'Alerts & Updates',
      actionLabel: 'Open Alerts & Updates',
      searchText:
        'alert montgomery emergency weather snow traffic text email subscribe newsletter esubscription updates',
      target: { kind: 'route', hash: '#alerts' },
      boost: 5,
    },
  );

  // 2. Collection day lookup
  entries.push({
    id: 'collection-day',
    title: 'Find your trash & recycling pickup day',
    answer:
      'Pickup days depend on your street address. Enter your address to see your day and any holiday change. Rockville, Gaithersburg, Takoma Park, and some smaller towns run their own collection.',
    sourceLabel: 'Collection Day Lookup',
    actionLabel: 'Look up your address',
    searchText:
      'trash recycling garbage yard trim pickup collection day schedule bin curb zip code address',
    target: { kind: 'route', hash: '#schedule' },
    boost: 5,
  });

  // 3. All Department FAQs (exact answers!)
  for (const dept of ALL_DEPARTMENTS) {
    for (const faq of dept.faqs || []) {
      entries.push({
        id: `faq-${dept.id}-${faq.question.slice(0, 20)}`,
        title: faq.question,
        answer: faq.answer,
        sourceLabel: `${dept.name} (${dept.abbreviation}) · FAQ`,
        actionLabel: `Open ${dept.abbreviation} page`,
        searchText: `${faq.question} ${faq.answer} ${dept.name} ${dept.abbreviation} ${dept.category}`,
        target: { kind: 'department', id: dept.id },
        boost: 4,
      });
    }

    // Programs inside each department
    for (const prog of dept.programs || []) {
      entries.push({
        id: `prog-${dept.id}-${prog.title.slice(0, 20)}`,
        title: prog.title,
        answer: `${prog.description}${prog.eligibility ? ` Eligibility: ${prog.eligibility}.` : ''}`,
        sourceLabel: `${dept.name} (${dept.abbreviation}) · Program`,
        actionLabel: `Open ${dept.abbreviation} page`,
        searchText: `${prog.title} ${prog.description} ${prog.eligibility || ''} ${dept.name} ${dept.abbreviation}`,
        target: { kind: 'department', id: dept.id },
        boost: 2,
      });
    }
  }

  // 4. Resident Services (fees, steps, times)
  for (const svc of COUNTY_SERVICES) {
    entries.push({
      id: `svc-${svc.id}`,
      title: svc.title,
      answer: `${svc.summary} Typical time: ${svc.estimatedTime}. Fee: ${svc.fee}.`,
      sourceLabel: `${svc.departmentName} · Service`,
      actionLabel: 'View steps & details',
      searchText: `${svc.title} ${svc.shortDesc} ${svc.summary} ${svc.departmentName} ${svc.keywords.join(' ')} ${svc.fee}`,
      target: { kind: 'service', service: svc },
      boost: 3,
    });
  }

  // 5. News & Upcoming Events
  for (const item of NEWS_ITEMS) {
    entries.push({
      id: `news-${item.id}`,
      title: item.title,
      answer: item.deck,
      sourceLabel: `County News · ${item.date}`,
      actionLabel: 'Read news update',
      searchText: `${item.title} ${item.deck} ${item.category} ${item.department}`,
      target: { kind: 'route', hash: '#news-events' },
    });
  }

  for (const evt of COUNTY_EVENTS.filter((e) => isUpcomingEvent(e))) {
    entries.push({
      id: `evt-${evt.id}`,
      title: evt.title,
      answer: `${evt.dateDisplay}, ${evt.timeDisplay} at ${evt.location}. ${evt.summary} (${evt.accessibility})`,
      sourceLabel: `Upcoming Event · ${evt.categoryLabel}`,
      actionLabel: 'See upcoming events',
      searchText: `${evt.title} ${evt.summary} ${evt.location} ${evt.categoryLabel} event meeting hearing`,
      target: { kind: 'route', hash: '#news-events' },
    });
  }

  cachedIndex = entries;
  return entries;
}

export function findSiteAnswers(query: string, limit = 3): SiteAnswer[] {
  const trimmed = query.trim();
  if (trimmed.length < 3) return [];

  const qLower = trimmed.toLowerCase();
  const tokens = tokenize(trimmed);
  const isBareZip = /^20\d{3}$/.test(trimmed);
  const program = namedProgram(trimmed);

  const entries = buildIndex();
  const scored: SiteAnswer[] = [];

  for (const entry of entries) {
    // SNAP and Medicaid rules differ, so never answer a question about one with the other.
    if (program && entry.program && entry.program !== program) continue;

    let score = 0;

    // A ZIP code on its own is almost always a pickup day question
    if (isBareZip && entry.id === 'collection-day') {
      score += 40;
    }

    // Phrase match in title
    if (entry.title.toLowerCase().includes(qLower)) {
      score += 18;
    }

    // Token matches
    let matchedCount = 0;
    const titleLower = entry.title.toLowerCase();
    for (const tok of tokens) {
      if (titleLower.includes(tok)) {
        score += 6;
        matchedCount++;
      } else if (entry.searchText.toLowerCase().includes(tok)) {
        score += 3;
        matchedCount++;
      }
    }

    if (tokens.length > 0 && matchedCount === 0 && score === 0) continue;
    if (tokens.length >= 2 && matchedCount === 1 && score < 8) continue;

    if (score > 0) {
      score += entry.boost || 0;
      scored.push({
        id: entry.id,
        question: entry.title,
        answer: entry.answer,
        sourceLabel: entry.sourceLabel,
        actionLabel: entry.actionLabel,
        target: entry.target,
        score,
      });
    }
  }

  scored.sort((a, b) => b.score - a.score);
  return scored.slice(0, limit);
}

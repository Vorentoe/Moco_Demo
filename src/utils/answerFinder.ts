import { COUNTY_EVENTS, COUNTY_SERVICES, NEWS_ITEMS } from '../data/countyData';
import {
  MEDICAID_ADULT_LIMITS,
  SNAP_LIMITS,
  type IncomeLimitTable,
} from '../data/benefitLimits';
import {
  FOOD_ASSISTANCE_LINK,
  OFFICIAL_LOCATION_LINKS,
  OFFICIAL_SERVICE_LINKS,
  type OfficialLink,
} from '../data/officialLinks';
import { isUpcomingEvent } from './upcomingEvents';
import { ALL_DEPARTMENTS } from '../data/departmentDetails';
import type { CountyService } from '../types/county';

export interface SiteAnswer {
  id: string;
  question: string;
  answer: string;
  sourceLabel: string;
  actionLabel: string;
  /** Official page to open for this answer, shown beside it. */
  officialLink?: OfficialLink;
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
  officialLink?: OfficialLink;
  searchText: string;
  target: SiteAnswer['target'];
  boost?: number;
  /** Set when the answer is true for only one of these programs. */
  program?: BenefitProgram;
  /** Set when the answer fits only some questions, whatever words they share. */
  onlyWhen?: (query: string) => boolean;
  /** Set when passing `onlyWhen` is enough, even if the question shares few words. */
  sureMatch?: boolean;
}

type BenefitProgram = 'snap' | 'medicaid';

const PROGRAM_NAMES: Record<BenefitProgram, RegExp> = {
  snap: /\b(snap|food\s*stamps?|ebt|cupones\s+de\s+(alimentos|comida)|estampillas|(coupons|bons)\s+alimentaires)\b|食品券|粮食券|糧食券/i,
  medicaid: /\bmedicaid\b/i,
};

function programsIn(text: string): BenefitProgram[] {
  return (['snap', 'medicaid'] as const).filter((name) => PROGRAM_NAMES[name].test(text));
}

const INCOME_WORDS = /\b(income|earn\w*|eligib\w*|qualif\w*|ingresos?|revenus?)\b|收入/i;

const FOOD_HELP_WORDS =
  /\b(hungry|hunger|starving|groceries|soup kitchens?|(free|hot) meals?|food\s*(pantry|pantries|banks?|help|assistance|distributions?|giveaways?|resources?|near|now|today|tonight)|(free|need|emergency|find|get|no|afford|want|for|out of|some)\s+(\w+\s+)?food)\b|^food$/i;
/** Food topics that are not about getting food: business rules, compost, giving, and work rules. */
const OTHER_FOOD_TOPICS =
  /\b(licen[sc]\w*|permits?|trucks?|business\w*|restaurants?|vendors?|handlers?|inspect\w*|safety|service|scraps?|compost\w*|waste|recycl\w*|donat\w*|volunteer\w*|work\s+(rules?|requirements?|hours)|income|energy|appl(y|ying|ication))\b/i;

/** Whether someone is looking for food itself, not for SNAP or Medicaid rules. */
function isFoodHelpQuestion(query: string): boolean {
  return (
    FOOD_HELP_WORDS.test(query) && !OTHER_FOOD_TOPICS.test(query) && programsIn(query).length === 0
  );
}

/** Words that leave an income-limit question without a topic of its own. */
const GENERIC_INCOME_QUESTION =
  /^(what|is|are|the|an?|my|for|to|of|do|i|we|how|much|can|me|and|still|get|qualify|income|limits?|maximum|max|monthly|benefits?|earn|make|family|household|people|person|\d+)$/i;

function asksIncomeLimit(query: string): boolean {
  if (!INCOME_WORDS.test(query)) return false;
  return (
    programsIn(query).length > 0 ||
    (query.match(/\w+/g) ?? []).every((word) => GENERIC_INCOME_QUESTION.test(word))
  );
}

const asksBusFare = (query: string) =>
  /\b(bus|buses|metro|metrobus|metrorail|ride on|smartrip|trains?)\b/i.test(query) &&
  /\b(fares?|costs?|prices?|how much|free|pay|pass|passes|tickets?|smartrip)\b/i.test(query) &&
  !/\bparking\b/i.test(query);

/** Keeps the work-rule answers out of searches such as "volunteer" or "jobs". */
const asksWorkRules = (query: string) =>
  programsIn(query).length > 0 ||
  /\b(work|hours?|rules?|requirements?|exempt\w*|benefits?|coverage|insurance)\b/i.test(query);

const asksLibraryHours = (query: string) =>
  /\blibrar(y|ies)\b/i.test(query) &&
  /\b(hours?|open|opens|close|closed|closes|times?)\b/i.test(query);

const OTHER_SCRIPT =
  /[¿¡]|[\p{Script=Han}\p{Script=Hangul}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Ethiopic}\p{Script=Arabic}\p{Script=Cyrillic}]/u;
/** Accents are removed before these are compared. One is enough to tell. */
const SPANISH_FRENCH_WORDS = new Set(
  'necesito donde cuando cuanto cual cuales que como puedo quiero ayuda basura impuestos comida alimentos permiso trabajo beneficios ingresos renta reglas perder pagar escuela biblioteca vivienda salud quand quel quelle quels quelles pourquoi combien payer impots regles ordures dechets bibliotheque nourriture logement loyer travail revenu revenus perdre puis je suis'.split(
    ' ',
  ),
);
/** Short words that also appear in English names such as El Salvador, so two are needed. */
const SPANISH_FRENCH_SMALL_WORDS = new Set(
  'de la el los las del mi mis para con una un en por y es le les des du et est mes mon ma pour ou sur une dans au aux'.split(
    ' ',
  ),
);

function isOtherLanguage(query: string): boolean {
  if (OTHER_SCRIPT.test(query)) return true;
  const words = splitWords(query);
  return (
    words.some((word) => SPANISH_FRENCH_WORDS.has(word)) ||
    words.filter((word) => SPANISH_FRENCH_SMALL_WORDS.has(word)).length >= 2
  );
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
  'my',
  'is',
  'it',
  'of',
  'in',
  'on',
  'at',
  'if',
  'we',
  'an',
  'or',
  'by',
  'be',
  'am',
  'as',
  'so',
]);

function splitWords(input: string): string[] {
  return input
    .toLowerCase()
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter(Boolean);
}

function tokenize(input: string): string[] {
  return splitWords(input).filter((tok) => tok.length >= 2 && !STOP_WORDS.has(tok));
}

/** Words whose ending is part of their meaning: parking is not about parks. */
const FIXED_WORDS = new Set(['news', 'parking', 'housing', 'building']);

function singular(word: string): string {
  if (FIXED_WORDS.has(word) || word.length < 4) return word;
  if (word.endsWith('ies')) return `${word.slice(0, -3)}y`;
  if (/(ss|x|z|ch|sh)es$/.test(word)) return word.slice(0, -2);
  return /[^sui]s$/.test(word) ? word.slice(0, -1) : word;
}

/** The word itself plus what is left without a plural, -ed or -ing ending. */
function baseForms(word: string): string[] {
  const forms = [word, singular(word)];
  if (word.endsWith('buses')) forms.push(word.slice(0, -2));
  const verb = FIXED_WORDS.has(word) ? undefined : word.match(/^(.{3,})(ed|ing)$/)?.[1];
  if (verb) {
    forms.push(verb, `${verb}e`);
    if (/([^aeiou])\1$/.test(verb)) forms.push(verb.slice(0, -1));
  }
  return forms;
}

const WORD_ENDINGS = /^(rs?|ers?|ors?|als?|ions?|ations?|ments?|ances?|ages?|ables?|ly)$/;

/** Rent and rental, or recycle and recyclables, but not bus and business. */
function isWordWithEnding(short: string, long: string): boolean {
  if (short.length < 4 || long.length <= short.length) return false;
  if (long.startsWith(short)) return WORD_ENDINGS.test(long.slice(short.length));
  const stem = short.slice(0, -1);
  return (
    short.endsWith('e') &&
    stem.length >= 4 &&
    long.startsWith(stem) &&
    WORD_ENDINGS.test(long.slice(stem.length))
  );
}

export function isSameWord(a: string, b: string): boolean {
  const formsA = baseForms(a);
  const formsB = baseForms(b);
  return formsA.some((x) =>
    formsB.some((y) => x === y || isWordWithEnding(x, y) || isWordWithEnding(y, x)),
  );
}

interface SearchIndex {
  entries: (IndexedEntry & {
    titleWords: Set<string>;
    allWords: Set<string>;
    phrases: { exact: string; singular: string };
  })[];
  vocabulary: string[];
}

/** Every word on the site that a search word stands for. */
function matchingWords(token: string, vocabulary: string[]): string[] {
  const same = vocabulary.filter((word) => isSameWord(token, word));
  if (same.length > 0 || token.length < 4) return same;
  // Not a word the site uses, so it may be half typed.
  return vocabulary.filter((word) => word.startsWith(token));
}

function asPhrases(text: string): { exact: string; singular: string } {
  const words = splitWords(text);
  return { exact: ` ${words.join(' ')} `, singular: ` ${words.map(singular).join(' ')} ` };
}

const formatDollars = (amount: number) => `$${amount.toLocaleString('en-US')}`;

function listLimits(table: IncomeLimitTable): string {
  const sizes = table.bySize.map(
    (limit, i) => `${i + 1} ${i === 0 ? 'person' : 'people'} ${formatDollars(limit)}`,
  );
  return `${sizes.join('; ')}. Add ${formatDollars(table.perExtraPerson)} for each person after ${table.bySize.length}.`;
}

let cachedIndex: SearchIndex | null = null;

function buildIndex(): SearchIndex {
  if (cachedIndex) return cachedIndex;
  const entries: IndexedEntry[] = [];

  // 1. High-value interactive Housing & Rent tools
  entries.push(
    // Checked Dec 22, 2026:
    // https://www.montgomerycountymd.gov/department-housing-community-affairs/rent-stabilization/rent-stabilization-increases-limitations
    {
      id: 'tool-rent-cap',
      title: 'Is my rent increase allowed? (5.2% Rent Stabilization cap)',
      answer:
        'Most licensed rentals 23+ years old are rent-stabilized and capped at a 5.2% increase from July 1, 2026 to June 30, 2027 (never more than 6%). For most exempt units, such as newer buildings, the 3.3% rent guideline is voluntary, and landlords are strongly encouraged to follow it. It is required for MPDUs and units under other regulatory agreements.',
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
        'landlord repair no heat mold pests roaches mice leak deposit security lease complaint rockville gaithersburg takoma code violation',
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
        'Maryland announced that adults will not lose or be denied Medicaid through June 30, 2027 for not meeting the new work-reporting rules. Maryland will still ask you to verify, so answer any letter you get. Other changes begin Jan 1, 2027—use the Stay Covered Check on the HHS page to check exemptions.',
      sourceLabel: 'HHS · Food, Health & Bills',
      actionLabel: 'Open Stay Covered check',
      searchText:
        'medicaid work rules requirements 2027 reporting 80 hours hours exempt exemptions lose losing coverage benefits health insurance renewal',
      target: { kind: 'route', hash: '#hhs' },
      boost: 6,
      onlyWhen: asksWorkRules,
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
        'Any mix of paid work, school, job training and volunteering counts. Earning at least $580 a month from a job or attending school at least half-time also meets the rule. The rules start January 1, 2027 for some adults ages 19 to 64, but no one will lose or be denied Medicaid through June 30, 2027 for not meeting them. Maryland will still ask you to verify, so answer any letter you get. You may be exempt if you are pregnant, care for a child under 14 or a person with a disability, or have a health condition that limits work.',
      sourceLabel: 'HHS · Medicaid Work Rules',
      actionLabel: 'Open Stay Covered check',
      searchText:
        '80 hours medicaid health insurance volunteer volunteering work training school job benefits count',
      target: { kind: 'route', hash: '#hhs' },
      boost: 6,
      onlyWhen: asksWorkRules,
    },
    {
      id: 'hhs-snap-hours',
      program: 'snap',
      title: 'SNAP work rules: what counts toward 80 monthly hours?',
      answer:
        'Paid work, volunteering, and job search or job training programs count. You need 20 hours a week (80 a month), or earnings of at least $217.50 a week. These rules have applied since November 1, 2025 to some adults ages 18 to 64. If you already got SNAP before then, they apply from your next recertification. If they apply to you and you do not meet them, you can get SNAP for only three months. You may be exempt if you are pregnant, live with a child under 14, care for someone who cannot care for themselves, have a disability, or are in school at least half-time. College students must also meet separate SNAP student rules.',
      sourceLabel: 'HHS · SNAP Work Rules',
      actionLabel: 'Open HHS Benefits page',
      searchText:
        '80 hours snap food stamps ebt requirements exempt exemptions volunteer volunteering lost lose losing snap get it back work training school benefits count',
      target: { kind: 'route', hash: '#hhs' },
      boost: 6,
      onlyWhen: asksWorkRules,
    },
    {
      id: 'hhs-snap-income',
      program: 'snap',
      title: 'What is the income limit for SNAP?',
      answer: `For most Maryland households, monthly income before taxes can be up to: ${listLimits(SNAP_LIMITS)} These limits apply ${SNAP_LIMITS.period}. Households with someone who is 60 or older or has a disability may qualify with more. Your benefit amount also depends on costs such as housing.`,
      sourceLabel: 'HHS · SNAP Income Limits',
      actionLabel: 'Check your household on the HHS page',
      officialLink: { label: 'Official SNAP income limits', url: SNAP_LIMITS.sourceUrl },
      searchText: 'snap food stamps ebt income limit limits qualify eligible eligibility earn household family people',
      target: { kind: 'route', hash: '#hhs' },
      boost: 8,
      onlyWhen: asksIncomeLimit,
      sureMatch: true,
    },
    {
      id: 'hhs-medicaid-income',
      program: 'medicaid',
      title: 'What is the income limit for Medicaid?',
      answer: `For adults ages 19 to 64, monthly income before taxes can be up to: ${listLimits(MEDICAID_ADULT_LIMITS)} These limits are ${MEDICAID_ADULT_LIMITS.period}. Limits are higher for children and during pregnancy. People who are 65 or older, blind or disabled have different income and asset limits.`,
      sourceLabel: 'HHS · Medicaid Income Limits',
      actionLabel: 'Check your household on the HHS page',
      officialLink: { label: 'Official Medicaid income limits', url: MEDICAID_ADULT_LIMITS.sourceUrl },
      searchText: 'medicaid health insurance income limit limits qualify eligible eligibility earn household family people adult',
      target: { kind: 'route', hash: '#hhs' },
      boost: 8,
      onlyWhen: asksIncomeLimit,
      sureMatch: true,
    },
    // Checked Dec 22, 2026:
    // https://www.montgomerycountymd.gov/office-food-systems-resilience/food-assistance
    // 311 phone and hours: https://www.montgomerycountymd.gov/mc311-contact-center
    {
      id: 'hhs-food-help',
      title: 'Where to get food near you',
      answer:
        'The county lists walk-in food sites that need no appointment, a map of food providers, hot meals, and groups that can deliver. Many other sites need an appointment, so check before you go. To talk to a person, call 311 or 240-777-0311, Monday to Friday, 7 AM to 7 PM.',
      sourceLabel: 'Montgomery County · Food Assistance',
      actionLabel: 'See food and health benefits',
      officialLink: FOOD_ASSISTANCE_LINK,
      searchText: 'food pantry bank hungry groceries free meals',
      target: { kind: 'route', hash: '#hhs' },
      boost: 40,
      onlyWhen: isFoodHelpQuestion,
      sureMatch: true,
    },
    // Same facts as the Ride On service in countyData.ts and the Transit page.
    {
      id: 'bus-fare',
      title: 'How much is the bus?',
      answer:
        'Ride On, Flex and Flash buses are free for everyone, with no card needed. Metrobus and Metrorail charge a fare, so bring a SmarTrip card if you transfer. Youth, seniors 65+ and riders with disabilities can ride select Metrobus routes free by tapping an eligible SmarTrip card.',
      sourceLabel: 'Transportation · Bus Fares',
      actionLabel: 'Open Transportation page',
      searchText: 'bus fare cost price pay free pass ticket ride flash flex metro metrobus metrorail train smartrip card',
      target: { kind: 'department', id: 'dot' },
      boost: 6,
      onlyWhen: asksBusFare,
      sureMatch: true,
    },
    {
      id: 'library-hours',
      title: 'When is my library open?',
      answer:
        'Most branches open Monday to Saturday, and some also open on Sunday. Hours differ by branch, and some are closed for renovation. See the hours, address and phone number for each one.',
      sourceLabel: 'Public Libraries · Hours',
      actionLabel: 'Open Libraries page',
      officialLink: OFFICIAL_LOCATION_LINKS.mcpl,
      searchText: 'library libraries hours open closed branch',
      target: { kind: 'department', id: 'mcpl' },
      boost: 6,
      onlyWhen: asksLibraryHours,
      sureMatch: true,
    },
    {
      id: 'biz-bids-grants',
      title: 'How to start a business, apply for MOVE grants, or bid on county contracts',
      answer:
        'Visit the Businesses, Jobs & Procurement hub for Business Center counseling, MOVE expansion grants, WorkSource hiring help, permits, and open Office of Procurement solicitations (240-777-9900).',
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
        'Contact the independent Office of the Inspector General (OIG) Fraud Hotline at 240-777-7644 or email ig@montgomerycountymd.gov.',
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
        'Register with Alert Montgomery to get emergency alerts by text, email or voice message. You can choose places, such as home, work or school, and topics, such as severe weather, outages and closures. For help, call 311 or 240-777-0311.',
      sourceLabel: 'Alerts & Updates',
      actionLabel: 'Open Alerts & Updates',
      officialLink: OFFICIAL_SERVICE_LINKS['alert-montgomery'],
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

  const indexed = entries.map((entry) => {
    const titleWords = tokenize(entry.title);
    return {
      ...entry,
      titleWords: new Set(titleWords),
      allWords: new Set([...titleWords, ...tokenize(entry.searchText)]),
      phrases: asPhrases(entry.title),
    };
  });
  cachedIndex = {
    entries: indexed,
    vocabulary: [...new Set(indexed.flatMap((entry) => [...entry.allWords]))],
  };
  return cachedIndex;
}

function toAnswer(entry: IndexedEntry, score: number): SiteAnswer {
  return {
    id: entry.id,
    question: entry.title,
    answer: entry.answer,
    sourceLabel: entry.sourceLabel,
    actionLabel: entry.actionLabel,
    officialLink: entry.officialLink,
    target: entry.target,
    score,
  };
}

export function findSiteAnswers(query: string, limit = 3): SiteAnswer[] {
  const trimmed = query.trim();
  if (trimmed.length < 3) return [];

  const { entries, vocabulary } = buildIndex();
  const programs = programsIn(trimmed);

  // The answers are in English, so word matching would only find chance hits in another language.
  // A program name is clear in any language.
  if (isOtherLanguage(trimmed)) {
    const asksIncome = INCOME_WORDS.test(trimmed);
    return entries
      .filter(({ program }) => program && programs.includes(program))
      .map((entry) => toAnswer(entry, (entry.onlyWhen === asksIncomeLimit) === asksIncome ? 20 : 10))
      .sort((a, b) => b.score - a.score)
      .slice(0, limit);
  }

  const phrases = asPhrases(trimmed);
  const tokenWords = tokenize(trimmed).map((tok) => matchingWords(tok, vocabulary));
  const isBareZip = /^20\d{3}$/.test(trimmed);
  const wantsFood = isFoodHelpQuestion(trimmed);
  const scored: SiteAnswer[] = [];

  for (const entry of entries) {
    if (entry.onlyWhen && !entry.onlyWhen(trimmed)) continue;
    // Someone looking for food gets places to find it, not work rules.
    if (wantsFood && entry.program) continue;
    // SNAP and Medicaid rules differ, so never answer a question about one with the other,
    // or with an answer that mentions neither.
    if (programs.length > 0) {
      const covered = entry.program
        ? [entry.program]
        : programsIn(`${entry.title} ${entry.searchText}`);
      if (!covered.some((name) => programs.includes(name))) continue;
    }

    let score = 0;

    // A ZIP code on its own is almost always a pickup day question
    if (isBareZip && entry.id === 'collection-day') {
      score += 40;
    }

    // Help with applying comes before the program's rules
    if (
      programs.length > 0 &&
      entry.id === 'svc-health-assistance' &&
      /\bappl(y|ying)\s+for\b/i.test(trimmed)
    ) {
      score += 10;
    }

    // Phrase match in title
    if (phrases.exact.trim()) {
      if (entry.phrases.exact.includes(phrases.exact)) score += 18;
      else if (entry.phrases.singular.includes(phrases.singular)) score += 16;
    }

    // Token matches
    let matchedCount = 0;
    for (const words of tokenWords) {
      if (words.some((word) => entry.titleWords.has(word))) {
        score += 6;
        matchedCount++;
      } else if (words.some((word) => entry.allWords.has(word))) {
        score += 3;
        matchedCount++;
      }
    }

    if (score === 0 && !entry.sureMatch) continue;
    if (tokenWords.length >= 2 && matchedCount === 1 && score < 8 && !entry.sureMatch) continue;

    scored.push(toAnswer(entry, score + (entry.boost || 0)));
  }

  scored.sort((a, b) => b.score - a.score);
  return scored.slice(0, limit);
}

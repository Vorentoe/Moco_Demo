import { oldSiteUrl } from './oldSiteLinks.ts';
import { RESIDENT_GUIDES } from './residentGuides.ts';

/**
 * Resident pages built from shared templates. Each record is one page.
 * Facts come from the county page in `sourceUrl`, read on the `checkedOn` date.
 *
 * `replaces` lists county addresses whose content is fully covered here.
 * The server redirects them, so leave an address out until that is true.
 */
export interface PageLink {
  label: string;
  /** A path such as `/holidays` opens on this site. */
  url: string;
}

interface ResidentPageBase {
  path: string;
  title: string;
  summary: string;
  /** Who can use it, or when it applies. */
  who: string;
  need?: string[];
  steps?: { title: string; text: string }[];
  cost: string;
  costLink?: PageLink;
  time?: string;
  goodToKnow?: string[];
  action: PageLink;
  links?: PageLink[];
  phone: string;
  sourceUrl: string;
  /** ISO date. */
  checkedOn: string;
  departmentId: string;
  replaces?: string[];
}

export interface BusRoutePage extends ResidentPageBase {
  kind: 'bus-route';
  route: string;
  days: string;
  stops: string[];
  timetables: PageLink[];
  notice?: { text: string; link: PageLink };
}

export interface ParkingPage extends ResidentPageBase {
  kind: 'parking';
  area: string;
  address: string;
  entrances: string;
  paidHours: string;
  payment: string;
  clearance: string;
  spaces: { label: string; count: number }[];
}

export interface HomePermitPage extends ResidentPageBase {
  kind: 'home-permit';
  project: string;
  inspections: string;
}

/** One part of a guide. Shown in the order text, items, facts, links. */
export interface GuideSection {
  title: string;
  text?: string[];
  items?: string[];
  facts?: [string, string][];
  links?: PageLink[];
}

export interface GuidePage extends ResidentPageBase {
  kind: 'guide';
  /** The page above this one, for the breadcrumb. */
  hub?: { label: string; to: string };
  /** Shown first, for something that cannot wait. */
  notice?: string;
  sections: GuideSection[];
  /** Other words residents search for. */
  searchTerms: string;
}

export type ResidentPage = BusRoutePage | ParkingPage | HomePermitPage | GuidePage;
/** Kinds with a page that lists them. */
export type ResidentPageKind = Exclude<ResidentPage['kind'], 'guide'>;

export interface ResidentCollection {
  kind: ResidentPageKind;
  path: string;
  title: string;
  summary: string;
  /** The full county list, shown while only some records have a page here. */
  countyList: PageLink;
}

const MC311_PHONE = '240-777-0311';
const PERMIT_FEES: PageLink = {
  label: 'See residential permit fees',
  url: '/permits/status-inspections-fees',
};
const PERMIT_LINKS: PageLink[] = [
  { label: 'Send plans in ePlans', url: 'https://montgomeryco-md-us.avolvecloud.com/projectdox/index.aspx' },
  {
    label: 'Check permit status',
    url: 'https://permittingservices.montgomerycountymd.gov/DPS/online/eSearch.aspx?by=TypeAPNo&SearchType=PermitStatus',
  },
];
const FARES: PageLink = { label: 'Read about fares and transfers', url: '/ride-on/fares' };
const RIDE_ON_LINKS: PageLink[] = [
  { label: 'Check delays and detours', url: oldSiteUrl('rideOnDelays') },
  { label: 'See holiday schedules', url: '/holidays' },
];

export const RESIDENT_COLLECTIONS: ResidentCollection[] = [
  {
    kind: 'bus-route',
    path: '/ride-on/routes',
    title: 'Ride On routes and schedules',
    summary: 'Find where a Ride On bus stops, which days it runs, and its timetable.',
    countyList: { label: 'See every Ride On route on the county site', url: oldSiteUrl('rideOnRoutes') },
  },
  {
    kind: 'parking',
    path: '/parking',
    title: 'County parking garages and lots',
    summary: 'Find the address, rates, paid hours, and accessible spaces for county parking.',
    countyList: { label: 'See all county parking on the county site', url: oldSiteUrl('parkingList') },
  },
  {
    kind: 'home-permit',
    path: '/permits/home-projects',
    title: 'Permits for home projects',
    summary: 'Find out if your project needs a permit, what to send, and how long it takes.',
    countyList: { label: 'See every residential permit on the county site', url: oldSiteUrl('residentialPermits') },
  },
];

export const RESIDENT_PAGES: ResidentPage[] = [
  {
    kind: 'bus-route',
    path: '/ride-on/routes/1',
    route: '1',
    title: 'Ride On Route 1',
    summary: 'Friendship Heights to Silver Spring, by Connecticut Avenue and East-West Highway.',
    who: 'Anyone can ride.',
    days: 'Monday to Sunday',
    stops: [
      'Friendship Heights Metro Station',
      'Western Ave',
      'Chevy Chase Circle',
      'Connecticut Avenue',
      'Leland Street',
      'East-West Highway',
      'Ross & Spencer (limited service)',
      'Grubb Rd',
      'Washington Ave',
      'Silver Spring Metro Station',
    ],
    timetables: [
      {
        label: 'Route 1 timetable, from September 6, 2026 (PDF)',
        url: oldSiteUrl('route1Timetable'),
      },
    ],
    notice: {
      text: 'This route has a long-term detour.',
      link: {
        label: 'Read about the detour',
        url: 'https://content.govdelivery.com/bulletins/gd/MDMONTGOMERY-3a21240',
      },
    },
    goodToKnow: ['Route 11 also runs along this route.'],
    cost: 'Free. Ride On buses have not charged a fare since June 29, 2025.',
    costLink: FARES,
    action: {
      label: 'See stops, times and map',
      url: 'https://moovitapp.com/tripplan/washington_dcbaltimore-142/lines/1/382295/1273709/en?customerId=2zU4DSBYYY41xWqQPGAVgg',
    },
    links: RIDE_ON_LINKS,
    phone: MC311_PHONE,
    sourceUrl: oldSiteUrl('route1Source'),
    checkedOn: '2026-12-22',
    departmentId: 'dot',
    replaces: ['/department-transportation/ride-montgomery-county/routes-schedules-ride/ride-route-1'],
  },
  {
    kind: 'bus-route',
    path: '/ride-on/routes/55',
    route: '55',
    title: 'Ride On Route 55',
    summary: 'Rockville to Germantown, by Shady Grove, Lakeforest and Milestone.',
    who: 'Anyone can ride.',
    days: 'Monday to Sunday',
    stops: [
      'Rockville Station',
      'Middle Ln',
      'North Washington St',
      'Hungerford Dr (MD 355)',
      'Montgomery College, Rockville',
      'Shady Grove Station',
      'Frederick Ave (MD 355)',
      'Lakeforest Transit Center',
      'Lost Knife Rd',
      'Christopher and Travis Aves',
      'MD 355',
      'Milestone Center',
      'Montgomery College, Germantown',
      'Germantown Transit Center',
    ],
    timetables: [
      {
        label: 'Route 55 timetable, through January 9, 2027 (PDF)',
        url: oldSiteUrl('route55TimetableOld'),
      },
      {
        label: 'Route 55 timetable, from January 10, 2027 (PDF)',
        url: oldSiteUrl('route55TimetableNew'),
      },
    ],
    cost: 'Free. Ride On buses have not charged a fare since June 29, 2025.',
    costLink: FARES,
    action: {
      label: 'See stops, times and map',
      url: 'https://moovitapp.com/tripplan/washington_dcbaltimore-142/lines/55/382345/1273827/en?customerId=2zU4DSBYYY41xWqQPGAVgg',
    },
    links: RIDE_ON_LINKS,
    phone: MC311_PHONE,
    sourceUrl: oldSiteUrl('route55Source'),
    checkedOn: '2026-12-22',
    departmentId: 'dot',
    replaces: ['/department-transportation/ride-montgomery-county/routes-schedules-ride/ride-route-55'],
  },
  {
    kind: 'parking',
    path: '/parking/waverly-garage',
    area: 'Bethesda',
    title: 'Waverly Garage (Garage 47)',
    summary: 'County parking garage in Bethesda with 842 spaces.',
    who: 'Open to the public. You cannot leave a vehicle here for more than 14 days in a row.',
    address: '7400 Waverly Street, Bethesda, MD 20814',
    entrances: 'Waverly Street and Montgomery Avenue',
    paidHours: 'Monday to Saturday, 7 AM to 10 PM',
    payment: 'Pay by space, or by phone with ParkMobile or Passport',
    clearance: '6 feet 10 inches',
    spaces: [
      { label: 'Accessible', count: 26 },
      { label: 'Short-term', count: 114 },
      { label: 'Long-term', count: 684 },
      { label: 'Carpool', count: 16 },
      { label: 'Electric vehicle', count: 6 },
      { label: 'Motorcycle', count: 5 },
      { label: 'Bicycle', count: 6 },
    ],
    cost: '$1.75 per hour',
    action: {
      label: 'Get directions',
      url: 'https://www.google.com/maps/dir/?api=1&destination=7400+Waverly+Street%2C+Bethesda%2C+MD+20814',
    },
    phone: '240-777-8740',
    sourceUrl: oldSiteUrl('waverlyGarageSource'),
    checkedOn: '2026-12-22',
    departmentId: 'dot',
    replaces: ['/department-transportation/drive-park/bethesda/waverly-garage-garage-47'],
  },
  {
    kind: 'home-permit',
    path: '/permits/home-projects/deck',
    project: 'Deck',
    title: 'Deck permit',
    summary: 'You need a building permit for any deck supported by footings, at any height.',
    who: 'Homeowners can apply in their own name. A contractor needs a Maryland Home Improvement Commission (MHIC) license.',
    need: [
      'Construction plans, as electronic files. For a single-level, single-span deck you can use the county’s standard deck details instead.',
      'A credit card or check for the filing fee, which is not refunded.',
    ],
    steps: [
      { title: 'Apply and pay the filing fee', text: 'Apply online at any time.' },
      { title: 'Send your plans', text: 'Upload them in ePlans.' },
      { title: 'Wait for the plan review', text: 'If something needs fixing, you get a notice. Upload the corrected plans.' },
      { title: 'Pay the rest of the fees', text: 'Pay online, by mail, or at the permit office.' },
      { title: 'Get your permit', text: 'You receive the permit and approved plans electronically.' },
    ],
    time: 'A few hours for projects that qualify for fast track. Up to 17 days for others, if the application is complete.',
    cost: 'Fees depend on the project.',
    costLink: PERMIT_FEES,
    goodToKnow: [
      'Stair lighting, a hot tub or a spa may also need an electrical permit.',
      'Homes with a private well or septic system have extra requirements.',
      'Check your homeowners association rules. If you live in a city or town, ask if it needs its own permit.',
      'The standard deck details do not cover decks with a roof, screened porch or hot tub.',
    ],
    inspections: 'Inspections are required.',
    action: { label: 'Apply online', url: 'https://permittingservices.montgomerycountymd.gov/account/Login.aspx' },
    links: [
      {
        label: 'Standard deck details (PDF)',
        url: oldSiteUrl('deckDetails'),
      },
      {
        label: 'Required deck inspections (PDF)',
        url: oldSiteUrl('deckInspections'),
      },
      ...PERMIT_LINKS,
    ],
    phone: MC311_PHONE,
    sourceUrl: oldSiteUrl('deckPermitSource'),
    checkedOn: '2026-12-22',
    departmentId: 'dps',
  },
  {
    kind: 'home-permit',
    path: '/permits/home-projects/fence',
    project: 'Fence',
    title: 'Fence permit',
    summary: 'You need a permit to put up any type of fence.',
    who: 'Homeowners can apply in their own name. A contractor needs a Maryland Home Improvement Commission (MHIC) license.',
    need: [
      'A property plat or site plan with the fence location drawn on it.',
      'A letter of approval from your neighbor, if the fence is on the property line.',
      'A credit card or check for the filing fee, which is not refunded.',
    ],
    steps: [
      { title: 'Apply and pay the filing fee', text: 'Apply online at any time.' },
      { title: 'Send your drawings', text: 'Upload them in ePlans.' },
      { title: 'Wait for the review', text: 'If something needs fixing, you get a notice.' },
      { title: 'Get your permit', text: 'You receive the permit and approved drawings electronically.' },
    ],
    time: 'Usually within 3 days of applying.',
    cost: 'Fees depend on the project.',
    costLink: PERMIT_FEES,
    goodToKnow: [
      'You do not need a new permit to replace a fence that had one, if the new fence is the same kind, height and location.',
      'Most fences can be up to 6 feet 6 inches high. Corner lots, deer fences and farms have different rules.',
      'You cannot build a fence in the county right of way. The county will require you to remove it.',
      'A fence in an easement needs separate approval.',
      'Homes with a private well or septic system have extra requirements.',
    ],
    inspections: 'Fences are inspected only if someone files a complaint.',
    action: {
      label: 'Apply online',
      url: 'https://permittingservices.montgomerycountymd.gov/ApplyOnline/account/Login.aspx',
    },
    links: PERMIT_LINKS,
    phone: MC311_PHONE,
    sourceUrl: oldSiteUrl('fencePermitSource'),
    checkedOn: '2026-12-22',
    departmentId: 'dps',
  },
  ...RESIDENT_GUIDES,
];

/** Has its own layout, in HolidaysPage.tsx. Title and summary are translated in toolTranslations.ts. */
export const HOLIDAY_PAGE = {
  path: '/holidays',
  title: 'County holiday schedule',
  summary: 'See what is closed, how buses run and when trash pickup moves.',
  replaces: [
    { path: '/montgomery-county-public-libraries/library-locations/holidays-library-closings', departmentId: 'mcpl' },
    { path: '/department-transportation/holiday-schedules', departmentId: 'dot' },
    {
      path: '/department-environmental-protection/trash-recycling-yard-trim/holiday-slide-schedule-residential-recycling-trash-collections-shady-grove-transfer-station-recycling-center',
      departmentId: 'dep',
    },
  ],
};

/** Has its own layout, in ReportProblemPage.tsx. Title and summary are translated in toolTranslations.ts. */
export const REPORT_PAGE = {
  path: '/roads/report-a-problem',
  title: 'Report a street or neighborhood problem',
  summary: 'Write down what is wrong and where, then send it to the county on the right form.',
};

export const RESIDENT_PATHS: ReadonlySet<string> = new Set([
  HOLIDAY_PAGE.path,
  REPORT_PAGE.path,
  ...RESIDENT_COLLECTIONS.map((c) => c.path),
  ...RESIDENT_PAGES.map((p) => p.path),
]);

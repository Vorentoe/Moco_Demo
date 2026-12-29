import {
  BULK_PICKUP_REQUEST_URL,
  FOOD_ASSISTANCE_LINK,
  OFFICIAL_SERVICE_LINKS,
  type OfficialLink,
} from './officialLinks.ts';

// County MC311 pages, all checked Dec 22, 2026. Request pages come from the county's list:
// https://www.montgomerycountymd.gov/mc311-contact-center/mc311-top-services
export const MC311_PHONE = '240-777-0311';
export const MC311_ALL_SERVICES_URL = 'https://www3.montgomerycountymd.gov/311/AllDepartments.aspx';
/** Asks for the request number and the email address given with the request. */
export const MC311_STATUS_URL = 'https://www3.montgomerycountymd.gov/311/CheckStatus.aspx';

const request = (label: string, solutionId: string): OfficialLink => ({
  label,
  url: `https://www3.montgomerycountymd.gov/311/SolutionView.aspx?SolutionId=${solutionId}`,
});

const POTHOLE = request('Pothole', '1-234ONR');
const ROAD = request('Other road damage', '1-234OV7');
const SIDEWALK = request('Broken sidewalk', '1-6GNOGF');
const STREETLIGHT = request('Streetlight out or damaged', '1-4FBRLD');
const SIGNAL = request('Traffic signal problem', '1-1Z3R6L');
const SIGN = request('Damaged or missing street sign', '1-23RPW9');
const STORM_DRAIN = request('Clogged storm drain', '1-5F4BYQ');
const DRAINAGE = request('Street drainage repair', '1-27LDJF');
const DEBRIS = request('Items dumped along a county road', '1-6GNOGD');
const COUNTY_TREE = request('Inspect, prune or remove a county tree', '1-4WZ8HR');
const FALLEN_TREE = request('Fallen tree or limb (not an emergency)', '1-27LDL1');
const PLANT_TREE = request('Ask the county to plant a tree', '1-6M6C9D');
const DEAD_ANIMAL = request('Dead animal on or near a road', '1-TG8QX');
const HOUSING = request('Housing or building condition complaint', '1-3G15PN');
const LANDLORD = request('Talk to a landlord-tenant specialist', '1-TYHO1');
const TALL_GRASS = request('Tall grass on private property', '1-3G15LW');
const BUS_DRIVER = request('Ride On driver complaint', '1-5Z6AR9');
const BULK: OfficialLink = { label: 'Bulk trash or scrap metal pickup', url: BULK_PICKUP_REQUEST_URL };
const RECYCLING_BIN: OfficialLink = {
  label: 'New recycling bin',
  url: 'https://apps.montgomerycountymd.gov/depwebstore/itemdetail.aspx?item_id=101&subcatalog=11',
};

/** Requests residents can make online, each on its own county page. */
export const ONLINE_REQUEST_GROUPS: { title: string; links: OfficialLink[] }[] = [
  { title: 'Roads and sidewalks', links: [POTHOLE, ROAD, SIDEWALK, STREETLIGHT, SIGNAL, SIGN] },
  { title: 'Trash and recycling', links: [BULK, RECYCLING_BIN, DEBRIS] },
  { title: 'Trees and animals', links: [COUNTY_TREE, FALLEN_TREE, PLANT_TREE, DEAD_ANIMAL] },
  { title: 'Water and storm drains', links: [STORM_DRAIN, DRAINAGE] },
  { title: 'Housing', links: [HOUSING, LANDLORD, TALL_GRASS] },
  { title: 'Buses', links: [BUS_DRIVER] },
];

export interface ReportProblem {
  id: string;
  label: string;
  /** The county's request page. Left out when the county only takes the report by phone. */
  url?: string;
  /** The state fixes these on numbered state roads. */
  stateRoads?: true;
}

const problem = (id: string, link: OfficialLink, stateRoads?: true): ReportProblem => ({ id, ...link, stateRoads });

/** Choices on the report page. Labels are translated in topicText/report.ts. */
export const REPORT_PROBLEMS: ReportProblem[] = [
  problem('pothole', POTHOLE, true),
  problem('road', ROAD, true),
  problem('sidewalk', SIDEWALK, true),
  problem('streetlight', STREETLIGHT, true),
  problem('signal', SIGNAL, true),
  problem('sign', SIGN, true),
  problem('tree', FALLEN_TREE),
  problem('storm-drain', STORM_DRAIN),
  problem('dumping', DEBRIS),
  problem('dead-animal', DEAD_ANIMAL),
  { id: 'missed-pickup', label: 'Missed trash or recycling pickup' },
  { id: 'other', label: 'Something else', url: MC311_ALL_SERVICES_URL },
];

export interface RequestTopic {
  title: string;
  /** Topic names used by buttons across the site and by staff content. */
  names: string[];
  /** Matched at the start of a word, for searches and AI suggestions. */
  keywords: string[];
  links?: OfficialLink[];
  /** Left out when 311 is the right number. */
  phone?: string;
  note?: string;
}

export const STATE_ROADS = 'For numbered state roads, such as Rockville Pike, call the State Highway Administration at 301-513-7300.';

export const REQUEST_TOPICS: RequestTopic[] = [
  {
    title: 'Missed trash or recycling pickup',
    names: ['Missed Trash or Recycling Pickup'],
    keywords: ['trash', 'garbage', 'recycl', 'yard trim', 'missed pickup', 'missed collection'],
    links: [RECYCLING_BIN, { label: 'See what goes in each bin', url: '/trash/recycling' }],
    note: 'Missed pickups are reported by phone. Call by 7 PM, no later than 2 business days after your collection day, and leave your items at the curb.',
  },
  {
    title: 'Bulk trash or scrap metal pickup',
    names: ['Bulk Trash or Scrap Metal Pickup'],
    keywords: ['bulk', 'bulk trash', 'bulk pickup', 'mattress', 'couch', 'sofa', 'scrap metal', 'appliance', 'furniture', 'refrigerator'],
    links: [BULK, { label: 'See what the county picks up', url: '/trash/bulk-pickup' }],
  },
  {
    title: 'Dumping, litter or graffiti',
    names: ['Illegal Dumping, Litter or Graffiti'],
    keywords: ['dumping', 'dumped', 'litter', 'graffiti', 'debris'],
    links: [DEBRIS],
    note: 'For graffiti, or dumping that is not along a county road, call 311.',
  },
  { title: 'Noise', names: ['Noise Complaint'], keywords: ['noise', 'noisy', 'loud', 'leaf blower'] },
  {
    title: 'Storm drains and flooding',
    names: ['Storm Drain, Flooding or Water Quality'],
    keywords: ['flood', 'storm drain', 'drainage', 'creek', 'standing water'],
    links: [STORM_DRAIN, DRAINAGE],
    note: 'If anyone is in danger, call 911.',
  },
  {
    title: 'Potholes, roads and sidewalks',
    names: ['Pothole or Sidewalk Repair', 'Pothole or Road Repair', 'Sidewalk Repair or ADA Curb Ramp'],
    keywords: ['pothole', 'pavement', 'sidewalk', 'asphalt', 'curb ramp', 'road repair', 'road damage'],
    links: [POTHOLE, ROAD, SIDEWALK],
    note: STATE_ROADS,
  },
  {
    title: 'Snow, ice and leaf collection',
    names: ['Snow, Ice or Leaf Collection', 'Snow Plowing & Winter Road Clearing'],
    keywords: ['snow', 'plow', 'icy', 'leaf collection', 'leaf vacuum'],
    links: [
      request('Missed street after plowing is done', '1-7B67OG'),
      request('Icy street', '1-27LDFZ'),
      { label: 'See when your street will be plowed', url: '/roads/snow' },
    ],
  },
  {
    title: 'Trees and blocked roads',
    names: ['Street Tree or Fallen Branch', 'Downed Tree, Flooding, or Blocked County Road'],
    keywords: ['tree', 'branch', 'limb', 'stump'],
    links: [FALLEN_TREE, COUNTY_TREE, STORM_DRAIN, { label: 'See how long tree work takes', url: '/roads/trees' }],
    note: 'If a tree is blocking a road or is a safety concern, call 911.',
  },
  {
    title: 'Streetlights, traffic signals and signs',
    names: ['Traffic Signal, Sign or Streetlight', 'Streetlight or Traffic Signal Outage'],
    keywords: ['streetlight', 'street light', 'traffic light', 'traffic signal', 'stop sign', 'street sign', 'crosswalk'],
    links: [STREETLIGHT, SIGNAL, SIGN, { label: 'See who fixes each light or sign', url: '/roads/lights-signals-signs' }],
    note: STATE_ROADS,
  },
  {
    title: 'Ride On buses and stops',
    names: ['Ride On Bus Stop or Accessibility', 'Ride On Bus & Transit Assistance'],
    keywords: ['bus', 'buses', 'ride on', 'smartrip', 'transit'],
    links: [OFFICIAL_SERVICE_LINKS['ride-on-transit'], BUS_DRIVER],
  },
  {
    title: 'Parking and parking tickets',
    names: ['Parking Meter or Citation Inquiry', 'Public Parking & Permits'],
    keywords: ['parking', 'meter', 'garage', 'citation'],
    links: [OFFICIAL_SERVICE_LINKS['parking-ticket'], { label: 'See parking rates and permits', url: '/parking/rates-and-permits' }],
  },
  {
    title: 'Eviction and emergency rent help',
    names: ['Eviction or Emergency Rent Help'],
    keywords: ['eviction', 'evicted', 'evict', 'behind on rent', 'pay my rent', 'pay rent'],
    links: [
      {
        label: 'County eviction help and who qualifies',
        url: '/housing/rent-help',
      },
    ],
    phone: '240-777-4550',
    note: 'Call 311 and say you are facing eviction. At night, on weekends and on holidays, call 211.',
  },
  {
    title: 'Rental housing and tenant rights',
    names: ['Tenant Rights or Code Inspection'],
    keywords: ['landlord', 'tenant', 'rent', 'mold', 'no heat', 'housing', 'apartment', 'tall grass'],
    links: [
      HOUSING,
      LANDLORD,
      TALL_GRASS,
      { label: 'See how housing inspections work', url: '/housing/report-a-problem' },
      { label: 'Know your rights as a tenant', url: '/housing/tenant-rights' },
    ],
    note: 'In Rockville or Gaithersburg, contact the city instead.',
  },
  {
    title: 'Building permits and inspections',
    names: ['Building Permit or Inspection Inquiry'],
    keywords: ['permit', 'zoning', 'building inspection', 'renovation'],
    links: [
      OFFICIAL_SERVICE_LINKS['building-permits'],
      { label: 'See permit fees and inspections', url: '/permits/status-inspections-fees' },
    ],
  },
  {
    title: 'Property tax',
    names: ['Property Tax Billing & Credits'],
    keywords: ['tax', 'taxes', 'homestead'],
    links: [OFFICIAL_SERVICE_LINKS['property-tax'], { label: 'See due dates and tax credits', url: '/taxes/property-tax' }],
  },
  {
    title: 'Food, health and help with bills',
    names: ['Health & Energy Assistance Referral'],
    keywords: ['food', 'snap', 'medicaid', 'energy', 'utility bill', 'heating bill', 'clinic', 'health', 'benefits'],
    links: [
      OFFICIAL_SERVICE_LINKS['health-assistance'],
      { label: 'See what to bring and where to go', url: '/health/benefits' },
      FOOD_ASSISTANCE_LINK,
    ],
    note: 'For a mental health crisis, call 240-777-4000 or 988 at any hour.',
  },
  {
    title: 'Animals and pets',
    names: ['Animal Control, Stray or Pet License'],
    keywords: ['animal', 'dog', 'dogs', 'cat', 'cats', 'pet', 'pets', 'stray', 'wildlife', 'rabies'],
    links: [DEAD_ANIMAL, { label: 'Pet licenses, adoption and lost pets', url: '/pets' }],
    phone: '240-773-5900',
    note: 'For an injured or aggressive animal, call 301-279-8000 at any hour.',
  },
  {
    title: 'Police, when it is not an emergency',
    names: ['Police Non-Emergency Inquiry'],
    keywords: ['police', 'speeding', 'crossing guard', 'crime'],
    links: [{ label: 'Ask for speed humps or a traffic study', url: '/roads/speeding' }],
    phone: '301-279-8000',
    note: 'In an emergency, call 911.',
  },
  {
    title: 'Fire safety and smoke alarms',
    names: ['Fire Safety & Smoke Alarm Check'],
    keywords: ['smoke alarm', 'smoke detector', 'carbon monoxide', 'car seat', 'fire safety'],
    note: 'Ask for a home fire safety visit. For car seat help, call 240-777-2223. For a fire, call 911.',
  },
  {
    title: 'Scams and problems with a business',
    names: ['Consumer Scam or Merchant Dispute'],
    keywords: ['scam', 'fraud', 'contractor', 'auto repair', 'refund', 'consumer', 'overcharge'],
    links: [{ label: 'See how to file a complaint', url: '/safety/consumer-complaints' }],
    phone: '240-777-3636',
  },
  {
    title: 'Business help and licenses',
    names: ['Small Business Support & Licensing', 'Business or Alcohol Licensing'],
    keywords: ['small business', 'business license', 'liquor', 'alcohol', 'vendor'],
    links: [OFFICIAL_SERVICE_LINKS['business-license']],
    note: 'For alcohol licenses, call 240-777-1900.',
  },
  {
    title: 'Libraries',
    names: ['Library Branch or Card Help'],
    keywords: ['library', 'libraries', 'book', 'ebook', 'hotspot', 'study room'],
    links: [OFFICIAL_SERVICE_LINKS['library-card'], { label: 'See hours for every library branch', url: '/libraries' }],
    phone: '240-777-0002',
  },
  {
    title: 'Recreation, pools and room rentals',
    names: ['Recreation, Pool or Facility Rental', 'Recreation Registration or Accommodation'],
    keywords: ['recreation', 'pool', 'swim', 'summer camp', 'senior center', 'gym', 'rec assist', 'room rental'],
    links: [OFFICIAL_SERVICE_LINKS['recreation-parks']],
    phone: '240-777-6840',
    note: 'To rent a school, room or field, call 240-777-2725.',
  },
  {
    title: 'Voting and elections',
    names: ['Voter Registration & Polling Access', 'Election Judge Application & Voter Questions'],
    keywords: ['vote', 'voter', 'voting', 'ballot', 'election', 'polling'],
    phone: '240-777-8500',
  },
  {
    title: 'County jobs',
    names: ['Employment & Application Help'],
    keywords: ['job', 'jobs', 'career', 'hiring', 'resume', 'employment'],
    links: [OFFICIAL_SERVICE_LINKS['county-jobs']],
    phone: '240-777-5000',
  },
  {
    title: 'Interpreters and disability accommodations',
    names: ['ADA / ASL / Translation Accommodation'],
    keywords: ['ada', 'asl', 'braille', 'caption', 'interpreter', 'wheelchair', 'accessib', 'accommodation', 'large print'],
    links: [
      { label: 'Email the county ADA office', url: 'mailto:adacompliance@montgomerycountymd.gov' },
    ],
    phone: '240-777-6197',
    note: 'For a public meeting, give at least 3 business days’ notice and check the meeting notice, because some boards ask for more. For an interpreter on the phone, call 311.',
  },
  {
    title: 'Public records',
    names: ['Maryland Public Information Act (MPIA) Records Request'],
    keywords: ['public record', 'records request', 'mpia', 'public information act'],
    note: 'Send your request to the department that has the records. If you don’t know which one, call 311.',
  },
];

const escapeRegExp = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
/** Short words must match whole, so "ada" does not find "adapt". */
const hasKeyword = (text: string, keyword: string) =>
  new RegExp(`\\b${escapeRegExp(keyword)}${keyword.length <= 4 ? '\\b' : ''}`, 'i').test(text);

/** The topic a button or search is about, or null when 311 should sort it out. */
export function findRequestTopic(text: string, exactOnly = false): RequestTopic | null {
  const wanted = text.trim().toLowerCase();
  if (!wanted) return null;
  const named = REQUEST_TOPICS.find((topic) => topic.names.some((name) => name.toLowerCase() === wanted));
  if (named || exactOnly) return named ?? null;

  let best: RequestTopic | null = null;
  let bestScore = 0;
  for (const topic of REQUEST_TOPICS) {
    // Longer keywords say more, so "parking garage" beats a single short word.
    const score = topic.keywords.reduce((sum, word) => sum + (hasKeyword(wanted, word) ? word.length : 0), 0);
    if (score > bestScore) {
      best = topic;
      bestScore = score;
    }
  }
  return best;
}

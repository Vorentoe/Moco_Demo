import heroCivic from '../assets/images/moco_hero_civic_1797757828888.jpg';
import transitBus from '../assets/images/moco_transit_bus_1797757828979.jpg';
import libraryCommunity from '../assets/images/moco_library_community_1797757829986.jpg';
import parkGreenway from '../assets/images/moco_park_greenway_1797757829667.jpg';
import councilTownhall from '../assets/images/moco_council_townhall_1797757831649.jpg';
import roadsBikeway from '../assets/images/moco_roads_bikeway_1797794148864.jpg';
import parkingDowntown from '../assets/images/moco_parking_downtown_1797794149972.jpg';
import housingNeighborhood from '../assets/images/moco_housing_neighborhood_1797794151597.jpg';
import hhsCommunityCare from '../assets/images/moco_hhs_community_care_1797794152354.jpg';
import businessMainstreet from '../assets/images/moco_business_mainstreet_1797794152837.jpg';
import votingCivicCenter from '../assets/images/moco_voting_civic_center_1797794153356.jpg';

export interface CountyPhotoAsset {
  key: string;
  label: string;
  category: string;
  src: string;
  defaultAlt: string;
}

export const COUNTY_PHOTO_LIBRARY: CountyPhotoAsset[] = [
  {
    key: 'heroCivic',
    label: 'Civic Building & Plaza',
    category: 'Civic & Alerts',
    src: heroCivic,
    defaultAlt: 'Montgomery County civic building and landscaped public plaza in Rockville.',
  },
  {
    key: 'transitBus',
    label: 'Ride On Electric Bus',
    category: 'Transit & Roads',
    src: transitBus,
    defaultAlt: 'Montgomery County Ride On bus serving local commuters along a tree-lined street.',
  },
  {
    key: 'roadsBikeway',
    label: 'Vision Zero Bikeway & Crosswalk',
    category: 'Transit & Roads',
    src: roadsBikeway,
    defaultAlt: 'Cyclists using a green separated bike lane and pedestrians crossing a wide crosswalk along a Montgomery County boulevard.',
  },
  {
    key: 'parkingDowntown',
    label: 'Downtown Public Parking & EV Plaza',
    category: 'Transit & Roads',
    src: parkingDowntown,
    defaultAlt: 'Modern brick Montgomery County public parking garage with EV charging stations and wide pedestrian walkways.',
  },
  {
    key: 'libraryCommunity',
    label: 'Public Library Community Space',
    category: 'Parks & Libraries',
    src: libraryCommunity,
    defaultAlt: 'Residents reading and meeting inside a sunlit Montgomery County public library.',
  },
  {
    key: 'parkGreenway',
    label: 'Parks & Paved Greenway Trail',
    category: 'Parks & Libraries',
    src: parkGreenway,
    defaultAlt: 'Tree-lined Montgomery County park trail and greenway in daylight.',
  },
  {
    key: 'housingNeighborhood',
    label: 'Mixed-Income Residential Neighborhood',
    category: 'Housing & Health',
    src: housingNeighborhood,
    defaultAlt: 'Families and neighbors walking along tree-lined sidewalks beside brick townhomes and gardens in Montgomery County.',
  },
  {
    key: 'hhsCommunityCare',
    label: 'Community Health & Family Resource Center',
    category: 'Housing & Health',
    src: hhsCommunityCare,
    defaultAlt: 'County staff greeting diverse residents, including a senior in a wheelchair and a parent with a toddler, at an accessible Family Resources desk.',
  },
  {
    key: 'businessMainstreet',
    label: 'Small Business Main Street District',
    category: 'Business & Civic',
    src: businessMainstreet,
    defaultAlt: 'Shoppers and local business owners outside independent brick storefronts and outdoor cafe seating on a Montgomery County main street.',
  },
  {
    key: 'votingCivicCenter',
    label: 'Early Voting Community Center',
    category: 'Business & Civic',
    src: votingCivicCenter,
    defaultAlt: 'Wheelchair-accessible Montgomery County early voting center with poll workers at check-in tables and blue privacy voting booths.',
  },
  {
    key: 'councilTownhall',
    label: 'Council Hearing & Town Hall',
    category: 'Civic & Alerts',
    src: councilTownhall,
    defaultAlt: 'Community members participating in a Montgomery County public meeting and hearing.',
  },
];

export const COUNTY_MEDIA_MAP: Record<string, CountyPhotoAsset> = Object.fromEntries(
  COUNTY_PHOTO_LIBRARY.map((asset) => [asset.key, asset]),
);

const PHOTO_BY_KEY = new Map(COUNTY_PHOTO_LIBRARY.map((p) => [p.key, p.src]));

export interface DefaultHubMediaConfig {
  id: string;
  hubLabel: string;
  departmentId: string;
  imageKey: string;
  imageAlt: string;
  caption: string;
}

export const DEFAULT_HUB_MEDIA_CONFIGS: DefaultHubMediaConfig[] = [
  {
    id: 'transit',
    hubLabel: 'Ride On, Flash BRT & Roads',
    departmentId: 'dot',
    imageKey: 'transitBus',
    imageAlt: COUNTY_MEDIA_MAP.transitBus.defaultAlt,
    caption: 'Ride On serves 80+ wheelchair-accessible routes across Montgomery County.',
  },
  {
    id: 'parks-rec',
    hubLabel: 'Parks, Recreation & Libraries',
    departmentId: 'rec',
    imageKey: 'libraryCommunity',
    imageAlt: COUNTY_MEDIA_MAP.libraryCommunity.defaultAlt,
    caption: '21 public library branches, 420+ parks, and year-round recreation programs.',
  },
  {
    id: 'housing',
    hubLabel: 'Housing, Rent & Permits',
    departmentId: 'dhca',
    imageKey: 'housingNeighborhood',
    imageAlt: COUNTY_MEDIA_MAP.housingNeighborhood.defaultAlt,
    caption: 'Tenant protections, MPDU affordable housing, and residential permitting.',
  },
  {
    id: 'hhs',
    hubLabel: 'Health & Human Services',
    departmentId: 'dhhs',
    imageKey: 'hhsCommunityCare',
    imageAlt: COUNTY_MEDIA_MAP.hhsCommunityCare.defaultAlt,
    caption: 'SNAP, Medicaid, family care, senior services, and 24/7 crisis support.',
  },
  {
    id: 'business',
    hubLabel: 'Business, Permitting & Contracting',
    departmentId: 'cec',
    imageKey: 'businessMainstreet',
    imageAlt: COUNTY_MEDIA_MAP.businessMainstreet.defaultAlt,
    caption: 'Small business licensing, commercial permits, and county procurement.',
  },
  {
    id: 'voting',
    hubLabel: 'Voting & Elections',
    departmentId: 'boe',
    imageKey: 'votingCivicCenter',
    imageAlt: COUNTY_MEDIA_MAP.votingCivicCenter.defaultAlt,
    caption: 'Voter registration, mail-in ballots, drop boxes, and accessible early voting.',
  },
  {
    id: 'alerts',
    hubLabel: 'County Alerts & Service Status',
    departmentId: 'oemhs',
    imageKey: 'heroCivic',
    imageAlt: COUNTY_MEDIA_MAP.heroCivic.defaultAlt,
    caption: 'Official operating status for facilities, Ride On transit, courts, and trash pickup.',
  },
  {
    id: 'government-hub',
    hubLabel: 'Government, Leadership & Open Data',
    departmentId: 'council',
    imageKey: 'councilTownhall',
    imageAlt: COUNTY_MEDIA_MAP.councilTownhall.defaultAlt,
    caption: 'County Executive, County Council hearings, open budgets, and 28 departments.',
  },
];

export function isValidHttpsImageUrl(url?: string): boolean {
  const trimmed = (url || '').trim();
  if (!trimmed) return true;
  if (trimmed.length > 500) return false;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

export function resolveNewsImageSrc(options: {
  imageKey?: string;
  imageUrl?: string;
  fallbackImage?: string;
}): string | undefined {
  const url = (options.imageUrl || '').trim();
  if (url && isValidHttpsImageUrl(url)) return url;
  if (options.imageKey && PHOTO_BY_KEY.has(options.imageKey)) {
    return PHOTO_BY_KEY.get(options.imageKey);
  }
  return options.fallbackImage;
}

export function resolveMediaImageSrc(options: {
  imageKey?: string;
  imageUrl?: string;
  fallbackKey?: string;
  fallbackImage?: string;
}): string {
  const url = (options.imageUrl || '').trim();
  if (url && isValidHttpsImageUrl(url)) return url;
  if (options.imageKey && PHOTO_BY_KEY.has(options.imageKey)) {
    return PHOTO_BY_KEY.get(options.imageKey)!;
  }
  if (options.fallbackKey && PHOTO_BY_KEY.has(options.fallbackKey)) {
    return PHOTO_BY_KEY.get(options.fallbackKey)!;
  }
  return options.fallbackImage || heroCivic;
}

export function getDefaultAltForKey(key?: string): string {
  if (key && COUNTY_MEDIA_MAP[key]) {
    return COUNTY_MEDIA_MAP[key].defaultAlt;
  }
  return COUNTY_MEDIA_MAP.heroCivic.defaultAlt;
}

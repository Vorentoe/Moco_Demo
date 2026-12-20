import heroCivic from '../assets/images/moco_hero_civic_1797757828888.jpg';
import transitBus from '../assets/images/moco_transit_bus_1797757828979.jpg';
import libraryCommunity from '../assets/images/moco_library_community_1797757829986.jpg';
import parkGreenway from '../assets/images/moco_park_greenway_1797757829667.jpg';
import councilTownhall from '../assets/images/moco_council_townhall_1797757831649.jpg';

export interface CountyPhotoAsset {
  key: string;
  label: string;
  src: string;
  defaultAlt: string;
}

export const COUNTY_PHOTO_LIBRARY: CountyPhotoAsset[] = [
  {
    key: 'heroCivic',
    label: 'Civic Building & Plaza',
    src: heroCivic,
    defaultAlt: 'Montgomery County civic building and landscaped public plaza.',
  },
  {
    key: 'transitBus',
    label: 'Ride On Electric Bus',
    src: transitBus,
    defaultAlt: 'Montgomery County Ride On bus serving local commuters.',
  },
  {
    key: 'libraryCommunity',
    label: 'Public Library',
    src: libraryCommunity,
    defaultAlt: 'Residents reading and meeting inside a Montgomery County public library.',
  },
  {
    key: 'parkGreenway',
    label: 'Parks & Greenway',
    src: parkGreenway,
    defaultAlt: 'Tree-lined Montgomery County park trail and greenway.',
  },
  {
    key: 'councilTownhall',
    label: 'Council & Town Hall',
    src: councilTownhall,
    defaultAlt: 'Community members participating in a Montgomery County public meeting.',
  },
];

const PHOTO_BY_KEY = new Map(COUNTY_PHOTO_LIBRARY.map((p) => [p.key, p.src]));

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

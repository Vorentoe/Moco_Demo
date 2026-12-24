/**
 * Looks up a home's county recycling and trash days by street address, using
 * the same public map layers as the county's own collection-area map.
 *
 * The layers show routes, not which properties are eligible: apartments and
 * businesses inside a route still show a day. Callers must say so.
 * Addresses are sent in POST bodies and are never logged or stored.
 */
import { Router, type RequestHandler } from 'express';
import type { CollectionLookupResult, PlaceLookupResult, Weekday } from '../src/types/county.ts';

const GEOCODER =
  'https://gis3.montgomerycountymd.gov/arcgis/rest/services/geocode/Composite_Locator/GeocodeServer/findAddressCandidates';
const ROUTES = 'https://depgis.montgomerycountymd.gov/arcgis/rest/services/SWS/SWSRoutes/MapServer';
const RECYCLING_LAYER = `${ROUTES}/3`;
const TRASH_LAYER = `${ROUTES}/1`;
const MUNICIPALITIES =
  'https://geohub.montgomerycountymd.gov/mapping1/rest/services/Boundaries/Municipalities/FeatureServer/0';

const TIMEOUT_MS = 8000;
/** The county rate-limits its map service, so stay well under it. */
const MAX_LOOKUPS_PER_MINUTE = 60;

/** Boundary names from the map layer, with the links the county publishes for each town. */
const TOWNS: Record<string, { name: string; url: string }> = {
  BARNESVILLE: { name: 'Town of Barnesville', url: 'https://www.barnesvillemd.org/services' },
  BROOKEVILLE: { name: 'Town of Brookeville', url: 'https://townofbrookevillemd.org/services/trash-recycling/' },
  'CHEVY CHASE SEC. 3': { name: 'Chevy Chase, Section 3', url: 'https://www.chevychasesection3.org/230/Trash-Collection-and-Recycling' },
  'CHEVY CHASE SEC. 5': { name: 'Chevy Chase, Section 5', url: 'https://www.chevychasesection5.org/1212/Trash-Recycling' },
  'CHEVY CHASE VIEW': { name: 'Town of Chevy Chase View', url: 'https://www.chevychaseviewmd.gov/1208/Household-Refuse' },
  'CHEVY CHASE VILLAGE': { name: 'Chevy Chase Village', url: 'https://www.chevychasevillagemd.gov/149/Public-Works' },
  'NORTH CHEVY CHASE': { name: 'Village of North Chevy Chase', url: 'https://northchevychase.gov/services/' },
  'TOWN OF CHEVY CHASE': { name: 'Town of Chevy Chase', url: 'https://www.townofchevychase.org/169/Trash-Recycling-Composting' },
  DRUMMOND: { name: 'Village of Drummond', url: 'https://villageofdrummond.com/?page_id=15' },
  'FRIENDSHIP HEIGHTS': { name: 'Village of Friendship Heights', url: 'https://www.friendshipheightsmd.gov/' },
  GAITHERSBURG: { name: 'City of Gaithersburg', url: 'https://www.gaithersburgmd.gov/services/recycling-bulk-pick-up' },
  'GARRETT PARK': { name: 'Town of Garrett Park', url: 'https://www.garrettparkmd.gov/resources/resident_information/trash___recycling.php' },
  'GLEN ECHO': { name: 'Town of Glen Echo', url: 'https://glenecho.org/trash-recycling/' },
  KENSINGTON: { name: 'Town of Kensington', url: 'https://tok.md.gov/trash-brush-recycling-composting/' },
  LAYTONSVILLE: { name: 'Town of Laytonsville', url: 'https://www.laytonsville.md.us/svcs' },
  'MARTINS ADDITION': { name: "Village of Martin's Additions", url: 'https://www.martinsadditions.org/services/trash_and_recycling_collections/index.php' },
  POOLESVILLE: { name: 'Town of Poolesville', url: 'https://www.ci.poolesville.md.us/270/Trash-Recycling' },
  ROCKVILLE: { name: 'City of Rockville', url: 'https://www.rockvillemd.gov/services/recycling-trash-and-yard-waste-collection/' },
  SOMERSET: { name: 'Town of Somerset', url: 'https://townofsomerset.com/services/trash,_recycling,___composting.php' },
  'TAKOMA PARK': { name: 'City of Takoma Park', url: 'https://takomaparkmd.gov/245/Curbside-Collection-Services' },
  'WASHINGTON GROVE': { name: 'Town of Washington Grove', url: 'https://washingtongrovemd.org/government/government-overview/services/' },
};

const WEEKDAYS: readonly string[] = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday'];

interface Candidate {
  address: string;
  score: number;
  location: { x: number; y: number };
}

type Fetch = typeof fetch;

async function askCounty<T>(fetchImpl: Fetch, url: string, params: Record<string, string>): Promise<T> {
  const res = await fetchImpl(url, {
    method: 'POST',
    body: new URLSearchParams({ ...params, f: 'json' }),
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  if (!res.ok) throw new Error(`County map service returned ${res.status}`);
  // The map service reports failures as 200 with an error body.
  const body = (await res.json()) as T & { error?: { code?: number } };
  if (body.error) throw new Error(`County map service error ${body.error.code ?? ''}`);
  return body;
}

async function attributesAt(fetchImpl: Fetch, layer: string, point: Candidate['location'], field: string) {
  const body = await askCounty<{ features?: Array<{ attributes: Record<string, unknown> }> }>(
    fetchImpl,
    `${layer}/query`,
    {
      geometry: JSON.stringify(point),
      geometryType: 'esriGeometryPoint',
      inSR: '4326',
      spatialRel: 'esriSpatialRelIntersects',
      outFields: field,
      returnGeometry: 'false',
    },
  );
  if (!Array.isArray(body.features)) throw new Error('County map service returned no feature list');
  return [...new Set(body.features.map((f) => String(f.attributes[field] ?? '').trim()))];
}

/** One clear day, or null when there is no route. Conflicting routes are an error, not a guess. */
function toDay(values: string[]): Weekday | null {
  if (values.length === 0) return null;
  const day = values[0].toLowerCase();
  if (values.length > 1 || !WEEKDAYS.includes(day)) throw new Error('Unclear route data');
  return day as Weekday;
}

/** The county lists one home under several place names, so compare street and ZIP only. */
function homeKey(address: string): string {
  const parts = address.toUpperCase().split(',').map((p) => p.trim());
  return `${parts[0]}|${parts.length > 1 ? parts[parts.length - 1] : ''}`;
}

const tidy = (value: string) => value.replace(/\s+/g, ' ').trim();

const withoutUnit = (input: string) =>
  tidy(input.replace(/(?:\b(?:apt|apartment|unit|suite|ste)\b\.?|#)\s*[\w-]+/gi, ' '));

/** One clear match, a list to choose from, or nothing. `accepts` decides which kinds of place count. */
async function findPlace(
  query: string,
  accepts: RegExp,
  fetchImpl: Fetch,
): Promise<{ match: Candidate } | Extract<PlaceLookupResult, { status: 'choose' | 'not_found' }>> {
  const { candidates = [] } = await askCounty<{ candidates?: Candidate[] }>(fetchImpl, GEOCODER, {
    SingleLine: query,
    outSR: '4326',
    maxLocations: '10',
  });
  const matches = new Map<string, Candidate>();
  for (const c of [...candidates].sort((a, b) => b.score - a.score)) {
    if (c.score >= 80 && accepts.test(c.address) && !matches.has(homeKey(c.address))) matches.set(homeKey(c.address), c);
  }
  const ranked = [...matches.values()];
  if (ranked.length === 0) return { status: 'not_found' };

  const perfect = ranked.filter((c) => c.score === 100);
  const match =
    matches.get(homeKey(query)) ??
    (perfect.length === 1 ? perfect[0] : undefined);
  // Neighbors can have different days, so ask instead of picking the closest match.
  return match
    ? { match }
    : { status: 'choose', options: (perfect.length ? perfect : ranked).slice(0, 5).map((c) => c.address) };
}

const townFrom = (areas: string[]) => areas.map((a) => TOWNS[a.toUpperCase()]).find(Boolean);

/** Finds an address or a street corner, and the city or town it is in, if any. */
export async function lookUpPlace(input: string, fetchImpl: Fetch = fetch): Promise<PlaceLookupResult> {
  const query = withoutUnit(input);
  if (!/[a-z]/i.test(query)) return { status: 'not_found' };
  // A street name alone matches somewhere along the street, which would send a crew to the wrong spot.
  const found = await findPlace(query, /^\d|&/, fetchImpl);
  if ('status' in found) return found;
  const areas = await attributesAt(fetchImpl, MUNICIPALITIES, found.match.location, 'AREA_NAME');
  return { status: 'found', address: found.match.address, town: townFrom(areas)?.name ?? null };
}

export async function lookUpCollection(input: string, fetchImpl: Fetch = fetch): Promise<CollectionLookupResult> {
  const query = withoutUnit(input);
  if (!/^\d+\S*\s+\S/.test(query)) return { status: 'not_found' };
  const found = await findPlace(query, /^\d/, fetchImpl);
  if ('status' in found) return found;
  const { match } = found;

  const [recycling, trash, areas] = await Promise.all([
    attributesAt(fetchImpl, RECYCLING_LAYER, match.location, 'DAYS'),
    attributesAt(fetchImpl, TRASH_LAYER, match.location, 'DAYS'),
    attributesAt(fetchImpl, MUNICIPALITIES, match.location, 'AREA_NAME'),
  ]);
  const recyclingDay = toDay(recycling);
  const trashDay = toDay(trash);
  if (recyclingDay || trashDay) return { status: 'county', address: match.address, recyclingDay, trashDay };

  const town = townFrom(areas);
  return town
    ? { status: 'town', address: match.address, town: town.name, url: town.url }
    : { status: 'no_service', address: match.address };
}

/** POST / looks up pickup days; POST /place finds an address or corner. They share one limit. */
export function createCollectionDayRouter(fetchImpl: Fetch = fetch) {
  const router = Router();
  let windowStart = 0;
  let count = 0;

  const answerWith =
    (lookUp: (address: string, fetchImpl: Fetch) => Promise<unknown>): RequestHandler =>
    async (req, res) => {
      const address = (req.body as { address?: unknown } | undefined)?.address;
      if (typeof address !== 'string' || !address.trim() || address.length > 150) {
        res.status(400).json({ error: 'Enter a street address.' });
        return;
      }
      const now = Date.now();
      if (now - windowStart > 60_000) {
        windowStart = now;
        count = 0;
      }
      count += 1;
      if (count > MAX_LOOKUPS_PER_MINUTE) {
        res.status(503).json({ error: 'The address lookup is busy.' });
        return;
      }
      try {
        res.set('Cache-Control', 'no-store').json(await lookUp(address, fetchImpl));
      } catch (err) {
        console.error('Address lookup failed:', err instanceof Error ? err.message : 'unknown error');
        res.status(503).json({ error: 'The county map service is not responding.' });
      }
    };

  router.post('/', answerWith(lookUpCollection));
  router.post('/place', answerWith(lookUpPlace));

  return router;
}

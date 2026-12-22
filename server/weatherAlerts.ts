/** Live National Weather Service alerts for Montgomery County, MD. */
import { Router } from 'express';
import type { WeatherAlert, WeatherAlertsResponse } from '../src/types/county.ts';

// Warnings are filed by county and most watches and winter alerts by forecast
// zone, so asking for the county code alone misses some.
const COUNTY = 'MDC031';
const ZONES: Record<string, string> = {
  MDZ503: 'Northwest Montgomery County',
  MDZ504: 'Central and Southeast Montgomery County',
};
const FEED = `https://api.weather.gov/alerts/active?status=actual&zone=${[COUNTY, ...Object.keys(ZONES)].join(',')}`;

const FRESH_MS = 60_000;
/** After this long without a good answer, say so rather than show old alerts. */
const STALE_MS = 5 * 60_000;
const TIMEOUT_MS = 8000;
const RETRY_DELAY_MS = 500;

interface NwsProperties {
  id: string;
  event: string;
  status: string;
  messageType: string;
  urgency: string;
  onset?: string | null;
  ends?: string | null;
  expires: string;
  description?: string | null;
  instruction?: string | null;
  geocode?: { UGC?: string[] };
}

/** NWS text is hard-wrapped, with headings like "* WHAT...Heavy snow". */
function paragraphs(text: string | null | undefined): string[] {
  return (text ?? '')
    .split(/\n\s*\n/)
    .map((p) =>
      p
        .replace(/\s+/g, ' ')
        .trim()
        .replace(/^(?:\* ?)?([A-Z][A-Z /]*[A-Z])\.\.\.\s*/, (_m, label: string) => `${label[0]}${label.slice(1).toLowerCase()}: `)
        .replace(/^\* /, ''),
    )
    .filter(Boolean);
}

function areaOf(codes: string[]): string {
  const zones = Object.keys(ZONES).filter((z) => codes.includes(z));
  return !codes.includes(COUNTY) && zones.length === 1 ? ZONES[zones[0]] : 'Montgomery County';
}

export function toWeatherAlerts(features: Array<{ properties: NwsProperties }>, now: number): WeatherAlert[] {
  return features
    .map((f) => f.properties)
    .filter(
      (p) =>
        p.status === 'Actual' &&
        p.messageType !== 'Cancel' &&
        p.urgency !== 'Past' &&
        Date.parse(p.ends ?? p.expires) > now,
    )
    .map((p) => ({
      id: p.id,
      event: p.event,
      urgent: /\b(warning|emergency)\b/i.test(p.event),
      area: areaOf(p.geocode?.UGC ?? []),
      startsAt: p.onset && Date.parse(p.onset) > now ? p.onset : null,
      endsAt: p.ends ?? p.expires,
      whatToDo: paragraphs(p.instruction),
      details: paragraphs(p.description),
    }))
    .sort((a, b) => Number(b.urgent) - Number(a.urgent) || Date.parse(a.endsAt) - Date.parse(b.endsAt));
}

export function createWeatherAlertsRouter(fetchImpl: typeof fetch = fetch, clock: () => number = Date.now) {
  const router = Router();
  let last: { at: number; features: Array<{ properties: NwsProperties }> } | null = null;
  let pending: Promise<void> | null = null;

  const ask = () =>
    fetchImpl(FEED, {
      headers: { Accept: 'application/geo+json', 'User-Agent': 'county-portal-prototype' },
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });

  async function refresh() {
    let res = await ask();
    // The weather service has brief 5xx spells that often clear on the next try.
    if (res.status >= 500) {
      await new Promise((resolve) => setTimeout(resolve, RETRY_DELAY_MS));
      res = await ask();
    }
    if (!res.ok) throw new Error(`Weather service returned ${res.status}`);
    const body = (await res.json()) as { features?: unknown };
    if (!Array.isArray(body.features)) throw new Error('Weather service returned no alert list');
    last = { at: clock(), features: body.features };
  }

  router.get('/', async (_req, res) => {
    if (!last || clock() - last.at > FRESH_MS) {
      // One request to the weather service however many visitors are waiting.
      pending ??= refresh().finally(() => {
        pending = null;
      });
      try {
        await pending;
      } catch (err) {
        console.error('Weather alerts failed:', err instanceof Error ? err.message : 'unknown error');
      }
    }
    res.set('Cache-Control', 'no-store');
    if (!last || clock() - last.at > STALE_MS) {
      res.status(503).json({ error: 'Weather alerts are not available.' });
      return;
    }
    const body: WeatherAlertsResponse = {
      checkedAt: new Date(last.at).toISOString(),
      alerts: toWeatherAlerts(last.features, clock()),
    };
    res.json(body);
  });

  return router;
}

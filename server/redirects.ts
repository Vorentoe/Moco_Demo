import type { RequestHandler } from 'express';
import type pg from 'pg';
import { LEGACY_REDIRECTS } from '../src/data/legacyRedirects.ts';
import { isPagePath, routeToPath } from '../src/lib/routes.ts';

export interface RedirectRule {
  legacyPath: string;
  targetRoute: string;
  statusCode: number;
}

const DEFAULT_RULES: RedirectRule[] = LEGACY_REDIRECTS.map((r) => ({ ...r, statusCode: 301 }));
const REFRESH_MS = 60_000;

/** One form for paths that mean the same page: no trailing slash or index file, lower case. */
export function normalizePath(path: string): string {
  let decoded = path;
  try {
    decoded = decodeURIComponent(path);
  } catch {
    // Keep a badly encoded path as it is; it will match nothing.
  }
  return decoded.toLowerCase().replace(/\/index\.html?$/, '').replace(/\/+$/, '') || '/';
}

/** Where a rule sends people. Null when the stored target is not a safe address. */
function targetAddress(targetRoute: string): string | null {
  const target = routeToPath(targetRoute.trim());
  if (/^https:\/\/[^\s\\]+$/.test(target)) return target;
  return /^\/(?![/\\])[^\s\\]*$/.test(target) ? target : null;
}

export type RedirectResult = { status: number; location?: string } | null;

export function findRedirect(path: string, rules: Map<string, RedirectRule>): RedirectResult {
  if (isPagePath(path)) return null; // A live page always wins over an old rule.
  const normalized = normalizePath(path);
  if (isPagePath(normalized)) return { status: 301, location: normalized };
  const rule = rules.get(normalized);
  if (!rule) return null;
  if (rule.statusCode === 410) return { status: 410 };
  const location = targetAddress(rule.targetRoute);
  if (!location || normalizePath(location.split(/[?#]/)[0]) === normalized) return null;
  return { status: rule.statusCode === 302 ? 302 : 301, location };
}

export function buildRules(stored: RedirectRule[] = []): Map<string, RedirectRule> {
  const withSlash = (value: string) => {
    // Imported rules may hold the full county address.
    const path = value.replace(/^https?:\/\/[^/]+/i, '');
    return path.startsWith('/') ? path : `/${path}`;
  };
  // Staff rules come last, so they replace a built-in rule for the same path.
  return new Map([...DEFAULT_RULES, ...stored].map((r) => [normalizePath(withSlash(r.legacyPath.trim())), r]));
}

/** Sends old county addresses to their new page, before any page is served. */
export function createRedirects(pool: pg.Pool | null): RequestHandler {
  let rules = buildRules();
  let loadedAt = 0;
  let loading: Promise<void> | null = null;

  const refresh = async (db: pg.Pool) => {
    try {
      const { rows } = await db.query(
        'SELECT legacy_path, target_route, status_code FROM cms_redirects ORDER BY updated_at ASC',
      );
      rules = buildRules(
        rows.map((r) => ({
          legacyPath: String(r.legacy_path),
          targetRoute: String(r.target_route),
          statusCode: Number(r.status_code),
        })),
      );
    } catch (err) {
      // Keep the last good rules. The table may not exist until staff first save something.
      console.error('Could not load redirects:', err instanceof Error ? err.message : err);
    } finally {
      loadedAt = Date.now();
      loading = null;
    }
  };

  return async (req, res, next) => {
    if ((req.method !== 'GET' && req.method !== 'HEAD') || req.path.startsWith('/api/') || isPagePath(req.path)) {
      next();
      return;
    }
    if (pool && Date.now() - loadedAt > REFRESH_MS) {
      loading ??= refresh(pool);
      // Only the first visit waits; later ones use the rules already loaded.
      if (!loadedAt) await loading;
    }
    const found = findRedirect(req.path, rules);
    if (!found) {
      next();
      return;
    }
    // Short cache, so a corrected rule reaches people who followed the old one.
    res.set('Cache-Control', 'public, max-age=3600');
    if (found.location) res.redirect(found.status, found.location);
    else {
      res.locals.gone = true;
      next();
    }
  };
}

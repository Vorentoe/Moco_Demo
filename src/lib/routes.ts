/**
 * Page addresses, shared by the browser and the server.
 *
 * Inside the app a page is named by its route key, such as `#housing` or `#department/dot`.
 * Keys are stored in CMS records, so they stay as they are; residents only see the address,
 * such as `/housing` or `/departments/dot`. Old `#housing` links keep working.
 */
import { DEPARTMENT_IDS } from '../data/departmentIds.ts';
import { RESIDENT_PATHS } from '../data/residentPages.ts';

const PAGE_PATHS: Record<string, string> = {
  '#mc311': '/mc311',
  '#housing': '/housing',
  '#hhs': '/health',
  '#business': '/business',
  '#government-hub': '/government',
  '#alerts': '/alerts',
  '#transit': '/transit',
  '#parks-rec': '/parks-rec',
  '#voting': '/voting',
  '#news-events': '/news-events',
  '#search': '/search',
  '#staff-cms': '/staff',
};
const PATH_PAGES = new Map(Object.entries(PAGE_PATHS).map(([key, path]) => [path, key]));

/** Pages with one address per record: route key prefix and address prefix. */
const RECORD_PATHS = [
  ['#department/', '/departments/'],
  ['#news-events/', '/news-events/'],
  ['#service/', '/services/'],
] as const;

/** Pages with sections that can be linked to, as in `#housing/rent` and `/housing#rent`. */
const SECTION_KEY = /^#(housing|hhs)\/([a-z-]+)$/;

export const HOME_ROUTE = '#top';
export const NOT_FOUND_ROUTE = '#not-found';

/** The address of a route key. Anything that is not a route key is returned unchanged. */
export function routeToPath(route: string): string {
  if (!route.startsWith('#')) return route;
  if (route === HOME_ROUTE || route === '#') return '/';
  if (route.startsWith('#/')) return route.slice(1);
  if (route.startsWith('#search?')) return `/search${route.slice('#search'.length)}`;
  const section = route.match(SECTION_KEY);
  if (section) return `${PAGE_PATHS[`#${section[1]}`]}#${section[2]}`;
  for (const [key, path] of RECORD_PATHS) {
    if (route.startsWith(key)) return path + route.slice(key.length);
  }
  return PAGE_PATHS[route] ?? `/${route}`; // The rest are sections of the home page.
}

/** Whether a hash names a page of its own, rather than a spot on the current page. */
function isPageKey(hash: string): boolean {
  return (
    hash in PAGE_PATHS ||
    hash.startsWith('#/') ||
    hash.startsWith('#search?') ||
    SECTION_KEY.test(hash) ||
    RECORD_PATHS.some(([key]) => hash.startsWith(key))
  );
}

/** The route key for an address. */
export function locationToRoute(loc: { pathname: string; search?: string; hash?: string }): string {
  const hash = loc.hash ?? '';
  // Old links, such as `/#housing`, name the page in the hash.
  if (isPageKey(hash)) {
    return hash.startsWith('#/') && !RESIDENT_PATHS.has(hash.slice(1)) ? NOT_FOUND_ROUTE : hash;
  }
  const { pathname } = loc;
  if (pathname === '/') return hash.length > 1 ? hash : HOME_ROUTE;
  if (pathname === '/search') return `#search${loc.search ?? ''}`;
  if (RESIDENT_PATHS.has(pathname)) return `#${pathname}`;
  const page = PATH_PAGES.get(pathname);
  if (page) {
    const sectionKey = `${page}/${hash.slice(1)}`;
    return SECTION_KEY.test(sectionKey) ? sectionKey : page;
  }
  for (const [key, path] of RECORD_PATHS) {
    const id = pathname.startsWith(path) ? pathname.slice(path.length) : '';
    if (id && !id.includes('/')) return key + id;
  }
  return NOT_FOUND_ROUTE;
}

/** Whether the site has a page at this path. */
export function isPagePath(pathname: string): boolean {
  const route = locationToRoute({ pathname });
  if (route.startsWith('#department/')) return DEPARTMENT_IDS.has(route.slice('#department/'.length));
  return route !== NOT_FOUND_ROUTE;
}

/** Turns what staff may type as a link target, `/housing` or `#housing`, into a route key. */
export function toRoute(target: string): string {
  if (!target.startsWith('/') || target.startsWith('//')) return target;
  const url = new URL(target, 'https://portal.invalid');
  return locationToRoute(url);
}

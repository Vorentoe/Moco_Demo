/** Checks on what the AI model returns, plus the date line sent with each question. */

const PAGE_ROUTES = new Set([
  '#housing',
  '#hhs',
  '#mc311',
  '#schedule',
  '#business',
  '#government-hub',
  '#news-events',
  '#alerts',
  '#transit',
  '#parks-rec',
  '#voting',
  '#services',
  '#departments',
  '#search',
]);
const DETAIL_ROUTE = /^#(department|service)\/[\w%.~-]+$/;

/** The route if the site has a page like it, otherwise the MC311 page. */
export function safeHref(href: string): string {
  const clean = href.trim();
  return PAGE_ROUTES.has(clean) || DETAIL_ROUTE.test(clean) ? clean : '#mc311';
}

const SHORT_NUMBERS = new Set(['911', '988', '311']);
const FULL_NUMBER = /(?:\+?1[\s.-]*)?\(?\d{3}\)?[\s.-]*\d{3}[\s.-]*\d{4}(?!\d)/g;

/** Ten digits, without punctuation or a leading 1. */
const phoneDigits = (phone: string) => phone.replace(/\D/g, '').slice(-10);

/** The phone text if every number in it is in the source text or is 911, 988 or 311, otherwise ''. */
export function verifiedPhone(phone: string, sourceText: string): string {
  const known = new Set((sourceText.match(FULL_NUMBER) ?? []).map(phoneDigits));
  const fullNumbers = phone.match(FULL_NUMBER) ?? [];
  const otherNumbers = phone.replace(FULL_NUMBER, ' ').match(/\d+/g) ?? [];
  const allKnown =
    fullNumbers.length + otherNumbers.length > 0 &&
    fullNumbers.every((n) => known.has(phoneDigits(n))) &&
    otherNumbers.every((n) => SHORT_NUMBERS.has(n));
  return allKnown ? phone.trim() : '';
}

/** Today's date in the county. Call it for each request so a long-running server stays right. */
export function todayLine(now: Date = new Date()): string {
  const date = now.toLocaleDateString('en-US', { timeZone: 'America/New_York', dateStyle: 'full' });
  return `Today is ${date}.`;
}

import { COUNTY_HOLIDAYS } from '../data/countyHolidays.ts';
import { alertTerm, type TranslationPack } from '../data/translations.ts';
import type { LanguageCode } from '../types/county';
import { countyToday, upcomingPickupChanges } from './collectionSlide.ts';

/** Id of the built-in notice. Staff can replace it by saving a notice with the same id. */
export const PICKUP_NOTICE_ID = 'alert-winter-schedule';

/** Dated wording for the holiday pickup notice, or null when no change is coming up. */
export function pickupNotice(
  t: TranslationPack,
  language: LanguageCode,
  today = countyToday(),
): { title: string; detail: string; action: string } | null {
  const changes = upcomingPickupChanges(today);
  if (changes.length === 0) return null;
  const longDate = (date: string) =>
    new Intl.DateTimeFormat(language, { weekday: 'long', month: 'long', day: 'numeric', timeZone: 'UTC' }).format(
      new Date(`${date}T00:00:00Z`),
    );
  const detail = changes
    .map(({ holiday, from, lastPickup }) =>
      (from === 'friday' ? t.pickupNoticeFriday : t.pickupNoticeFrom)
        .replace('{holiday}', alertTerm(t, COUNTY_HOLIDAYS[holiday]?.name ?? longDate(holiday)))
        .replace('{day}', t.scheduleDays[from])
        .replace('{date}', longDate(lastPickup)),
    )
    .join(' ');
  return { title: t.pickupNoticeTitle, detail, action: t.pickupNoticeAction };
}

import { COUNTY_HOLIDAYS, HOLIDAYS_KNOWN_THROUGH, type CountyHoliday } from '../data/countyHolidays.ts';
import { alertTerm, TRANSLATIONS, type TranslationPack } from '../data/translations.ts';
import type { LanguageCode } from '../types/county';
import { addDays, slideHolidayInWeek } from './collectionSlide.ts';

export interface ServiceStatus {
  service: string;
  /** What is planned for today. Not a live open or closed signal. */
  today: string;
  detail: string;
  /** Changes in the next seven days. */
  upcoming: string[];
  route: string;
}

const weekday = (date: string) => new Date(`${date}T00:00:00Z`).getUTCDay();

type Describe = (t: TranslationPack, date: string, holiday?: CountyHoliday) => string;

const closedFor = (t: TranslationPack, holiday: CountyHoliday) =>
  t.alertsClosedFor.replace('{holiday}', alertTerm(t, holiday.name));

const offices: Describe = (t, date, holiday) => {
  if (holiday?.officesClosed) return closedFor(t, holiday);
  return [0, 6].includes(weekday(date)) ? t.alertsClosedWeekend : t.alertsOfficeHours;
};

const libraries: Describe = (t, date, holiday) => {
  if (holiday?.libraries === 'closed') return closedFor(t, holiday);
  if (holiday?.libraries === 'early') return t.alertsLibrariesEarly;
  return weekday(date) === 0 ? t.alertsLibrariesSome : t.alertsLibrariesNormal;
};

const rideOn: Describe = (t, date, holiday) =>
  alertTerm(
    t,
    holiday?.rideOn ?? { 0: 'Sunday schedule', 6: 'Saturday schedule' }[weekday(date)] ?? 'Weekday schedule',
  );

/** How a weekday holiday moves trash and recycling pickup that week. */
export function pickupChange(holiday: string, t: TranslationPack, language: LanguageCode): string {
  if (weekday(holiday) === 5) return t.alertsTrashFriday;
  const day = new Intl.DateTimeFormat(language, { weekday: 'long', timeZone: 'UTC' }).format(new Date(`${holiday}T00:00:00Z`));
  return t.alertsTrashFrom.replace('{day}', day);
}

export function plannedServices(
  today: string,
  t: TranslationPack = TRANSLATIONS.en,
  language: LanguageCode = 'en',
): ServiceStatus[] {
  const format = (date: string, options: Intl.DateTimeFormatOptions) =>
    new Intl.DateTimeFormat(language, { ...options, timeZone: 'UTC' }).format(new Date(`${date}T00:00:00Z`));
  const longDate = (date: string) => format(date, { weekday: 'long', month: 'long', day: 'numeric' });

  const known = today <= HOLIDAYS_KNOWN_THROUGH;
  const now = (describe: Describe) => (known ? describe(t, today, COUNTY_HOLIDAYS[today]) : t.alertsCheckHours);
  const upcoming = (describe: Describe, changes: (h: CountyHoliday) => unknown) =>
    [1, 2, 3, 4, 5, 6, 7]
      .map((n) => addDays(today, n))
      .filter((date) => COUNTY_HOLIDAYS[date] && changes(COUNTY_HOLIDAYS[date]))
      .map((date) =>
        t.alertsUpcoming
          .replace('{date}', longDate(date))
          .replace('{change}', describe(t, date, COUNTY_HOLIDAYS[date])),
      );

  const slide = slideHolidayInWeek(today);
  const nextSlide = slide ? null : slideHolidayInWeek(addDays(today, 7));
  const slideText = (holiday: string) => pickupChange(holiday, t, language);

  return [
    {
      service: t.alertsOffices,
      today: now(offices),
      detail: t.alertsOfficesDetail,
      upcoming: upcoming(offices, (h) => h.officesClosed),
      route: '#departments',
    },
    {
      service: t.alertsRideOn,
      today: now(rideOn),
      detail: t.alertsRideOnDetail,
      upcoming: upcoming(rideOn, (h) => h.rideOn),
      route: '#transit',
    },
    {
      service: t.alertsLibraries,
      today: now(libraries),
      detail: t.alertsLibrariesDetail,
      upcoming: upcoming(libraries, (h) => h.libraries),
      route: '#parks-rec',
    },
    {
      service: t.alertsTrash,
      today: !known
        ? t.alertsTrashCheck
        : slide
          ? t.alertsThisWeek.replace('{change}', slideText(slide))
          : t.alertsTrashNormal,
      detail: t.alertsTrashDetail,
      upcoming: nextSlide
        ? [t.alertsWeekOf.replace('{date}', longDate(nextSlide)).replace('{change}', slideText(nextSlide))]
        : [],
      route: '#schedule',
    },
  ];
}

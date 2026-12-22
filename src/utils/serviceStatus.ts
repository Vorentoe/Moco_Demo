import { COUNTY_HOLIDAYS, HOLIDAYS_KNOWN_THROUGH, type CountyHoliday } from '../data/countyHolidays.ts';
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

const UNKNOWN = 'Check today’s hours';

const weekday = (date: string) => new Date(`${date}T00:00:00Z`).getUTCDay();
const format = (date: string, options: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat('en-US', { ...options, timeZone: 'UTC' }).format(new Date(`${date}T00:00:00Z`));
const longDate = (date: string) => format(date, { weekday: 'long', month: 'long', day: 'numeric' });

function offices(date: string, holiday?: CountyHoliday): string {
  if (holiday?.officesClosed) return `Closed for ${holiday.name}`;
  return [0, 6].includes(weekday(date)) ? 'Closed for the weekend' : 'Normal hours, 8:30 AM to 5 PM';
}

function libraries(date: string, holiday?: CountyHoliday): string {
  if (holiday?.libraries === 'closed') return `Closed for ${holiday.name}`;
  if (holiday?.libraries === 'early') return 'All branches close by 6 PM';
  return weekday(date) === 0 ? 'Some branches open' : 'Normal branch hours';
}

function rideOn(date: string, holiday?: CountyHoliday): string {
  if (holiday?.rideOn) return holiday.rideOn;
  return { 0: 'Sunday schedule', 6: 'Saturday schedule' }[weekday(date)] ?? 'Weekday schedule';
}

export function plannedServices(today: string): ServiceStatus[] {
  const known = today <= HOLIDAYS_KNOWN_THROUGH;
  const now = (describe: typeof offices) => (known ? describe(today, COUNTY_HOLIDAYS[today]) : UNKNOWN);
  const upcoming = (describe: typeof offices, changes: (h: CountyHoliday) => unknown) =>
    [1, 2, 3, 4, 5, 6, 7]
      .map((n) => addDays(today, n))
      .filter((date) => COUNTY_HOLIDAYS[date] && changes(COUNTY_HOLIDAYS[date]))
      .map((date) => `${longDate(date)}: ${describe(date, COUNTY_HOLIDAYS[date])}`);

  const slide = slideHolidayInWeek(today);
  const nextSlide = slide ? null : slideHolidayInWeek(addDays(today, 7));
  const slideText = (holiday: string) => {
    const day = format(holiday, { weekday: 'long' });
    return day === 'Friday' ? 'Friday pickups move to Saturday' : `Pickups from ${day} on move one day later`;
  };

  return [
    {
      service: 'County government offices',
      today: now(offices),
      detail: 'Some offices keep different hours. Check the department before you go.',
      upcoming: upcoming(offices, (h) => h.officesClosed),
      route: '#departments',
    },
    {
      service: 'Ride On and Flash buses',
      today: now(rideOn),
      detail: 'Ride On Flex, extRa, and Flash Blue may not run on holidays.',
      upcoming: upcoming(rideOn, (h) => h.rideOn),
      route: '#transit',
    },
    {
      service: 'Public libraries',
      today: now(libraries),
      detail: 'Hours vary by branch. Recreation centers have their own holiday hours.',
      upcoming: upcoming(libraries, (h) => h.libraries),
      route: '#parks-rec',
    },
    {
      service: 'Trash and recycling pickup',
      today: !known ? 'Check your pickup day' : slide ? `${slideText(slide)} this week` : 'Normal schedule this week',
      detail: 'County pickup only. Some cities and towns run their own collection.',
      upcoming: nextSlide ? [`Week of ${longDate(nextSlide)}: ${slideText(nextSlide)}`] : [],
      route: '#schedule',
    },
  ];
}

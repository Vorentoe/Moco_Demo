import type { Weekday } from '../types/county.ts';

/**
 * Weekday holidays that delay county pickups, from the county's holiday slide page:
 * https://www.montgomerycountymd.gov/department-environmental-protection/trash-recycling-yard-trim/holiday-slide-schedule-residential-recycling-trash-collections-shady-grove-transfer-station-recycling-center
 * Pickups on or after the holiday move one day later that week. Add 2028 when it is published.
 */
const SLIDE_HOLIDAYS = [
  '2026-12-25',
  '2027-01-01',
  '2027-01-18',
  '2027-02-15',
  '2027-05-31',
  '2027-09-06',
  '2027-11-11',
  '2027-11-25',
];
/** Past this date the holidays are unknown, so no date is given. */
const SCHEDULE_ENDS = '2027-12-31';

const DAY_INDEX: Record<Weekday, number> = { monday: 0, tuesday: 1, wednesday: 2, thursday: 3, friday: 4 };

const iso = (d: Date) => d.toISOString().slice(0, 10);
const addDays = (date: string, days: number) => iso(new Date(Date.parse(`${date}T00:00:00Z`) + days * 86_400_000));

/** Today's date in the county, whatever the visitor's own time zone. */
export function countyToday(now = new Date()): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'America/New_York' }).format(now);
}

export interface NextPickup {
  date: string;
  movedByHoliday: boolean;
}

export function nextPickup(day: Weekday, today = countyToday()): NextPickup | null {
  const mondayOffset = (new Date(`${today}T00:00:00Z`).getUTCDay() + 6) % 7;
  for (let week = 0; week < 2; week += 1) {
    const monday = addDays(today, week * 7 - mondayOffset);
    const usual = addDays(monday, DAY_INDEX[day]);
    const movedByHoliday = SLIDE_HOLIDAYS.some((h) => h >= monday && h <= usual);
    const date = movedByHoliday ? addDays(usual, 1) : usual;
    if (date >= today) return date <= SCHEDULE_ENDS ? { date, movedByHoliday } : null;
  }
  return null;
}

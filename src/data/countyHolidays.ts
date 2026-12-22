/**
 * Days when county services change their normal hours. Update when the county publishes 2028.
 *
 * Libraries: LIBRARY_HOLIDAYS_URL. Ride On: RIDE_ON_HOLIDAYS_URL.
 * Offices: the county's holiday news release for December 25 and January 1. For later
 * 2027 holidays the county has not published an office list yet, so these are the
 * county holidays on the trash slide page, on the weekday the libraries observe them.
 */
export const LIBRARY_HOLIDAYS_URL =
  'https://www.montgomerycountymd.gov/montgomery-county-public-libraries/library-locations/holidays-library-closings';
export const RIDE_ON_HOLIDAYS_URL =
  'https://www.montgomerycountymd.gov/department-transportation/holiday-schedules';

export interface CountyHoliday {
  name: string;
  officesClosed?: true;
  libraries?: 'closed' | 'early';
  /** Service that runs instead of the usual one for that weekday. */
  rideOn?: string;
}

const CHECK_RIDE_ON = 'Check the holiday schedule';

export const COUNTY_HOLIDAYS: Record<string, CountyHoliday> = {
  '2026-12-24': { name: 'Christmas Eve', libraries: 'early', rideOn: 'Weekday schedule, ends at 10 PM' },
  '2026-12-25': { name: 'Christmas Day', officesClosed: true, libraries: 'closed', rideOn: 'Sunday schedule' },
  '2026-12-31': { name: 'New Year’s Eve', libraries: 'early' },
  '2027-01-01': { name: 'New Year’s Day', officesClosed: true, libraries: 'closed', rideOn: 'Sunday schedule' },
  '2027-01-17': { name: 'Martin Luther King Jr. Day weekend', libraries: 'closed' },
  '2027-01-18': { name: 'Martin Luther King Jr. Day', officesClosed: true, libraries: 'closed', rideOn: 'Saturday schedule' },
  '2027-02-14': { name: 'Presidents Day weekend', libraries: 'closed' },
  '2027-02-15': { name: 'Presidents Day', officesClosed: true, libraries: 'closed', rideOn: 'Saturday schedule' },
  '2027-03-28': { name: 'Easter', libraries: 'closed' },
  '2027-04-19': { name: 'library staff day', libraries: 'closed' },
  '2027-05-30': { name: 'Memorial Day weekend', libraries: 'closed' },
  '2027-05-31': { name: 'Memorial Day', officesClosed: true, libraries: 'closed', rideOn: 'Sunday schedule' },
  '2027-06-18': { name: 'Juneteenth (observed)', officesClosed: true, libraries: 'closed', rideOn: 'Holiday schedule' },
  '2027-06-19': { name: 'Juneteenth', libraries: 'closed' },
  '2027-07-04': { name: 'Independence Day', libraries: 'closed' },
  // The Ride On page does not say what runs on these two observed days.
  '2027-07-05': { name: 'Independence Day (observed)', officesClosed: true, libraries: 'closed', rideOn: CHECK_RIDE_ON },
  '2027-09-05': { name: 'Labor Day weekend', libraries: 'closed' },
  '2027-09-06': { name: 'Labor Day', officesClosed: true, libraries: 'closed', rideOn: 'Sunday schedule' },
  '2027-11-11': { name: 'Veterans Day', officesClosed: true, libraries: 'closed', rideOn: 'Holiday schedule' },
  '2027-11-25': { name: 'Thanksgiving Day', officesClosed: true, libraries: 'closed', rideOn: 'Sunday schedule' },
  '2027-12-24': { name: 'Christmas Day (observed)', officesClosed: true, libraries: 'closed', rideOn: CHECK_RIDE_ON },
  '2027-12-25': { name: 'Christmas Day', libraries: 'closed', rideOn: CHECK_RIDE_ON },
};

/** After this date holidays are unknown, so the site must not claim normal hours. */
export const HOLIDAYS_KNOWN_THROUGH = '2027-12-25';

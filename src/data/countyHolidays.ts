/**
 * Days when county services change their normal hours. Update when the county publishes 2028.
 * Read Dec 23, 2026 from:
 * https://www.montgomerycountymd.gov/montgomery-county-public-libraries/library-locations/holidays-library-closings
 * https://www.montgomerycountymd.gov/department-transportation/holiday-schedules (Ride On, parking and the TRiPs store)
 *
 * Offices: the county's holiday news release for December 25 and January 1. For later
 * 2027 holidays the county has not published an office list yet, so these are the
 * county holidays on the trash slide page, on the weekday the libraries observe them.
 */
export const HOLIDAYS_CHECKED_ON = '2026-12-23';

/** The county page does not say what happens that day. */
export const NOT_ANNOUNCED = 'Check the holiday schedule';

export interface CountyHoliday {
  name: string;
  officesClosed?: true;
  libraries?: 'closed' | 'early';
  /** Service that runs instead of the usual one for that weekday. */
  rideOn?: string;
  /** County lots, garages and street spaces. Regular rates when left out. */
  parking?: 'Free' | typeof NOT_ANNOUNCED;
}

export const COUNTY_HOLIDAYS: Record<string, CountyHoliday> = {
  '2026-12-24': { name: 'Christmas Eve', libraries: 'early', rideOn: 'Weekday schedule, ends at 10 PM' },
  '2026-12-25': { name: 'Christmas Day', officesClosed: true, libraries: 'closed', rideOn: 'Sunday schedule', parking: 'Free' },
  '2026-12-31': { name: 'New Year’s Eve', libraries: 'early' },
  '2027-01-01': { name: 'New Year’s Day', officesClosed: true, libraries: 'closed', rideOn: 'Sunday schedule', parking: 'Free' },
  '2027-01-17': { name: 'Martin Luther King Jr. Day weekend', libraries: 'closed' },
  '2027-01-18': { name: 'Martin Luther King Jr. Day', officesClosed: true, libraries: 'closed', rideOn: 'Saturday schedule', parking: 'Free' },
  '2027-02-14': { name: 'Presidents Day weekend', libraries: 'closed' },
  '2027-02-15': { name: 'Presidents Day', officesClosed: true, libraries: 'closed', rideOn: 'Saturday schedule', parking: 'Free' },
  '2027-03-28': { name: 'Easter', libraries: 'closed' },
  '2027-04-19': { name: 'library staff day', libraries: 'closed' },
  '2027-05-30': { name: 'Memorial Day weekend', libraries: 'closed' },
  '2027-05-31': { name: 'Memorial Day', officesClosed: true, libraries: 'closed', rideOn: 'Sunday schedule', parking: 'Free' },
  '2027-06-18': { name: 'Juneteenth (observed)', officesClosed: true, libraries: 'closed', rideOn: 'Holiday schedule', parking: 'Free' },
  '2027-06-19': { name: 'Juneteenth', libraries: 'closed' },
  '2027-07-04': { name: 'Independence Day', libraries: 'closed', parking: 'Free' },
  // The transportation page does not cover July 5 or December 2027.
  '2027-07-05': { name: 'Independence Day (observed)', officesClosed: true, libraries: 'closed', rideOn: NOT_ANNOUNCED, parking: NOT_ANNOUNCED },
  '2027-09-05': { name: 'Labor Day weekend', libraries: 'closed' },
  '2027-09-06': { name: 'Labor Day', officesClosed: true, libraries: 'closed', rideOn: 'Sunday schedule', parking: 'Free' },
  '2027-11-11': { name: 'Veterans Day', officesClosed: true, libraries: 'closed', rideOn: 'Holiday schedule', parking: 'Free' },
  '2027-11-25': { name: 'Thanksgiving Day', officesClosed: true, libraries: 'closed', rideOn: 'Sunday schedule', parking: 'Free' },
  '2027-12-24': { name: 'Christmas Day (observed)', officesClosed: true, libraries: 'closed', rideOn: NOT_ANNOUNCED, parking: NOT_ANNOUNCED },
  '2027-12-25': { name: 'Christmas Day', libraries: 'closed', rideOn: NOT_ANNOUNCED, parking: NOT_ANNOUNCED },
};

/** After this date holidays are unknown, so the site must not claim normal hours. */
export const HOLIDAYS_KNOWN_THROUGH = '2027-12-25';

/** Silver Spring TRiPs Commuter Store. The Mobile Commuter Store is closed on all of these days. */
export const TRIPS_STORE_HOLIDAYS = {
  /** Open 10 AM to 4 PM. */
  short: ['2027-01-18', '2027-02-15', '2027-05-31', '2027-06-18', '2027-09-06', '2027-11-11'],
  closed: ['2026-12-25', '2026-12-31', '2027-01-01', '2027-03-28', '2027-07-04', '2027-11-25'],
};

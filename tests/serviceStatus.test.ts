import assert from 'node:assert/strict';
import { test } from 'node:test';
import { COUNTY_HOLIDAYS } from '../src/data/countyHolidays.ts';
import { plannedServices } from '../src/utils/serviceStatus.ts';

const today = (date: string) => plannedServices(date).map((s) => s.today);

test('closes offices and libraries on Christmas and moves Friday pickups', () => {
  assert.deepEqual(today('2026-12-25'), [
    'Closed for Christmas Day', 'Sunday schedule', 'Closed for Christmas Day', 'Friday pickups move to Saturday this week',
  ]);
});

test('warns ahead of the holiday on an ordinary weekday', () => {
  const [offices, rideOn, libraries, trash] = plannedServices('2026-12-22');
  assert.equal(offices.today, 'Normal hours, 8:30 AM to 5 PM');
  assert.deepEqual(offices.upcoming, ['Friday, December 25: Closed for Christmas Day']);
  assert.equal(rideOn.today, 'Weekday schedule');
  assert.deepEqual(libraries.upcoming, [
    'Thursday, December 24: All branches close by 6 PM', 'Friday, December 25: Closed for Christmas Day',
  ]);
  assert.equal(trash.today, 'Friday pickups move to Saturday this week');
});

test('knows weekends, Monday holidays and an ordinary week', () => {
  assert.deepEqual(today('2027-01-09').slice(0, 3), ['Closed for the weekend', 'Saturday schedule', 'Normal branch hours']);
  assert.deepEqual(today('2027-01-10').slice(0, 3), ['Closed for the weekend', 'Sunday schedule', 'Some branches open']);
  assert.equal(today('2027-01-19')[3], 'Pickups from Monday on move one day later this week');
  assert.equal(plannedServices('2027-01-12')[3].upcoming.length, 1);
  assert.deepEqual(today('2027-03-03'), [
    'Normal hours, 8:30 AM to 5 PM', 'Weekday schedule', 'Normal branch hours', 'Normal schedule this week',
  ]);
});

test('does not claim normal hours once the known holidays run out', () => {
  assert.equal(today('2027-12-27').some((s) => /normal|open/i.test(s)), false);
});

test('only closes offices on weekdays', () => {
  for (const [date, holiday] of Object.entries(COUNTY_HOLIDAYS)) {
    const day = new Date(`${date}T00:00:00Z`).getUTCDay();
    if (holiday.officesClosed) assert.ok(day >= 1 && day <= 5, date);
  }
});

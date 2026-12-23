import type { ReactNode } from 'react';
import {
  COUNTY_HOLIDAYS,
  HOLIDAYS_CHECKED_ON,
  HOLIDAYS_KNOWN_THROUGH,
  NOT_ANNOUNCED,
  TRIPS_STORE_HOLIDAYS,
  type CountyHoliday,
} from '../data/countyHolidays';
import { oldSiteUrl } from '../data/oldSiteLinks';
import { HOLIDAY_PAGE } from '../data/residentPages';
import { toolTranslator, translateToolText, type Translate } from '../data/toolTranslations';
import { alertTerm, type TranslationPack } from '../data/translations';
import type { LanguageCode } from '../types/county';
import { countyToday, slideHolidayInWeek } from '../utils/collectionSlide';
import { pickupChange } from '../utils/serviceStatus';
import { InternalLink, PageHeader, Section, TEXT_LINK } from './ResidentPageView';

interface HolidaysPageProps {
  t: TranslationPack;
  language: LanguageCode;
  onNavigate: (route: string) => void;
}

/** Only what changes that day, as service and plan. */
function changes(
  date: string,
  holiday: CountyHoliday,
  { t, tr, language }: { t: TranslationPack; tr: Translate; language: LanguageCode },
): [string, string][] {
  const announced = (value: string, text: string) =>
    value === NOT_ANNOUNCED ? tr('Not announced yet. Call 311.') : text;
  const rows: [string, string][] = [];
  if (holiday.officesClosed) rows.push([t.alertsOffices, tr('Closed')]);
  if (holiday.libraries) {
    rows.push([t.alertsLibraries, holiday.libraries === 'closed' ? tr('Closed') : t.alertsLibrariesEarly]);
  }
  if (holiday.rideOn) rows.push([t.alertsRideOn, announced(holiday.rideOn, alertTerm(t, holiday.rideOn))]);
  if (holiday.parking) rows.push([tr('County parking'), announced(holiday.parking, tr('Free'))]);
  if (slideHolidayInWeek(date) === date) {
    rows.push([t.alertsTrash, pickupChange(date, t, language)]);
  } else if (holiday.officesClosed) {
    rows.push([t.alertsTrash, tr('No change')]);
  }
  return rows;
}

function ExternalTextLink({ href, newTab, children }: { href: string; newTab: string; children: ReactNode }) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className={TEXT_LINK}>
      <span>
        {children} <span className="sr-only">{newTab}</span>
      </span>
    </a>
  );
}

export function HolidaysPage({ t, language, onNavigate }: HolidaysPageProps) {
  const tr = toolTranslator(language);
  const format = (date: string, options: Intl.DateTimeFormatOptions) =>
    new Intl.DateTimeFormat(language, { ...options, timeZone: 'UTC' }).format(new Date(`${date}T00:00:00Z`));
  const longDate = (date: string) => format(date, { dateStyle: 'long' });

  const today = countyToday();
  const upcoming = Object.entries(COUNTY_HOLIDAYS).filter(([date]) => date >= today);
  const years = [...new Set(upcoming.map(([date]) => date.slice(0, 4)))];
  const storeDays = (plan: 'short' | 'closed') =>
    TRIPS_STORE_HOLIDAYS[plan].filter((date) => date >= today).map(longDate);

  return (
    <article className="surface-canvas">
      <PageHeader
        title={translateToolText(language, HOLIDAY_PAGE.title)}
        summary={translateToolText(language, HOLIDAY_PAGE.summary)}
        crumbs={[]}
        homeLabel={t.mobileHome}
        navLabel={t.alertsBreadcrumb}
        onNavigate={onNavigate}
      />
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10 text-base text-primary-ink leading-relaxed">
        <p className="max-w-[70ch]">
          {tr('If a service is not listed for a day, expect its usual schedule. Weather or an emergency can change these plans, so call 311 or 240-777-0311 before you go.')}
        </p>

        {years.map((year) => (
          <Section key={year} title={year}>
            <ul className="divide-y divide-[var(--border-hairline)] border-y border-hairline">
              {upcoming
                .filter(([date]) => date.startsWith(year))
                .map(([date, holiday]) => (
                  <li key={date} className="py-5 md:grid md:grid-cols-5 md:gap-8">
                    <h3 className="md:col-span-2">
                      <span className="block text-lg font-semibold first-letter:uppercase">
                        {alertTerm(t, holiday.name)}
                      </span>
                      <time dateTime={date} className="block text-secondary-ink first-letter:uppercase">
                        {format(date, { weekday: 'long', month: 'long', day: 'numeric' })}
                      </time>
                    </h3>
                    <dl className="mt-3 md:mt-0 md:col-span-3 space-y-2">
                      {changes(date, holiday, { t, tr, language }).map(([service, plan]) => (
                        <div key={service} className="sm:grid sm:grid-cols-2 sm:gap-4">
                          <dt className="text-secondary-ink">{service}</dt>
                          <dd className="font-semibold">{plan}</dd>
                        </div>
                      ))}
                    </dl>
                  </li>
                ))}
            </ul>
          </Section>
        ))}

        <Section title={t.alertsTrash}>
          <div className="max-w-[70ch] space-y-3">
            <p>{tr('When a holiday moves pickup, every pickup on or after that day is one day later that week. Put your items at the curb by 7 AM.')}</p>
            <p>{tr('Pickup does not change for a holiday that falls on a weekend, even if offices close on Friday or Monday.')}</p>
            <p>{t.alertsTrashDetail}</p>
            <p>{tr('The Shady Grove Transfer Station also closes for county holidays. If the holiday falls on a weekend, call 311 to ask which day it closes.')}</p>
            <InternalLink to="#schedule" onNavigate={onNavigate} className={TEXT_LINK}>
              {t.alertsTrashCheck}
            </InternalLink>
          </div>
        </Section>

        <Section title={t.alertsRideOn}>
          <div className="max-w-[70ch] space-y-3">
            <p>{tr('On a holiday schedule, many routes run fewer trips. Times differ by route.')}</p>
            <p>{t.alertsRideOnDetail}</p>
            <ul>
              <li>
                <ExternalTextLink href={oldSiteUrl('holidayBusTimes')} newTab={t.alertsNewTab}>
                  {tr('See holiday bus times by route')}
                </ExternalTextLink>
              </li>
              <li>
                <ExternalTextLink
                  href="https://www.wmata.com/help/help-topics/trip-tools/holidays-and-service-changes.html"
                  newTab={t.alertsNewTab}
                >
                  {tr('See Metrobus and Metrorail holiday service')}
                </ExternalTextLink>
              </li>
            </ul>
          </div>
        </Section>

        <Section title={t.alertsLibraries}>
          <div className="max-w-[70ch] space-y-3">
            <p>{tr('When libraries close early, only branches that usually close at 8 PM are affected. They close at 6 PM.')}</p>
            <p>{tr('In bad weather, libraries keep their usual hours unless the county closes its offices.')}</p>
          </div>
        </Section>

        {storeDays('closed').length > 0 && (
          <Section title={tr('Commuter stores')}>
            <div className="max-w-[70ch] space-y-3">
              {storeDays('short').length > 0 && (
                <p>
                  {tr('The Silver Spring TRiPs store is open 10 AM to 4 PM on these days:')} {storeDays('short').join('; ')}
                </p>
              )}
              <p>
                {tr('It is closed on these days:')} {storeDays('closed').join('; ')}
              </p>
              <p>{tr('The Mobile Commuter Store is closed on all of these days.')}</p>
            </div>
          </Section>
        )}

        <div className="text-sm text-secondary-ink max-w-[70ch] space-y-2">
          <p>
            {tr('These dates come from the county’s library, transportation and trash pickup schedules, checked {date}. It has not published dates after {last}.', {
              date: longDate(HOLIDAYS_CHECKED_ON),
              last: longDate(HOLIDAYS_KNOWN_THROUGH),
            })}
          </p>
          <p>{tr('The county has not published a full list of 2027 office closings yet. Call 311 to confirm.')}</p>
        </div>
      </div>
    </article>
  );
}

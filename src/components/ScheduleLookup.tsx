import { useRef, useState, type FormEvent } from 'react';
import { ExternalLink, MapPin, Phone, Truck, Users } from 'lucide-react';
import {
  BULK_PICKUP_REQUEST_URL,
  COLLECTION_DAY_LOOKUP_URL,
  MISSED_PICKUP_PHONE,
} from '../data/officialLinks';
import type { TranslationPack } from '../data/translations';
import type { CollectionLookupResult, LanguageCode, Weekday } from '../types/county';
import { nextPickup } from '../utils/collectionSlide';

interface ScheduleLookupProps {
  t: TranslationPack;
  language: LanguageCode;
}

type LookupState = { status: 'idle' } | { status: 'empty' } | { status: 'loading' } | { status: 'error' } | CollectionLookupResult;

const INPUT_ID = 'collection-address';

export function ScheduleLookup({ t, language }: ScheduleLookupProps) {
  const [address, setAddress] = useState('');
  const [lookup, setLookup] = useState<LookupState>({ status: 'idle' });
  const latestRequest = useRef(0);

  const notes = [
    { icon: Users, text: t.scheduleCityNote },
    { icon: Truck, text: t.scheduleSetOutNote },
    { icon: MapPin, text: t.scheduleDropOffNote },
  ];

  const runLookup = async (value: string) => {
    const request = (latestRequest.current += 1);
    if (!value.trim()) {
      setLookup({ status: 'empty' });
      document.getElementById(INPUT_ID)?.focus();
      return;
    }
    setLookup({ status: 'loading' });
    let next: LookupState = { status: 'error' };
    try {
      const res = await fetch('/api/collection-day', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ address: value }),
      });
      if (res.ok) next = (await res.json()) as CollectionLookupResult;
    } catch {
      // Falls through to the error message, which links to the county site.
    }
    if (request === latestRequest.current) setLookup(next);
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    void runLookup(address);
  };

  const renderDay = (label: string, day: Weekday | null, emptyText: string) => {
    const next = day && nextPickup(day);
    return (
      <div className="py-4 border-t border-hairline">
        <dt className="text-sm font-semibold text-secondary-ink">{label}</dt>
        {day ? (
          <dd className="mt-1">
            <span className="block text-xl font-semibold text-primary-ink">{t.scheduleDays[day]}</span>
            {next && (
              <span className="block mt-1 text-base text-secondary-ink">
                {t.scheduleNext.replace(
                  '{date}',
                  new Intl.DateTimeFormat(language, {
                    weekday: 'long',
                    month: 'long',
                    day: 'numeric',
                    timeZone: 'UTC',
                  }).format(new Date(`${next.date}T00:00:00Z`)),
                )}
              </span>
            )}
            {next?.movedByHoliday && (
              <span className="block mt-1 text-base font-semibold text-primary-ink">{t.scheduleMoved}</span>
            )}
          </dd>
        ) : (
          <dd className="mt-1 text-base text-secondary-ink">{emptyText}</dd>
        )}
      </div>
    );
  };

  const officialLink = (
    <a
      href={COLLECTION_DAY_LOOKUP_URL}
      target="_blank"
      rel="noopener noreferrer"
      className="min-h-[44px] text-sm font-semibold text-primary-ink underline underline-offset-4 inline-flex items-center gap-2"
    >
      <span>{t.scheduleOfficialBtn}</span>
      <ExternalLink className="w-4 h-4" aria-hidden="true" />
      <span className="sr-only">{t.alertsNewTab}</span>
    </a>
  );

  return (
    <section id="schedule" className="py-14 lg:py-20 surface-card border-b border-hairline scroll-mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          <div className="lg:col-span-6">
            <h2 className="font-display text-2xl sm:text-3xl font-semibold text-primary-ink tracking-tight">
              {t.scheduleHeading}
            </h2>
            <p className="mt-2.5 text-base text-secondary-ink leading-relaxed">
              {t.scheduleSubheading}
            </p>

            <form onSubmit={handleSubmit} className="mt-6">
              <label htmlFor={INPUT_ID} className="block text-sm font-semibold text-primary-ink">
                {t.scheduleAddressLabel}
              </label>
              <p id={`${INPUT_ID}-hint`} className="mt-1 text-sm text-secondary-ink">
                {t.scheduleAddressHint}
              </p>
              <div className="mt-2 flex flex-col sm:flex-row gap-3">
                <input
                  id={INPUT_ID}
                  type="text"
                  value={address}
                  maxLength={150}
                  autoComplete="street-address"
                  aria-invalid={lookup.status === 'empty' || undefined}
                  aria-describedby={`${INPUT_ID}-hint ${INPUT_ID}-privacy`}
                  onChange={(e) => setAddress(e.target.value)}
                  className="flex-1 min-w-0 min-h-[48px] px-4 rounded-lg border border-[var(--border-strong)] surface-card text-base text-primary-ink"
                />
                <button
                  type="submit"
                  disabled={lookup.status === 'loading'}
                  className="btn-civic-primary min-h-[48px] px-6 py-2.5 rounded-lg text-sm font-semibold cursor-pointer disabled:opacity-70"
                >
                  {t.scheduleSubmit}
                </button>
              </div>
              <p id={`${INPUT_ID}-privacy`} className="mt-2 text-sm text-secondary-ink">
                {t.schedulePrivacy}
              </p>
            </form>

            <div aria-live="polite" className="mt-6">
              {lookup.status === 'loading' && <p className="text-base text-secondary-ink">{t.scheduleLoading}</p>}

              {lookup.status === 'county' && (
                <div>
                  <h3 className="text-base font-semibold text-primary-ink">{lookup.address}</h3>
                  <dl className="mt-3">
                    {renderDay(t.scheduleRecycling, lookup.recyclingDay, t.scheduleNoRecycling)}
                    {renderDay(t.scheduleTrash, lookup.trashDay, t.schedulePrivate)}
                  </dl>
                  <p className="pt-4 border-t border-hairline text-base text-secondary-ink leading-relaxed">
                    {t.scheduleEligible}
                  </p>
                </div>
              )}

              {lookup.status === 'town' && (
                <div>
                  <h3 className="text-base font-semibold text-primary-ink">{lookup.address}</h3>
                  <p className="mt-2 text-base text-secondary-ink leading-relaxed">
                    {t.scheduleTown.replace('{town}', lookup.town)}
                  </p>
                  <a
                    href={lookup.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-civic-secondary mt-3 min-h-[44px] px-5 py-2.5 rounded-lg text-sm font-semibold inline-flex items-center gap-2"
                  >
                    <span>{t.scheduleTownLink.replace('{town}', lookup.town)}</span>
                    <ExternalLink className="w-4 h-4" aria-hidden="true" />
                    <span className="sr-only">{t.alertsNewTab}</span>
                  </a>
                </div>
              )}

              {lookup.status === 'choose' && (
                <div>
                  <h3 className="text-base font-semibold text-primary-ink">{t.scheduleChoose}</h3>
                  <ul className="mt-3 space-y-2">
                    {lookup.options.map((option) => (
                      <li key={option}>
                        <button
                          type="button"
                          onClick={() => {
                            setAddress(option);
                            void runLookup(option);
                          }}
                          className="btn-civic-secondary w-full min-h-[44px] px-4 py-2.5 rounded-lg text-sm font-semibold text-left cursor-pointer"
                        >
                          {option}
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {lookup.status === 'no_service' && (
                <div>
                  <h3 className="text-base font-semibold text-primary-ink">{lookup.address}</h3>
                  <p className="mt-2 text-base text-secondary-ink leading-relaxed">{t.scheduleNoService}</p>
                </div>
              )}
              {lookup.status === 'empty' && (
                <p className="text-base font-semibold text-primary-ink leading-relaxed">{t.scheduleEmpty}</p>
              )}
              {lookup.status === 'not_found' && (
                <p className="text-base text-primary-ink leading-relaxed">{t.scheduleNotFound}</p>
              )}
              {lookup.status === 'error' && (
                <p className="text-base text-primary-ink leading-relaxed">{t.scheduleError}</p>
              )}
            </div>

            <div className="mt-2">{officialLink}</div>
          </div>

          <div className="lg:col-span-6">
            <div className="surface-canvas border border-hairline rounded-xl p-6 sm:p-8">
              <h3 className="text-lg font-semibold text-primary-ink">{t.scheduleGoodToKnow}</h3>
              <ul className="mt-4 space-y-4">
                {notes.map(({ icon: Icon, text }) => (
                  <li key={text} className="flex items-start gap-3 text-base text-secondary-ink leading-relaxed">
                    <Icon className="w-5 h-5 text-muted-ink shrink-0 mt-0.5" aria-hidden="true" />
                    <span>{text}</span>
                  </li>
                ))}
              </ul>
              <div className="mt-6 pt-5 border-t border-hairline">
                <h4 className="text-base font-semibold text-primary-ink">{t.scheduleReportMissed}</h4>
                <div className="mt-2 flex flex-wrap gap-3">
                  {['311', MISSED_PICKUP_PHONE].map((phone) => (
                    <a
                      key={phone}
                      href={`tel:${phone.replace(/-/g, '')}`}
                      className="btn-civic-secondary min-h-[44px] px-5 py-2.5 rounded-lg text-sm font-semibold inline-flex items-center gap-2 tabular-nums"
                    >
                      <Phone className="w-4 h-4" aria-hidden="true" />
                      <span>{phone}</span>
                    </a>
                  ))}
                </div>
                <p className="mt-2 text-sm text-secondary-ink leading-relaxed">{t.scheduleMissedNote}</p>
              </div>
              <a
                href={BULK_PICKUP_REQUEST_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-civic-secondary mt-5 min-h-[44px] px-5 py-2.5 rounded-lg text-sm font-semibold inline-flex items-center gap-2"
              >
                <span>{t.scheduleBulk}</span>
                <ExternalLink className="w-4 h-4" aria-hidden="true" />
                <span className="sr-only">{t.alertsNewTab}</span>
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

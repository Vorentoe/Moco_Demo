import { useState } from 'react';
import { Bell, BellOff, Calendar, MapPin, Truck } from 'lucide-react';
import { COLLECTION_SCHEDULES } from '../data/countyData';
import type { CollectionSchedule } from '../types/county';
import type { TranslationPack } from '../data/translations';

interface ScheduleLookupProps {
  t: TranslationPack;
  savedReminderZip: string | null;
  onToggleReminder: (zip: string) => void;
  onOpenMC311: (topic?: string) => void;
}

export function ScheduleLookup({
  t,
  savedReminderZip,
  onToggleReminder,
  onOpenMC311,
}: ScheduleLookupProps) {
  const [input, setInput] = useState('20850');
  const [selected, setSelected] = useState<CollectionSchedule>(COLLECTION_SCHEDULES[0]);
  const [error, setError] = useState('');

  const handleLookup = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = input.trim().toLowerCase();
    const found = COLLECTION_SCHEDULES.find(
      (item) =>
        item.zip === cleaned ||
        item.community.toLowerCase().includes(cleaned),
    );
    if (!found) {
      setError(
        'Enter one of the sample Montgomery County ZIP codes (20850, 20910, 20814, 20877, 20902, 20874, 20912, 20832) or pick a community below.',
      );
      return;
    }
    setError('');
    setSelected(found);
  };

  const hasReminder = savedReminderZip === selected.zip;

  return (
    <section id="schedule" className="py-14 lg:py-20 surface-card border-b border-hairline scroll-mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          {/* Left column: Lookup controls */}
          <div className="lg:col-span-5">
            <h2 className="font-display text-2xl sm:text-3xl font-semibold text-primary-ink tracking-tight">
              {t.scheduleHeading}
            </h2>
            <p className="mt-2.5 text-base text-secondary-ink leading-relaxed">
              {t.scheduleSubheading}
            </p>

            <form onSubmit={handleLookup} className="mt-6">
              <label
                htmlFor="zip-schedule-input"
                className="block text-sm font-semibold text-primary-ink mb-2"
              >
                {t.scheduleInputLabel}
              </label>
              <div className="flex flex-col sm:flex-row gap-2.5">
                <input
                  id="zip-schedule-input"
                  type="text"
                  inputMode="search"
                  value={input}
                  onChange={(e) => {
                    setInput(e.target.value);
                    if (error) setError('');
                  }}
                  placeholder={t.schedulePlaceholder}
                  className="flex-1 min-h-[48px] px-4 py-2.5 rounded-lg surface-canvas border border-hairline text-primary-ink text-base tabular-nums"
                />
                <button
                  type="submit"
                  className="btn-civic-primary min-h-[48px] px-6 py-2.5 rounded-lg text-sm font-semibold whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {t.scheduleLookupBtn}
                </button>
              </div>
              {error && (
                <p role="alert" className="mt-2.5 text-sm font-medium text-[var(--accent-alert)]">
                  {error}
                </p>
              )}
            </form>

            <div className="mt-5">
              <p className="text-xs font-medium text-muted-ink mb-2.5">Select a community:</p>
              <div className="flex flex-wrap gap-2">
                {COLLECTION_SCHEDULES.map((item) => {
                  const active = selected.zip === item.zip;
                  return (
                    <button
                      key={item.zip}
                      type="button"
                      onClick={() => {
                        setSelected(item);
                        setInput(item.zip);
                        setError('');
                      }}
                      className={`min-h-[38px] px-3 py-1.5 rounded-md text-xs font-medium border transition-colors cursor-pointer whitespace-nowrap tabular-nums ${
                        active
                          ? 'btn-civic-primary border-transparent'
                          : 'surface-canvas border-hairline text-secondary-ink hover:text-primary-ink'
                      }`}
                    >
                      {item.zip} · {item.community.split(' / ')[0].split(' (')[0]}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Right column: Selected Schedule Card */}
          <div className="lg:col-span-7">
            <div className="surface-canvas border border-hairline rounded-xl p-6 sm:p-8">
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-5 border-b border-hairline">
                <div>
                  <p className="text-xs font-mono-tabular font-medium text-muted-ink">
                    ZIP {selected.zip}
                  </p>
                  <h3 className="mt-1 text-xl sm:text-2xl font-semibold text-primary-ink">
                    {selected.community}
                  </h3>
                </div>
                <button
                  type="button"
                  aria-pressed={hasReminder}
                  onClick={() => onToggleReminder(selected.zip)}
                  className={`inline-flex items-center justify-center gap-2 min-h-[42px] px-4 py-2 rounded-lg text-sm font-semibold border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    hasReminder
                      ? 'btn-civic-primary border-transparent'
                      : 'surface-card border-hairline text-primary-ink hover:opacity-85'
                  }`}
                >
                  {hasReminder ? (
                    <>
                      <BellOff className="w-4 h-4" aria-hidden="true" />
                      <span>Reminder saved</span>
                    </>
                  ) : (
                    <>
                      <Bell className="w-4 h-4" aria-hidden="true" />
                      <span>Save my ZIP</span>
                    </>
                  )}
                </button>
              </div>

              <dl className="divide-y divide-[var(--border-hairline)]">
                <div className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                  <dt className="flex items-center gap-2 text-sm font-medium text-secondary-ink">
                    <Calendar className="w-4 h-4 text-muted-ink shrink-0" aria-hidden="true" />
                    <span>Recycling (blue cart)</span>
                  </dt>
                  <dd className="text-base font-semibold text-primary-ink">{selected.recyclingDay}</dd>
                </div>
                <div className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                  <dt className="flex items-center gap-2 text-sm font-medium text-secondary-ink">
                    <Truck className="w-4 h-4 text-muted-ink shrink-0" aria-hidden="true" />
                    <span>Trash collection</span>
                  </dt>
                  <dd className="text-base font-semibold text-primary-ink">{selected.trashDay}</dd>
                </div>
                <div className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                  <dt className="flex items-center gap-2 text-sm font-medium text-secondary-ink">
                    <Calendar className="w-4 h-4 text-muted-ink shrink-0" aria-hidden="true" />
                    <span>Yard trim</span>
                  </dt>
                  <dd className="text-sm font-semibold text-primary-ink">{selected.yardTrimDay}</dd>
                </div>
                <div className="py-4 flex flex-col sm:flex-row sm:items-start justify-between gap-1">
                  <dt className="text-sm font-medium text-secondary-ink sm:w-44 shrink-0">
                    Bulk & scrap metal
                  </dt>
                  <dd className="text-sm text-primary-ink sm:text-right">{selected.bulkPickupInfo}</dd>
                </div>
                <div className="py-4 flex flex-col sm:flex-row sm:items-start justify-between gap-1">
                  <dt className="flex items-center gap-2 text-sm font-medium text-secondary-ink shrink-0">
                    <MapPin className="w-4 h-4 text-muted-ink shrink-0" aria-hidden="true" />
                    <span>Drop-off center</span>
                  </dt>
                  <dd className="text-sm text-primary-ink sm:text-right">{selected.dropOffCenter}</dd>
                </div>
              </dl>

              <p className="mt-4 text-sm text-secondary-ink leading-relaxed">{selected.notes}</p>

              <div className="mt-6 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => onOpenMC311('Missed Trash or Recycling Pickup')}
                  className="btn-civic-primary min-h-[44px] px-5 py-2.5 rounded-lg text-sm font-semibold cursor-pointer"
                >
                  Report missed pickup
                </button>
                <button
                  type="button"
                  onClick={() => onOpenMC311('Bulk Trash or Scrap Metal Pickup')}
                  className="btn-civic-secondary min-h-[44px] px-5 py-2.5 rounded-lg text-sm font-semibold cursor-pointer"
                >
                  Schedule bulk pickup
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

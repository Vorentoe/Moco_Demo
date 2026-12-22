import { ExternalLink, MapPin, Truck, Users } from 'lucide-react';
import { COLLECTION_DAY_LOOKUP_URL } from '../data/officialLinks';
import type { TranslationPack } from '../data/translations';

interface ScheduleLookupProps {
  t: TranslationPack;
  onOpenMC311: (topic?: string) => void;
}

export function ScheduleLookup({ t, onOpenMC311 }: ScheduleLookupProps) {
  const notes = [
    { icon: Users, text: t.scheduleCityNote },
    { icon: Truck, text: t.scheduleSetOutNote },
    { icon: MapPin, text: t.scheduleDropOffNote },
  ];

  return (
    <section id="schedule" className="py-14 lg:py-20 surface-card border-b border-hairline scroll-mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          <div className="lg:col-span-5">
            <h2 className="font-display text-2xl sm:text-3xl font-semibold text-primary-ink tracking-tight">
              {t.scheduleHeading}
            </h2>
            <p className="mt-2.5 text-base text-secondary-ink leading-relaxed">
              {t.scheduleSubheading}
            </p>
            <a
              href={COLLECTION_DAY_LOOKUP_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-civic-primary mt-6 min-h-[48px] px-6 py-2.5 rounded-lg text-sm font-semibold inline-flex items-center justify-center gap-2"
            >
              <span>{t.scheduleOfficialBtn}</span>
              <ExternalLink className="w-4 h-4" aria-hidden="true" />
              <span className="sr-only">(opens in a new tab)</span>
            </a>
          </div>

          <div className="lg:col-span-7">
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
              <div className="mt-6 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => onOpenMC311('Missed Trash or Recycling Pickup')}
                  className="btn-civic-secondary min-h-[44px] px-5 py-2.5 rounded-lg text-sm font-semibold cursor-pointer"
                >
                  {t.scheduleReportMissed}
                </button>
                <button
                  type="button"
                  onClick={() => onOpenMC311('Bulk Trash or Scrap Metal Pickup')}
                  className="btn-civic-secondary min-h-[44px] px-5 py-2.5 rounded-lg text-sm font-semibold cursor-pointer"
                >
                  {t.scheduleBulk}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

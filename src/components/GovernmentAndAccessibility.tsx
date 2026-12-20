import { COUNTY_IMAGES, LEADERSHIP_OFFICES } from '../data/countyData';
import type { TranslationPack } from '../data/translations';
import { AccessibleImage } from './AccessibleImage';

interface GovernmentAndAccessibilityProps {
  t: TranslationPack;
  onOpenMC311: (topic?: string) => void;
  onOpenGovernment?: () => void;
}

export function GovernmentAndAccessibility({
  t,
  onOpenMC311,
  onOpenGovernment,
}: GovernmentAndAccessibilityProps) {
  return (
    <section
      id="government"
      className="py-14 lg:py-20 surface-canvas border-b border-hairline scroll-mt-20"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
        {/* Government Overview */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
          <div className="lg:col-span-6 flex flex-col justify-between">
            <div>
              <h2 className="font-display text-2xl sm:text-3xl font-semibold text-primary-ink tracking-tight">
                {t.govHeading}
              </h2>
              <p className="mt-2.5 text-base text-secondary-ink leading-relaxed">
                {t.govSubheading}
              </p>
            </div>

            <div className="mt-6 divide-y divide-[var(--border-hairline)] border-y border-hairline">
              {LEADERSHIP_OFFICES.map((office) => (
                <div key={office.id} className="py-4">
                  <h3 className="text-base font-semibold text-primary-ink">{office.role}</h3>
                  <p className="mt-1 text-sm text-secondary-ink leading-relaxed">{office.summary}</p>
                  <p className="mt-1.5 text-xs text-muted-ink tabular-nums">
                    {office.address} · {office.phone}
                  </p>
                </div>
              ))}
            </div>
            {onOpenGovernment && (
              <div className="mt-5">
                <button
                  type="button"
                  onClick={onOpenGovernment}
                  className="btn-civic-secondary min-h-[44px] px-5 py-2.5 rounded-lg text-sm font-semibold cursor-pointer"
                >
                  Open Government, Council &amp; Open Data
                </button>
              </div>
            )}
          </div>

          <div className="lg:col-span-6 flex flex-col">
            <div className="flex-1 min-h-[260px] rounded-xl overflow-hidden border border-hairline">
              <AccessibleImage
                src={COUNTY_IMAGES.councilTownhall}
                alt="Accessible timber-lined Montgomery County public meeting hall with wheelchair seating and residents attending a civic forum."
                className="w-full h-full object-cover"
                fallbackLabel="Montgomery County Public Forum"
              />
            </div>
            <p className="mt-2.5 text-xs text-muted-ink">
              Public hearings include accessible seating, hearing loops, live captioning, and language interpretation upon request.
            </p>
          </div>
        </div>

        {/* Dedicated Accessibility & Language Access Center */}
        <div className="surface-card border border-hairline rounded-xl p-6 sm:p-8 lg:p-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-7">
              <h2 className="font-display text-2xl sm:text-3xl font-semibold text-primary-ink tracking-tight">
                {t.accessibilityHeading}
              </h2>
              <p className="mt-2.5 text-base text-secondary-ink leading-relaxed max-w-2xl">
                {t.accessibilitySubheading}
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => onOpenMC311('ADA / ASL / Translation Accommodation')}
                  className="btn-civic-primary min-h-[46px] px-5 py-2.5 rounded-lg text-sm font-semibold cursor-pointer"
                >
                  {t.requestAccommodation}
                </button>
                <a
                  href="mailto:adacompliance@montgomerycountymd.gov"
                  className="btn-civic-secondary min-h-[46px] px-5 py-2.5 rounded-lg text-sm font-semibold inline-flex items-center"
                >
                  Email ADA Compliance
                </a>
              </div>
            </div>

            <dl className="lg:col-span-5 space-y-4 text-sm border-t lg:border-t-0 lg:border-l border-hairline pt-6 lg:pt-0 lg:pl-8">
              <div>
                <dt className="text-xs font-medium text-muted-ink">Language Interpretation (MC311)</dt>
                <dd className="mt-0.5 text-base font-semibold text-primary-ink tabular-nums">
                  150+ languages · Dial 311 or 240-777-0311
                </dd>
              </div>
              <div>
                <dt className="text-xs font-medium text-muted-ink">TTY / Speech &amp; Hearing Relay</dt>
                <dd className="mt-0.5 text-base font-semibold text-primary-ink tabular-nums">
                  301-251-4850
                </dd>
              </div>
              <div>
                <dt className="text-xs font-medium text-muted-ink">ADA Title II Compliance Office</dt>
                <dd className="mt-0.5 text-base font-semibold text-primary-ink tabular-nums">
                  240-777-6197 · adacompliance@montgomerycountymd.gov
                </dd>
              </div>
              <div>
                <dt className="text-xs font-medium text-muted-ink">Available Auxiliary Aids</dt>
                <dd className="mt-0.5 text-secondary-ink">
                  ASL interpreters, CART live captioning, Braille, audio, and large-print documents.
                </dd>
              </div>
            </dl>
          </div>
        </div>
      </div>
    </section>
  );
}

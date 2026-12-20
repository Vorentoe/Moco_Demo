import { useEffect, useRef } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Bus,
  Car,
  Construction,
  MapPin,
  ShieldCheck,
} from 'lucide-react';
import type { CountyService } from '../types/county';

interface TransitHubPageProps {
  services: CountyService[];
  onGoHome: () => void;
  onSelectService: (service: CountyService) => void;
  onOpenDepartment: (id: string) => void;
  onOpenMC311: (topic?: string) => void;
}

const TRANSIT_CARDS = [
  {
    title: 'Ride On Bus & Youth/Senior Free Fares',
    meta: '80+ routes · Accessible low-floor fleet',
    desc: 'Every Ride On bus is wheelchair accessible with kneeling ramps and audio-visual stop announcements. Youth 18 and under ride free with a Youth Cruiser SmarTrip card; seniors 65+ and residents with disabilities ride free with a Senior SmarTrip or MetroAccess ID.',
    actionLabel: 'Request Youth/Senior pass info',
    mc311Topic: 'Ride On Bus & Transit Assistance',
  },
  {
    title: 'Flash Bus Rapid Transit (US 29)',
    meta: 'Silver Spring ↔ Burtonsville / Briggs Chaney',
    desc: 'Frequent, level-boarding rapid bus service with real-time arrival signs, onboard Wi-Fi, USB charging, and dedicated bike racks along the Colesville Road / US 29 corridor.',
    actionLabel: 'Ask about Flash BRT stations',
    mc311Topic: 'Ride On Bus & Transit Assistance',
  },
  {
    title: 'Public Parking Garages & Permits',
    meta: 'Bethesda · Silver Spring · Wheaton',
    desc: 'County-operated garages and lots offer hourly pay-by-plate, monthly commuter permits, EV charging spaces, and free parking on Sundays and County holidays.',
    actionLabel: 'Parking permit & citation help',
    mc311Topic: 'Public Parking & Permits',
  },
  {
    title: 'Ride On Flex & Call-n-Ride',
    meta: 'On-demand & subsidized taxi/rideshare',
    desc: 'On-demand microtransit zones in Rockville and Glenmont/Wheaton plus Call-n-Ride subsidized transportation for income-eligible seniors and adults with disabilities.',
    actionLabel: 'Apply for Call-n-Ride',
    mc311Topic: 'Ride On Bus & Transit Assistance',
  },
];

const ROAD_REPORT_ACTIONS = [
  {
    title: 'Report a Pothole or Road Damage',
    detail: 'County-maintained streets inspected and patched by DOT Highway Services.',
    topic: 'Pothole or Road Repair',
  },
  {
    title: 'Broken Streetlight or Traffic Signal',
    detail: 'Report dark streetlights, flashing signals, or damaged pedestrian crosswalk signs.',
    topic: 'Streetlight or Traffic Signal Outage',
  },
  {
    title: 'Sidewalk Repair & ADA Curb Ramp',
    detail: 'Request trip-hazard grinding, concrete panel replacement, or accessible curb cuts.',
    topic: 'Sidewalk Repair or ADA Curb Ramp',
  },
  {
    title: 'Snow Plowing & Residential Street Clearing',
    detail: 'Check neighborhood snow plow progress or report a missed residential court after storms.',
    topic: 'Snow Plowing & Winter Road Clearing',
  },
];

export function TransitHubPage({
  services,
  onGoHome,
  onSelectService,
  onOpenDepartment,
  onOpenMC311,
}: TransitHubPageProps) {
  const headingRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
    headingRef.current?.focus();
  }, []);

  const transitServices = services.filter((s) => s.category === 'transit');

  return (
    <div className="surface-canvas">
      {/* Header Band */}
      <section className="surface-card border-b border-hairline">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-10 lg:pt-8 lg:pb-12">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <nav
              aria-label="Breadcrumb"
              className="flex items-center gap-2 text-xs sm:text-sm text-muted-ink"
            >
              <button
                type="button"
                onClick={onGoHome}
                className="hover:text-primary-ink underline-offset-4 hover:underline cursor-pointer min-h-[36px] inline-flex items-center"
              >
                Home
              </button>
              <span aria-hidden="true">/</span>
              <span className="text-primary-ink font-medium">Transit, Ride On &amp; Roads</span>
            </nav>
            <button
              type="button"
              onClick={onGoHome}
              className="inline-flex items-center gap-2 text-sm font-semibold accent-text hover:underline underline-offset-4 min-h-[36px] cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              <span>Back to home</span>
            </button>
          </div>

          <div className="mt-5 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="max-w-3xl space-y-3">
              <p className="text-xs font-semibold uppercase tracking-wide accent-text inline-flex items-center gap-1.5">
                <Bus className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Department of Transportation (MCDOT)</span>
              </p>
              <h1
                ref={headingRef}
                tabIndex={-1}
                className="font-display text-3xl sm:text-4xl lg:text-[2.75rem] font-semibold text-primary-ink leading-[1.12] tracking-tight focus:outline-none"
              >
                Transit, Ride On &amp; Roads
              </h1>
              <p className="text-base sm:text-lg text-secondary-ink leading-relaxed">
                Plan accessible bus trips on Ride On and Flash BRT, find public parking garages,
                and report potholes, streetlights, or winter road issues directly to MCDOT.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => onOpenDepartment('dot')}
                className="btn-civic-secondary min-h-[44px] px-4 py-2 rounded-lg text-sm font-semibold cursor-pointer"
              >
                Full MCDOT directory
              </button>
              <button
                type="button"
                onClick={() => onOpenMC311('Pothole or Road Repair')}
                className="btn-civic-primary min-h-[44px] px-4 py-2 rounded-lg text-sm font-semibold cursor-pointer"
              >
                Report a road issue
              </button>
            </div>
          </div>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16 space-y-14">
        {/* Core Transit & Parking Programs */}
        <section className="space-y-5">
          <h2 className="font-display text-2xl sm:text-3xl font-semibold text-primary-ink">
            Ride On, Flash BRT &amp; Public Parking
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {TRANSIT_CARDS.map((card) => (
              <article
                key={card.title}
                className="surface-card border border-hairline rounded-xl p-6 flex flex-col justify-between gap-4"
              >
                <div className="space-y-2">
                  <p className="text-xs font-medium text-muted-ink">{card.meta}</p>
                  <h3 className="text-lg font-semibold text-primary-ink">{card.title}</h3>
                  <p className="text-sm text-secondary-ink leading-relaxed">{card.desc}</p>
                </div>
                <div className="pt-3 border-t border-hairline">
                  <button
                    type="button"
                    onClick={() => onOpenMC311(card.mc311Topic)}
                    className="inline-flex items-center gap-1.5 text-sm font-semibold accent-text underline underline-offset-4 cursor-pointer min-h-[36px]"
                  >
                    <span>{card.actionLabel}</span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* Road Maintenance & Safety Reports */}
        <section className="space-y-5">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 className="font-display text-2xl sm:text-3xl font-semibold text-primary-ink flex items-center gap-2.5">
                <Construction className="w-6 h-6 accent-text" aria-hidden="true" />
                <span>Report Street, Sidewalk &amp; Signal Issues</span>
              </h2>
              <p className="mt-1.5 text-sm text-secondary-ink">
                Every request routes directly to MCDOT Highway Services with a trackable MC311 ticket.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {ROAD_REPORT_ACTIONS.map((item) => (
              <button
                key={item.title}
                type="button"
                onClick={() => onOpenMC311(item.topic)}
                className="text-left surface-card hover:border-[var(--border-strong)] border border-hairline rounded-xl p-5 flex flex-col justify-between gap-4 transition-colors cursor-pointer"
              >
                <div className="space-y-1.5">
                  <h3 className="text-base font-semibold text-primary-ink leading-snug">
                    {item.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-secondary-ink leading-relaxed">
                    {item.detail}
                  </p>
                </div>
                <span className="inline-flex items-center gap-1 text-xs font-semibold accent-text">
                  <span>Start MC311 report</span>
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </span>
              </button>
            ))}
          </div>
        </section>

        {/* CMS-Managed Transit Services */}
        {transitServices.length > 0 && (
          <section className="space-y-5">
            <h2 className="font-display text-2xl sm:text-3xl font-semibold text-primary-ink">
              Step-by-Step Transit &amp; Road Services
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {transitServices.map((svc) => (
                <article
                  key={svc.id}
                  className="surface-card border border-hairline rounded-xl p-5 flex flex-col justify-between gap-4"
                >
                  <div>
                    <p className="text-xs font-medium text-muted-ink">
                      {svc.estimatedTime} · {svc.fee}
                    </p>
                    <h3 className="mt-1 text-base font-semibold text-primary-ink">{svc.title}</h3>
                    <p className="mt-1.5 text-sm text-secondary-ink leading-relaxed">
                      {svc.shortDesc}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onSelectService(svc)}
                    className="text-sm font-semibold accent-text underline underline-offset-4 self-start cursor-pointer min-h-[36px]"
                  >
                    View steps &amp; requirements
                  </button>
                </article>
              ))}
            </div>
          </section>
        )}

        {/* Vision Zero & Commuter Strip */}
        <section className="surface-card border border-hairline rounded-xl p-6 sm:p-8 grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="space-y-1.5">
            <p className="text-xs font-semibold uppercase tracking-wide accent-text inline-flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4" aria-hidden="true" />
              <span>Vision Zero</span>
            </p>
            <h3 className="text-base font-semibold text-primary-ink">Safer Streets &amp; Crosswalks</h3>
            <p className="text-sm text-secondary-ink">
              Request neighborhood traffic calming, speed studies, or Safe Routes to School reviews.
            </p>
          </div>
          <div className="space-y-1.5">
            <p className="text-xs font-semibold uppercase tracking-wide accent-text inline-flex items-center gap-1.5">
              <Car className="w-4 h-4" aria-hidden="true" />
              <span>Commuter Services</span>
            </p>
            <h3 className="text-base font-semibold text-primary-ink">Bikeways &amp; Bikeshare</h3>
            <p className="text-sm text-secondary-ink">
              Capital Bikeshare stations, protected bike lanes, and employer transit benefit guidance.
            </p>
          </div>
          <div className="space-y-1.5">
            <p className="text-xs font-semibold uppercase tracking-wide accent-text inline-flex items-center gap-1.5">
              <MapPin className="w-4 h-4" aria-hidden="true" />
              <span>Ride On Transit Info</span>
            </p>
            <h3 className="text-base font-semibold text-primary-ink">Call 311 for Route Help</h3>
            <p className="text-sm text-secondary-ink tabular-nums">
              MC311 transit agents help plan trips in 150+ languages at{' '}
              <a href="tel:311" className="font-semibold accent-text underline underline-offset-4">
                311
              </a>{' '}
              or{' '}
              <a
                href="tel:2407770311"
                className="font-semibold accent-text underline underline-offset-4"
              >
                240-777-0311
              </a>
              .
            </p>
          </div>
        </section>
      </div>
    </div>
  );
}

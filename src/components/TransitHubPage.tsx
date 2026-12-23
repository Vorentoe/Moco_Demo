import { useEffect, useRef } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Bus,
  Camera,
  Car,
  Construction,
  MapPin,
  ParkingCircle,
  ShieldCheck,
  Zap,
} from 'lucide-react';
import type { CountyService } from '../types/county';
import type { CMSHubMedia, CMSPageHeroOverride } from '../types/cms';
import { COUNTY_MEDIA_MAP, resolveMediaImageSrc } from '../lib/countyMedia';
import { AccessibleImage } from './AccessibleImage';
import { ResidentCollectionLinks } from './ResidentPageView';
import { WixHeroEditButton } from './WixHeroEditButton';

interface TransitHubPageProps {
  onNavigate: (route: string) => void;
  services: CountyService[];
  hubMedia?: CMSHubMedia;
  heroOverride?: CMSPageHeroOverride;
  visualEditMode?: boolean;
  onEditHero?: () => void;
  onGoHome: () => void;
  onSelectService: (service: CountyService) => void;
  onOpenDepartment: (id: string) => void;
  onOpenMC311: (topic?: string) => void;
}

const FLASH_BRT_STATIONS = [
  { name: 'Silver Spring', detail: 'Transit Center · Red Line & MARC' },
  { name: 'Four Corners', detail: 'US 29 & University Blvd' },
  { name: 'White Oak', detail: 'FDA & Lockwood Dr' },
  { name: 'Tech Road', detail: 'Park & Ride Lot' },
  { name: 'Briggs Chaney', detail: 'East County Park & Ride' },
  { name: 'Burtonsville', detail: 'US 29 North Terminus' },
];

const PARKING_DISTRICTS = [
  {
    district: 'Bethesda',
    garages: '12+ County garages & lots (Woodmont, Waverly, Elm St)',
    freeHours: 'Free Sundays & County holidays · Pay-by-plate mobile or kiosk',
    evNote: 'Level 2 EV chargers & ADA van spaces on ground/lower decks',
  },
  {
    district: 'Silver Spring',
    garages: 'Town Square, Wayne Ave, Bonifant & Cameron St garages',
    freeHours: 'Free Saturdays, Sundays & County holidays in most County garages',
    evNote: 'Direct covered walkways to Civic Building, AFI & Metro',
  },
  {
    district: 'Wheaton',
    garages: 'Amherst Garage, Reedie Dr & Wheaton Marketplace lots',
    freeHours: 'Free Sundays & County holidays · Affordable monthly commuter permits',
    evNote: 'Adjacent to Wheaton Metro, DPS & Mid-County Regional Center',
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
    detail: 'Report a broken sidewalk or ask about a curb ramp.',
    topic: 'Sidewalk Repair or ADA Curb Ramp',
  },
  {
    title: 'Snow Plowing & Residential Street Clearing',
    detail: 'Ask about a county road that has not been plowed after a storm.',
    topic: 'Snow Plowing & Winter Road Clearing',
  },
];

export function TransitHubPage({
  onNavigate,
  services,
  hubMedia,
  heroOverride,
  visualEditMode = false,
  onEditHero,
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

  const heroSrc = resolveMediaImageSrc({
    imageKey: hubMedia?.imageKey,
    imageUrl: hubMedia?.imageUrl,
    fallbackKey: 'transitBus',
  });
  const heroAlt = hubMedia?.imageAlt || COUNTY_MEDIA_MAP.transitBus.defaultAlt;
  const heroCaption =
    hubMedia?.caption ||
    'Ride On serves 80+ wheelchair-accessible routes across Montgomery County.';

  const visualPrograms = [
    {
      title: 'Ride On Bus, Flex & Call-n-Ride',
      meta: '80+ routes · Accessible low-floor fleet',
      desc: 'Every Ride On bus is wheelchair accessible with kneeling ramps and audio-visual stop announcements. Ride On, Flex, and Flash are free for everyone, with no card needed. Metrobus still charges a fare, but youth, seniors 65+, and riders with disabilities can ride select Metrobus routes free with an eligible SmarTrip card.',
      image: COUNTY_MEDIA_MAP.transitBus.src,
      imageAlt: COUNTY_MEDIA_MAP.transitBus.defaultAlt,
      actionLabel: 'Ask about SmarTrip cards or Call-n-Ride',
      mc311Topic: 'Ride On Bus & Transit Assistance',
    },
    {
      title: 'Public Parking Garages & EV Charging',
      meta: 'Bethesda · Silver Spring · Wheaton',
      desc: 'County-operated garages offer hourly pay-by-plate kiosks, monthly commuter permits, ground-level EV charging stations, bike lockers, and free parking on Sundays and County holidays.',
      image: COUNTY_MEDIA_MAP.parkingDowntown.src,
      imageAlt: COUNTY_MEDIA_MAP.parkingDowntown.defaultAlt,
      actionLabel: 'Parking permit & citation help',
      mc311Topic: 'Public Parking & Permits',
    },
    {
      title: 'Vision Zero, Bikeways & Safe Crosswalks',
      meta: 'Protected bike lanes · Traffic calming',
      desc: 'MCDOT builds separated bikeways, high-visibility pedestrian crossings, Safe Routes to School improvements, and neighborhood speed studies to eliminate severe roadway injuries.',
      image: COUNTY_MEDIA_MAP.roadsBikeway.src,
      imageAlt: COUNTY_MEDIA_MAP.roadsBikeway.defaultAlt,
      actionLabel: 'Request traffic calming or crosswalk study',
      mc311Topic: 'Pothole or Road Repair',
    },
  ];

  return (
    <div className="surface-canvas">
      {/* Split Editorial Header Band */}
      <section
        className={`surface-card border-b border-hairline ${
          visualEditMode ? 'ring-2 ring-inset ring-sky-500/70' : ''
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-10 lg:pt-8 lg:pb-12">
          {visualEditMode && <WixHeroEditButton onClick={onEditHero} label="Edit Transit hero" />}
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

          <div className="mt-5 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
            <div className="lg:col-span-7 flex flex-col justify-center space-y-4">
              <p className="text-xs font-semibold uppercase tracking-wide accent-text inline-flex items-center gap-1.5">
                <Bus className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{heroOverride?.kicker?.trim() || 'Department of Transportation (MCDOT)'}</span>
              </p>
              <h1
                ref={headingRef}
                tabIndex={-1}
                className="font-display text-3xl sm:text-4xl lg:text-[2.75rem] font-semibold text-primary-ink leading-[1.12] tracking-tight focus:outline-none"
              >
                {heroOverride?.title?.trim() || 'Transit, Ride On & Roads'}
              </h1>
              <p className="text-base sm:text-lg text-secondary-ink leading-relaxed max-w-[60ch]">
                {heroOverride?.subtitle?.trim() ||
                  'Plan accessible bus trips on Ride On and Flash BRT, check public parking garages, and report potholes, streetlights, or winter road issues directly to MCDOT.'}
              </p>

              {/* Operational Fare & Fleet Ribbon */}
              <dl className="pt-2 border-t border-hairline grid grid-cols-2 sm:grid-cols-4 gap-4">
                <div>
                  <dt className="text-xs text-muted-ink">Ride On &amp; Flash fare</dt>
                  <dd className="text-lg font-semibold text-primary-ink">Free</dd>
                </div>
                <div>
                  <dt className="text-xs text-muted-ink">Who rides free</dt>
                  <dd className="text-lg font-semibold text-primary-ink">Everyone</dd>
                </div>
                <div>
                  <dt className="text-xs text-muted-ink">Accessible routes</dt>
                  <dd className="text-lg font-semibold text-primary-ink tabular-nums">80+</dd>
                </div>
                <div>
                  <dt className="text-xs text-muted-ink">Rapid corridor</dt>
                  <dd className="text-lg font-semibold text-primary-ink">US 29 Flash</dd>
                </div>
              </dl>

              <div className="pt-2 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => onOpenMC311('Pothole or Road Repair')}
                  className="btn-civic-primary min-h-[46px] px-5 py-2.5 rounded-lg text-sm font-semibold inline-flex items-center gap-2 cursor-pointer"
                >
                  <Camera className="w-4 h-4" aria-hidden="true" />
                  <span>Report a road issue (with photo)</span>
                </button>
                <button
                  type="button"
                  onClick={() => onOpenDepartment('dot')}
                  className="btn-civic-secondary min-h-[46px] px-5 py-2.5 rounded-lg text-sm font-semibold cursor-pointer"
                >
                  Full MCDOT directory
                </button>
              </div>
            </div>

            <figure className="lg:col-span-5 flex flex-col">
              <div className="relative flex-1 min-h-[240px] sm:min-h-[280px] rounded-xl overflow-hidden border border-hairline">
                <AccessibleImage
                  src={heroSrc}
                  alt={heroAlt}
                  className="w-full h-full object-cover"
                  fallbackLabel="Montgomery County Ride On Transit"
                />
              </div>
              <figcaption className="mt-2 text-xs text-muted-ink leading-snug">
                {heroCaption}
              </figcaption>
            </figure>
          </div>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16 space-y-14">
        <section className="space-y-5">
          <h2 className="font-display text-2xl sm:text-3xl font-semibold text-primary-ink">
            Find a bus route or parking
          </h2>
          <ResidentCollectionLinks kinds={['bus-route', 'parking']} onNavigate={onNavigate} />
        </section>

        {/* Visual Programs Showcase */}
        <section className="space-y-5">
          <div className="max-w-2xl">
            <h2 className="font-display text-2xl sm:text-3xl font-semibold text-primary-ink">
              Transit, Parking &amp; Safer Streets
            </h2>
            <p className="mt-1.5 text-sm sm:text-base text-secondary-ink">
              Core MCDOT transportation programs serving commuters, cyclists, pedestrians, and
              neighborhood drivers.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {visualPrograms.map((card) => (
              <article
                key={card.title}
                className="surface-card border border-hairline rounded-xl overflow-hidden flex flex-col"
              >
                <div className="aspect-[16/10] w-full overflow-hidden border-b border-hairline">
                  <AccessibleImage
                    src={card.image}
                    alt={card.imageAlt}
                    className="w-full h-full object-cover"
                    fallbackLabel={card.title}
                  />
                </div>
                <div className="p-6 flex-1 flex flex-col justify-between gap-4">
                  <div className="space-y-2">
                    <p className="text-xs font-medium text-muted-ink">{card.meta}</p>
                    <h3 className="text-lg font-semibold text-primary-ink leading-snug">
                      {card.title}
                    </h3>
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
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* Visual US 29 Flash BRT Corridor Map */}
        <section
          aria-labelledby="flash-brt-heading"
          className="surface-card border border-hairline rounded-xl p-6 sm:p-8 space-y-6"
        >
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="space-y-1.5 max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-wide accent-text inline-flex items-center gap-1.5">
                <Zap className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Bus Rapid Transit · US 29 / Colesville Road</span>
              </p>
              <h2
                id="flash-brt-heading"
                className="font-display text-2xl sm:text-3xl font-semibold text-primary-ink"
              >
                Flash BRT Corridor at a Glance
              </h2>
              <p className="text-sm text-secondary-ink leading-relaxed">
                Level boarding at every station, real-time arrival displays, free onboard Wi-Fi, USB
                charging, and dedicated interior bike racks between Silver Spring and Burtonsville.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onOpenMC311('Ride On Bus & Transit Assistance')}
              className="btn-civic-secondary min-h-[42px] px-4 py-2 rounded-lg text-sm font-semibold cursor-pointer"
            >
              Ask about Flash schedules
            </button>
          </div>

          <ol
            aria-label="US 29 Flash BRT major corridor stations"
            className="relative grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-4 pt-2"
          >
            {FLASH_BRT_STATIONS.map((station, idx) => (
              <li
                key={station.name}
                className="surface-canvas border border-hairline rounded-lg p-4 flex flex-col justify-between gap-2"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono-tabular text-xs font-semibold accent-text">
                    0{idx + 1}
                  </span>
                  {idx < FLASH_BRT_STATIONS.length - 1 && (
                    <ArrowRight
                      className="w-3.5 h-3.5 text-muted-ink hidden lg:block"
                      aria-hidden="true"
                    />
                  )}
                </div>
                <div>
                  <p className="text-sm font-semibold text-primary-ink leading-snug">
                    {station.name}
                  </p>
                  <p className="mt-0.5 text-xs text-muted-ink leading-snug">{station.detail}</p>
                </div>
              </li>
            ))}
          </ol>

          <p className="text-xs text-muted-ink pt-1 border-t border-hairline">
            Orange Line serves Silver Spring ↔ Briggs Chaney daily; Blue Line extends peak service
            to Burtonsville Park &amp; Ride. Flash is free for all riders.
          </p>
        </section>

        {/* Free Sunday & Holiday Public Parking Zones */}
        <section className="space-y-5">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 className="font-display text-2xl sm:text-3xl font-semibold text-primary-ink flex items-center gap-2.5">
                <ParkingCircle className="w-6 h-6 accent-text" aria-hidden="true" />
                <span>County Public Parking Districts</span>
              </h2>
              <p className="mt-1.5 text-sm text-secondary-ink">
                Pay by license plate at kiosks or mobile apps. County garages are free on Sundays
                and County holidays.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {PARKING_DISTRICTS.map((zone) => (
              <article
                key={zone.district}
                className="surface-card border border-hairline rounded-xl p-6 space-y-2.5"
              >
                <h3 className="font-display text-xl font-semibold text-primary-ink">
                  {zone.district}
                </h3>
                <p className="text-sm text-secondary-ink leading-relaxed">{zone.garages}</p>
                <p className="text-xs font-semibold text-primary-ink pt-1 border-t border-hairline">
                  {zone.freeHours}
                </p>
                <p className="text-xs text-muted-ink">{zone.evNote}</p>
              </article>
            ))}
          </div>
        </section>

        {/* Road problems */}
        <section className="space-y-5">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 className="font-display text-2xl sm:text-3xl font-semibold text-primary-ink flex items-center gap-2.5">
                <Construction className="w-6 h-6 accent-text" aria-hidden="true" />
                <span>Report Street, Sidewalk &amp; Signal Issues</span>
              </h2>
              <p className="mt-1.5 text-sm text-secondary-ink">
                Choose a problem to find the county’s own request page or the number to call.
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
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold accent-text">
                  <span>How to report it</span>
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
            <h3 className="text-base font-semibold text-primary-ink">
              Safer Streets &amp; Crosswalks
            </h3>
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
              Capital Bikeshare stations, protected bike lanes, and employer transit benefit
              guidance.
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

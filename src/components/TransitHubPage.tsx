import { useEffect, useRef, type ReactNode } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Bus,
  Car,
  Construction,
  MapPin,
  ParkingCircle,
  ShieldCheck,
  Zap,
} from 'lucide-react';
import type { CountyService, LanguageCode } from '../types/county';
import type { CMSHubMedia, CMSPageHeroOverride } from '../types/cms';
import { COUNTY_MEDIA_MAP, resolveMediaImageSrc } from '../lib/countyMedia';
import { REPORT_PAGE } from '../data/residentPages';
import { toolTranslator, translateToolText, type ToolText } from '../data/toolTranslations';
import { AccessibleImage } from './AccessibleImage';
import { DataText } from './DataText';
import { InternalLink, ResidentCollectionLinks } from './ResidentPageView';
import { WixHeroEditButton } from './WixHeroEditButton';

interface TransitHubPageProps {
  language: LanguageCode;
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

/** Station names and landmarks stay in English, as they appear on signs. */
const FLASH_BRT_STATIONS = [
  { name: 'Silver Spring', detail: 'Transit Center · Red Line & MARC' },
  { name: 'Four Corners', detail: 'US 29 & University Blvd' },
  { name: 'White Oak', detail: 'FDA & Lockwood Dr' },
  { name: 'Tech Road', detail: 'Park & Ride Lot' },
  { name: 'Briggs Chaney', detail: 'East County Park & Ride' },
  { name: 'Burtonsville', detail: 'US 29 North Terminus' },
];

const PARKING_DISTRICTS: { district: string; garages: ToolText; freeHours: ToolText; evNote: ToolText }[] = [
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

/** A card opens a page on this site, or an MC311 topic. */
type Opens = { page: string } | { mc311Topic: string };

function CardAction({ opens, onOpenMC311, className, children }: {
  opens: Opens;
  onOpenMC311: (topic: string) => void;
  className: string;
  children: ReactNode;
}) {
  return 'page' in opens ? (
    <a href={opens.page} className={className}>{children}</a>
  ) : (
    <button type="button" onClick={() => onOpenMC311(opens.mc311Topic)} className={className}>{children}</button>
  );
}

const ROAD_REPORT_ACTIONS: { title: ToolText; detail: ToolText; opens: Opens }[] = [
  {
    title: 'Report a Pothole or Road Damage',
    detail: 'County-maintained streets inspected and patched by DOT Highway Services.',
    opens: { mc311Topic: 'Pothole or Road Repair' },
  },
  {
    title: 'Broken Streetlight or Traffic Signal',
    detail: 'Report dark streetlights, flashing signals, or damaged pedestrian crosswalk signs.',
    opens: { mc311Topic: 'Streetlight or Traffic Signal Outage' },
  },
  {
    title: 'Sidewalk Repair & ADA Curb Ramp',
    detail: 'Report a broken sidewalk or ask about a curb ramp.',
    opens: { mc311Topic: 'Sidewalk Repair or ADA Curb Ramp' },
  },
  {
    title: 'Snow Plowing & Residential Street Clearing',
    detail: 'Ask about a county road that has not been plowed after a storm.',
    opens: { page: '/roads/snow' },
  },
];

export function TransitHubPage({
  language,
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
  const tr = toolTranslator(language);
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
  const heroAlt = translateToolText(language, hubMedia?.imageAlt || COUNTY_MEDIA_MAP.transitBus.defaultAlt);
  const heroCaption =
    hubMedia?.caption ||
    'Ride On serves 80+ wheelchair-accessible routes across Montgomery County.';

  const visualPrograms: {
    title: ToolText;
    meta: ToolText | { places: string };
    desc: ToolText;
    image: string;
    imageAlt: string;
    actionLabel: ToolText;
    opens: Opens;
  }[] = [
    {
      title: 'Ride On Bus, Flex & Call-n-Ride',
      meta: '80+ routes · Accessible low-floor fleet',
      desc: 'Every Ride On bus is wheelchair accessible with kneeling ramps and audio-visual stop announcements. Ride On, Flex, and Flash are free for everyone, with no card needed. Metrobus still charges a fare, but youth, seniors 65+, and riders with disabilities can ride select Metrobus routes free by tapping an eligible SmarTrip card.',
      image: COUNTY_MEDIA_MAP.transitBus.src,
      imageAlt: COUNTY_MEDIA_MAP.transitBus.defaultAlt,
      actionLabel: 'Ask about SmarTrip cards or Call-n-Ride',
      opens: { mc311Topic: 'Ride On Bus & Transit Assistance' },
    },
    {
      title: 'Public Parking Garages & EV Charging',
      meta: { places: 'Bethesda · Silver Spring · Wheaton' },
      desc: 'County-operated garages offer hourly pay-by-plate kiosks, monthly commuter permits, ground-level EV charging stations, bike lockers, and free parking on Sundays and County holidays.',
      image: COUNTY_MEDIA_MAP.parkingDowntown.src,
      imageAlt: COUNTY_MEDIA_MAP.parkingDowntown.defaultAlt,
      actionLabel: 'Parking permit & citation help',
      opens: { mc311Topic: 'Public Parking & Permits' },
    },
    {
      title: 'Vision Zero, Bikeways & Safe Crosswalks',
      meta: 'Protected bike lanes · Traffic calming',
      desc: 'MCDOT builds separated bikeways, high-visibility pedestrian crossings, Safe Routes to School improvements, and neighborhood speed studies to eliminate severe roadway injuries.',
      image: COUNTY_MEDIA_MAP.roadsBikeway.src,
      imageAlt: COUNTY_MEDIA_MAP.roadsBikeway.defaultAlt,
      actionLabel: 'Request traffic calming or crosswalk study',
      opens: { page: '/roads/speeding' },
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
        <div className="page-shell pt-6 pb-10 lg:pt-8 lg:pb-12">
          {visualEditMode && <WixHeroEditButton onClick={onEditHero} label="Edit Transit hero" />}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <nav
              aria-label={tr('Breadcrumb')}
              className="flex items-center gap-2 text-xs sm:text-sm text-muted-ink"
            >
              <button
                type="button"
                onClick={onGoHome}
                className="hover:text-primary-ink underline-offset-4 hover:underline cursor-pointer min-h-[36px] inline-flex items-center"
              >
                {tr('Home')}
              </button>
              <span aria-hidden="true">/</span>
              <span className="text-primary-ink font-medium">{tr('Transit, Ride On & Roads')}</span>
            </nav>
            <button
              type="button"
              onClick={onGoHome}
              className="inline-flex items-center gap-2 text-sm font-semibold accent-text hover:underline underline-offset-4 min-h-[36px] cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              <span>{tr('Back to home')}</span>
            </button>
          </div>

          <div className="mt-5 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
            <div className="lg:col-span-7 flex flex-col justify-center space-y-4">
              <p className="text-xs font-semibold uppercase tracking-wide accent-text inline-flex items-center gap-1.5">
                <Bus className="w-3.5 h-3.5" aria-hidden="true" />
                <span>
                  <DataText
                    language={language}
                    text={heroOverride?.kicker?.trim() || 'Department of Transportation (MCDOT)'}
                  />
                </span>
              </p>
              <h1
                ref={headingRef}
                tabIndex={-1}
                className="font-display text-3xl sm:text-4xl lg:text-[2.75rem] font-semibold text-primary-ink leading-[1.12] tracking-tight focus:outline-none"
              >
                <DataText language={language} text={heroOverride?.title?.trim() || 'Transit, Ride On & Roads'} />
              </h1>
              <p className="text-base sm:text-lg text-secondary-ink leading-relaxed max-w-[60ch]">
                <DataText
                  language={language}
                  text={
                    heroOverride?.subtitle?.trim() ||
                    'Plan accessible bus trips on Ride On and Flash BRT, check public parking garages, and report potholes, streetlights, or winter road issues directly to MCDOT.'
                  }
                />
              </p>

              {/* Operational Fare & Fleet Ribbon */}
              <dl className="pt-2 border-t border-hairline grid grid-cols-2 sm:grid-cols-4 gap-4">
                <div>
                  <dt className="text-xs text-muted-ink">{tr('Ride On & Flash fare')}</dt>
                  <dd className="text-lg font-semibold text-primary-ink">{tr('Free')}</dd>
                </div>
                <div>
                  <dt className="text-xs text-muted-ink">{tr('Who rides free')}</dt>
                  <dd className="text-lg font-semibold text-primary-ink">{tr('Everyone')}</dd>
                </div>
                <div>
                  <dt className="text-xs text-muted-ink">{tr('Accessible routes')}</dt>
                  <dd className="text-lg font-semibold text-primary-ink tabular-nums">80+</dd>
                </div>
                <div>
                  <dt className="text-xs text-muted-ink">{tr('Rapid corridor')}</dt>
                  <dd className="text-lg font-semibold text-primary-ink">US 29 Flash</dd>
                </div>
              </dl>

              <div className="pt-2 flex flex-wrap gap-3">
                <InternalLink
                  to={`#${REPORT_PAGE.path}`}
                  onNavigate={onNavigate}
                  className="btn-civic-primary min-h-[46px] px-5 py-2.5 rounded-lg text-sm font-semibold inline-flex items-center"
                >
                  {tr('Report a road issue')}
                </InternalLink>
                <button
                  type="button"
                  onClick={() => onOpenDepartment('dot')}
                  className="btn-civic-secondary min-h-[46px] px-5 py-2.5 rounded-lg text-sm font-semibold cursor-pointer"
                >
                  {tr('Full MCDOT directory')}
                </button>
              </div>
            </div>

            <figure className="lg:col-span-5 flex flex-col">
              <div className="relative flex-1 min-h-[240px] sm:min-h-[280px] rounded-xl overflow-hidden border border-hairline">
                <AccessibleImage
                  src={heroSrc}
                  alt={heroAlt}
                  className="w-full h-full object-cover"
                  fallbackLabel={tr('Montgomery County Ride On Transit')}
                />
              </div>
              <figcaption className="mt-2 text-xs text-muted-ink leading-snug">
                <DataText language={language} text={heroCaption} />
              </figcaption>
            </figure>
          </div>
        </div>
      </section>

      <div className="page-shell py-12 lg:py-16 space-y-14">
        <section className="space-y-5">
          <h2 className="font-display text-2xl sm:text-3xl font-semibold text-primary-ink">
            {tr('Find a bus route or parking')}
          </h2>
          <ResidentCollectionLinks language={language} kinds={['bus-route', 'parking']} onNavigate={onNavigate} />
        </section>

        {/* Visual Programs Showcase */}
        <section className="space-y-5">
          <div className="max-w-2xl">
            <h2 className="font-display text-2xl sm:text-3xl font-semibold text-primary-ink">
              {tr('Transit, Parking & Safer Streets')}
            </h2>
            <p className="mt-1.5 text-sm sm:text-base text-secondary-ink">
              {tr(
                'Core MCDOT transportation programs serving commuters, cyclists, pedestrians, and neighborhood drivers.',
              )}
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
                    alt={translateToolText(language, card.imageAlt)}
                    className="w-full h-full object-cover"
                    fallbackLabel={tr(card.title)}
                  />
                </div>
                <div className="p-6 flex-1 flex flex-col justify-between gap-4">
                  <div className="space-y-2">
                    <p className="text-xs font-medium text-muted-ink">{typeof card.meta === 'string' ? tr(card.meta) : card.meta.places}</p>
                    <h3 className="text-lg font-semibold text-primary-ink leading-snug">
                      {tr(card.title)}
                    </h3>
                    <p className="text-sm text-secondary-ink leading-relaxed">{tr(card.desc)}</p>
                  </div>
                  <div className="pt-3 border-t border-hairline">
                    <CardAction
                      opens={card.opens}
                      onOpenMC311={onOpenMC311}
                      className="inline-flex items-center gap-1.5 text-sm font-semibold accent-text underline underline-offset-4 cursor-pointer min-h-[36px]"
                    >
                      <span>{tr(card.actionLabel)}</span>
                      <ArrowRight className="w-4 h-4" aria-hidden="true" />
                    </CardAction>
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
                <span>{tr('Bus Rapid Transit · US 29 / Colesville Road')}</span>
              </p>
              <h2
                id="flash-brt-heading"
                className="font-display text-2xl sm:text-3xl font-semibold text-primary-ink"
              >
                {tr('Flash BRT Corridor at a Glance')}
              </h2>
              <p className="text-sm text-secondary-ink leading-relaxed">
                {tr(
                  'Level boarding at every station, real-time arrival displays, free onboard Wi-Fi, USB charging, and dedicated interior bike racks between Silver Spring and Burtonsville.',
                )}
              </p>
            </div>
            <button
              type="button"
              onClick={() => onOpenMC311('Ride On Bus & Transit Assistance')}
              className="btn-civic-secondary min-h-[42px] px-4 py-2 rounded-lg text-sm font-semibold cursor-pointer"
            >
              {tr('Ask about Flash schedules')}
            </button>
          </div>

          <ol
            aria-label={tr('US 29 Flash BRT major corridor stations')}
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
                  <p lang="en" className="text-sm font-semibold text-primary-ink leading-snug">
                    {station.name}
                  </p>
                  <p lang="en" className="mt-0.5 text-xs text-muted-ink leading-snug">{station.detail}</p>
                </div>
              </li>
            ))}
          </ol>

          <p className="text-xs text-muted-ink pt-1 border-t border-hairline">
            {tr(
              'Orange Line serves Silver Spring ↔ Briggs Chaney daily; Blue Line extends peak service to Burtonsville Park & Ride. Flash is free for all riders.',
            )}
          </p>
        </section>

        {/* Free Sunday & Holiday Public Parking Zones */}
        <section className="space-y-5">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 className="font-display text-2xl sm:text-3xl font-semibold text-primary-ink flex items-center gap-2.5">
                <ParkingCircle className="w-6 h-6 accent-text" aria-hidden="true" />
                <span>{tr('County Public Parking Districts')}</span>
              </h2>
              <p className="mt-1.5 text-sm text-secondary-ink">
                {tr(
                  'Pay by license plate at kiosks or mobile apps. County garages are free on Sundays and County holidays.',
                )}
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
                <p className="text-sm text-secondary-ink leading-relaxed">{tr(zone.garages)}</p>
                <p className="text-xs font-semibold text-primary-ink pt-1 border-t border-hairline">
                  {tr(zone.freeHours)}
                </p>
                <p className="text-xs text-muted-ink">{tr(zone.evNote)}</p>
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
                <span>{tr('Report Street, Sidewalk & Signal Issues')}</span>
              </h2>
              <p className="mt-1.5 text-sm text-secondary-ink">
                {tr('Choose a problem to find the county’s own request page or the number to call.')}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {ROAD_REPORT_ACTIONS.map((item) => (
              <CardAction
                key={item.title}
                opens={item.opens}
                onOpenMC311={onOpenMC311}
                className="text-left surface-card hover:border-[var(--border-strong)] border border-hairline rounded-xl p-5 flex flex-col justify-between gap-4 transition-colors cursor-pointer"
              >
                <div className="space-y-1.5">
                  <h3 className="text-base font-semibold text-primary-ink leading-snug">
                    {tr(item.title)}
                  </h3>
                  <p className="text-xs sm:text-sm text-secondary-ink leading-relaxed">
                    {tr(item.detail)}
                  </p>
                </div>
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold accent-text">
                  <span>{tr('How to report it')}</span>
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </span>
              </CardAction>
            ))}
          </div>
        </section>

        {/* CMS-Managed Transit Services */}
        {transitServices.length > 0 && (
          <section className="space-y-5">
            <h2 className="font-display text-2xl sm:text-3xl font-semibold text-primary-ink">
              {tr('Step-by-Step Transit & Road Services')}
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {transitServices.map((svc) => (
                <article
                  key={svc.id}
                  className="surface-card border border-hairline rounded-xl p-5 flex flex-col justify-between gap-4"
                >
                  <div>
                    <p className="text-xs font-medium text-muted-ink">
                      <DataText language={language} text={svc.estimatedTime} /> ·{' '}
                      <DataText language={language} text={svc.fee} />
                    </p>
                    <h3 className="mt-1 text-base font-semibold text-primary-ink">
                      <DataText language={language} text={svc.title} />
                    </h3>
                    <p className="mt-1.5 text-sm text-secondary-ink leading-relaxed">
                      <DataText language={language} text={svc.shortDesc} />
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onSelectService(svc)}
                    className="text-sm font-semibold accent-text underline underline-offset-4 self-start cursor-pointer min-h-[36px]"
                  >
                    {tr('View steps & requirements')}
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
              {tr('Safer Streets & Crosswalks')}
            </h3>
            <p className="text-sm text-secondary-ink">
              {tr(
                'Request neighborhood traffic calming, speed studies, or Safe Routes to School reviews.',
              )}
            </p>
          </div>
          <div className="space-y-1.5">
            <p className="text-xs font-semibold uppercase tracking-wide accent-text inline-flex items-center gap-1.5">
              <Car className="w-4 h-4" aria-hidden="true" />
              <span>{tr('Commuter Services')}</span>
            </p>
            <h3 className="text-base font-semibold text-primary-ink">{tr('Bikeways & Bikeshare')}</h3>
            <p className="text-sm text-secondary-ink">
              {tr(
                'Capital Bikeshare stations, protected bike lanes, and employer transit benefit guidance.',
              )}
            </p>
          </div>
          <div className="space-y-1.5">
            <p className="text-xs font-semibold uppercase tracking-wide accent-text inline-flex items-center gap-1.5">
              <MapPin className="w-4 h-4" aria-hidden="true" />
              <span>{tr('Ride On Transit Info')}</span>
            </p>
            <h3 className="text-base font-semibold text-primary-ink">{tr('Call 311 for Route Help')}</h3>
            <p className="text-sm text-secondary-ink tabular-nums">
              {tr('MC311 transit agents help plan trips in 150+ languages at 311 or 240-777-0311.')
                .split(/(240-777-0311|\b311\b)/)
                .map((part, i) =>
                  i % 2 ? (
                    <a
                      key={i}
                      href={`tel:${part.replace(/-/g, '')}`}
                      className="font-semibold accent-text underline underline-offset-4"
                    >
                      {part}
                    </a>
                  ) : (
                    part
                  ),
                )}
            </p>
          </div>
        </section>
      </div>
    </div>
  );
}

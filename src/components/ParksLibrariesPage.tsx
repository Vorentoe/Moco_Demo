import { useEffect, useRef } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Building2,
  Calendar,
  MapPin,
  Trees,
} from 'lucide-react';
import type { CountyEvent, CountyService } from '../types/county';
import type { CMSHubMedia, CMSPageHeroOverride } from '../types/cms';
import { COUNTY_MEDIA_MAP, resolveMediaImageSrc } from '../lib/countyMedia';
import { AccessibleImage } from './AccessibleImage';
import { WixHeroEditButton } from './WixHeroEditButton';

interface ParksLibrariesPageProps {
  services: CountyService[];
  events: CountyEvent[];
  hubMedia?: CMSHubMedia;
  heroOverride?: CMSPageHeroOverride;
  visualEditMode?: boolean;
  onEditHero?: () => void;
  onGoHome: () => void;
  onSelectService: (service: CountyService) => void;
  onOpenDepartment: (id: string) => void;
  onOpenMC311: (topic?: string) => void;
  onOpenNewsEvents: (tab?: 'all' | 'news' | 'events') => void;
}

export function ParksLibrariesPage({
  services,
  events,
  hubMedia,
  heroOverride,
  visualEditMode = false,
  onEditHero,
  onGoHome,
  onSelectService,
  onOpenDepartment,
  onOpenMC311,
  onOpenNewsEvents,
}: ParksLibrariesPageProps) {
  const headingRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
    headingRef.current?.focus();
  }, []);

  const parksServices = services.filter((s) => s.category === 'parks');
  const communityEvents = events
    .filter((e) => e.category === 'library' || e.category === 'recreation')
    .slice(0, 4);

  const heroSrc = resolveMediaImageSrc({
    imageKey: hubMedia?.imageKey,
    imageUrl: hubMedia?.imageUrl,
    fallbackKey: 'libraryCommunity',
  });
  const heroAlt = hubMedia?.imageAlt || COUNTY_MEDIA_MAP.libraryCommunity.defaultAlt;
  const heroCaption =
    hubMedia?.caption ||
    '21 public library branches, 420+ parks, and year-round recreation programs.';

  return (
    <div className="surface-canvas">
      {/* Header Band */}
      <section
        className={`surface-card border-b border-hairline ${
          visualEditMode ? 'ring-2 ring-inset ring-sky-500/70' : ''
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-10 lg:pt-8 lg:pb-12">
          {visualEditMode && (
            <WixHeroEditButton onClick={onEditHero} label="Edit Libraries & Parks hero" />
          )}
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
              <span className="text-primary-ink font-medium">Libraries, Parks &amp; Recreation</span>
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
                <Trees className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{heroOverride?.kicker?.trim() || 'MCPL · Recreation · CUPF Community Spaces'}</span>
              </p>
              <h1
                ref={headingRef}
                tabIndex={-1}
                className="font-display text-3xl sm:text-4xl lg:text-[2.75rem] font-semibold text-primary-ink leading-[1.12] tracking-tight focus:outline-none"
              >
                {heroOverride?.title?.trim() || 'Libraries, Parks & Recreation'}
              </h1>
              <p className="text-base sm:text-lg text-secondary-ink leading-relaxed max-w-[60ch]">
                {heroOverride?.subtitle?.trim() ||
                  'One place for Montgomery County Public Libraries, recreation and aquatic centers, senior programs, Rec Assist financial aid, and public school or community room permits.'}
              </p>
              <dl className="pt-2 border-t border-hairline grid grid-cols-3 gap-4">
                <div>
                  <dt className="text-xs text-muted-ink">Library branches</dt>
                  <dd className="text-lg font-semibold text-primary-ink tabular-nums">21</dd>
                </div>
                <div>
                  <dt className="text-xs text-muted-ink">Parks &amp; trails</dt>
                  <dd className="text-lg font-semibold text-primary-ink tabular-nums">420+</dd>
                </div>
                <div>
                  <dt className="text-xs text-muted-ink">Rec fitness passes</dt>
                  <dd className="text-lg font-semibold text-primary-ink">Free</dd>
                </div>
              </dl>
            </div>

            <figure className="lg:col-span-5 flex flex-col">
              <div className="relative flex-1 min-h-[240px] sm:min-h-[280px] rounded-xl overflow-hidden border border-hairline">
                <AccessibleImage
                  src={heroSrc}
                  alt={heroAlt}
                  className="w-full h-full object-cover"
                  fallbackLabel="Montgomery County Public Libraries and Parks"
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
        {/* Three Consolidated Pillars */}
        <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <article className="surface-card border border-hairline rounded-xl p-6 flex flex-col justify-between gap-5">
            <div className="space-y-3">
              <span className="w-10 h-10 rounded-lg accent-soft-bg inline-flex items-center justify-center">
                <BookOpen className="w-5 h-5" aria-hidden="true" />
              </span>
              <h2 className="font-display text-xl font-semibold text-primary-ink">
                Public Libraries (MCPL)
              </h2>
              <p className="text-sm text-secondary-ink leading-relaxed">
                21 neighborhood branches with free library cards, zero overdue fines, eBooks &amp;
                audiobooks, free Wi-Fi hotspots, Chromebooks, study rooms, and ESOL conversation clubs.
              </p>
              <ul className="text-xs text-muted-ink space-y-1 list-disc pl-4">
                <li>Digital cards issued instantly online</li>
                <li>Accessible print, Braille &amp; audio materials</li>
                <li>Free printing &amp; job-search computers</li>
              </ul>
            </div>
            <div className="pt-3 border-t border-hairline flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => onOpenDepartment('mcpl')}
                className="inline-flex items-center gap-1.5 text-sm font-semibold accent-text underline underline-offset-4 cursor-pointer min-h-[36px]"
              >
                <span>Explore MCPL branches</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </article>

          <article className="surface-card border border-hairline rounded-xl p-6 flex flex-col justify-between gap-5">
            <div className="space-y-3">
              <span className="w-10 h-10 rounded-lg accent-soft-bg inline-flex items-center justify-center">
                <Trees className="w-5 h-5" aria-hidden="true" />
              </span>
              <h2 className="font-display text-xl font-semibold text-primary-ink">
                Recreation, Pools &amp; Senior Centers
              </h2>
              <p className="text-sm text-secondary-ink leading-relaxed">
                Free fitness room passes for county residents, indoor &amp; outdoor aquatic centers,
                youth camps, senior nutrition/wellness centers, and Rec Assist fee scholarships.
              </p>
              <ul className="text-xs text-muted-ink space-y-1 list-disc pl-4">
                <li>Free county rec center fitness passes</li>
                <li>Adaptive &amp; therapeutic recreation programs</li>
                <li>Rec Assist financial scholarships available</li>
              </ul>
            </div>
            <div className="pt-3 border-t border-hairline flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => onOpenDepartment('rec')}
                className="inline-flex items-center gap-1.5 text-sm font-semibold accent-text underline underline-offset-4 cursor-pointer min-h-[36px]"
              >
                <span>Open Recreation directory</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </article>

          <article className="surface-card border border-hairline rounded-xl p-6 flex flex-col justify-between gap-5">
            <div className="space-y-3">
              <span className="w-10 h-10 rounded-lg accent-soft-bg inline-flex items-center justify-center">
                <Building2 className="w-5 h-5" aria-hidden="true" />
              </span>
              <h2 className="font-display text-xl font-semibold text-primary-ink">
                Reserve Public Spaces (CUPF)
              </h2>
              <p className="text-sm text-secondary-ink leading-relaxed">
                Reserve public school gyms, auditoriums, classrooms, athletic fields, and library
                meeting rooms for youth leagues, civic associations, and community events.
              </p>
              <ul className="text-xs text-muted-ink space-y-1 list-disc pl-4">
                <li>Online ActiveMONTGOMERY reservations</li>
                <li>Nonprofit &amp; community fee tiers</li>
                <li>ADA-accessible facility filters</li>
              </ul>
            </div>
            <div className="pt-3 border-t border-hairline flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => onOpenDepartment('cupf')}
                className="inline-flex items-center gap-1.5 text-sm font-semibold accent-text underline underline-offset-4 cursor-pointer min-h-[36px]"
              >
                <span>Community Use (CUPF)</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </article>
        </section>

        {/* CMS Services */}
        {parksServices.length > 0 && (
          <section className="space-y-5">
            <h2 className="font-display text-2xl sm:text-3xl font-semibold text-primary-ink">
              Popular Library &amp; Recreation Services
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {parksServices.map((svc) => (
                <article
                  key={svc.id}
                  className="surface-card border border-hairline rounded-xl p-5 flex flex-col justify-between gap-4"
                >
                  <div>
                    <p className="text-xs font-medium text-muted-ink">
                      {svc.departmentName} · {svc.fee}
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
                    View steps &amp; sign-up info
                  </button>
                </article>
              ))}
            </div>
          </section>
        )}

        {/* Upcoming Library & Rec Events */}
        {communityEvents.length > 0 && (
          <section className="space-y-5">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <h2 className="font-display text-2xl sm:text-3xl font-semibold text-primary-ink flex items-center gap-2.5">
                <Calendar className="w-6 h-6 accent-text" aria-hidden="true" />
                <span>Upcoming Library &amp; Recreation Events</span>
              </h2>
              <button
                type="button"
                onClick={() => onOpenNewsEvents('events')}
                className="text-sm font-semibold accent-text underline underline-offset-4 cursor-pointer min-h-[36px]"
              >
                See full events calendar
              </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {communityEvents.map((evt) => (
                <article
                  key={evt.id}
                  className="surface-card border border-hairline rounded-xl p-5 space-y-2"
                >
                  <p className="text-xs font-medium text-muted-ink tabular-nums">
                    {evt.categoryLabel} · {evt.dateDisplay} · {evt.timeDisplay}
                  </p>
                  <h3 className="text-base font-semibold text-primary-ink">{evt.title}</h3>
                  <p className="text-sm text-secondary-ink leading-relaxed">{evt.summary}</p>
                  <p className="text-xs text-muted-ink flex items-start gap-1.5 pt-1">
                    <MapPin className="w-3.5 h-3.5 shrink-0 mt-0.5" aria-hidden="true" />
                    <span>{evt.location}</span>
                  </p>
                </article>
              ))}
            </div>
          </section>
        )}

        {/* Parks & Paved Trails Visual Feature */}
        <section className="surface-card border border-hairline rounded-xl overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch">
          <div className="lg:col-span-5 min-h-[220px]">
            <AccessibleImage
              src={COUNTY_MEDIA_MAP.parkGreenway.src}
              alt={COUNTY_MEDIA_MAP.parkGreenway.defaultAlt}
              className="w-full h-full object-cover"
              fallbackLabel="Montgomery County Parks and Greenway Trails"
            />
          </div>
          <div className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-center gap-4">
            <p className="text-xs font-semibold uppercase tracking-wide accent-text">
              Montgomery Parks &amp; Inclusive Recreation
            </p>
            <h2 className="font-display text-2xl font-semibold text-primary-ink">
              Paved Greenways, Playgrounds &amp; Accessible Outdoor Spaces
            </h2>
            <p className="text-sm sm:text-base text-secondary-ink leading-relaxed">
              Explore 270+ miles of paved and natural-surface trails, sensory-inclusive playgrounds,
              nature centers, and therapeutic recreation programs across the county. Request ASL
              interpretation or adaptive equipment at least 2 weeks ahead when possible.
            </p>
            <div className="flex flex-wrap gap-3 pt-1">
              <button
                type="button"
                onClick={() => onOpenMC311('ADA / ASL / Translation Accommodation')}
                className="btn-civic-primary min-h-[44px] px-5 py-2 rounded-lg text-sm font-semibold whitespace-nowrap cursor-pointer"
              >
                Request accommodation
              </button>
              <button
                type="button"
                onClick={() => onOpenDepartment('rec')}
                className="btn-civic-secondary min-h-[44px] px-5 py-2 rounded-lg text-sm font-semibold whitespace-nowrap cursor-pointer"
              >
                Browse Recreation programs
              </button>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}

import { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ChevronDown,
  ChevronUp,
  Clock,
  Globe,
  Mail,
  MapPin,
  Phone,
} from 'lucide-react';
import type { CountyDepartment, CountyService } from '../types/county';
import type { CMSPageHeroOverride } from '../types/cms';
import { COUNTY_MEDIA_MAP, resolveMediaImageSrc } from '../lib/countyMedia';
import { AccessibleImage } from './AccessibleImage';
import { OfficialSourceLink } from './OfficialSourceLink';
import { OFFICIAL_LOCATION_LINKS } from '../data/officialLinks';
import { WixHeroEditButton } from './WixHeroEditButton';

interface DepartmentPageProps {
  department: CountyDepartment;
  allDepartments: CountyDepartment[];
  services: CountyService[];
  heroOverride?: CMSPageHeroOverride;
  visualEditMode?: boolean;
  onEditHero?: () => void;
  onBackToDirectory: () => void;
  onGoHome: () => void;
  onSelectDepartment: (id: string) => void;
  onSelectService: (service: CountyService) => void;
  onOpenMC311: (topic?: string, departmentId?: string) => void;
  onOpenHousing?: () => void;
  onOpenHHS?: () => void;
}

export function DepartmentPage({
  department,
  allDepartments,
  services,
  heroOverride,
  visualEditMode = false,
  onEditHero,
  onBackToDirectory,
  onGoHome,
  onSelectDepartment,
  onSelectService,
  onOpenMC311,
  onOpenHousing,
  onOpenHHS,
}: DepartmentPageProps) {
  const headingRef = useRef<HTMLHeadingElement>(null);
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  useEffect(() => {
    setOpenFaq(0);
    window.scrollTo({ top: 0, behavior: 'auto' });
    // Move focus gently to heading for screen-reader route announcement
    headingRef.current?.focus();
  }, [department.id]);

  const currentIdx = allDepartments.findIndex((d) => d.id === department.id);
  const prevDept = currentIdx > 0 ? allDepartments[currentIdx - 1] : null;
  const nextDept =
    currentIdx >= 0 && currentIdx < allDepartments.length - 1
      ? allDepartments[currentIdx + 1]
      : null;

  const linkedServices = (department.featuredServiceIds || [])
    .map((id) => services.find((s) => s.id === id))
    .filter((s): s is CountyService => Boolean(s));

  const relatedDepartments = (department.relatedIds || [])
    .map((id) => allDepartments.find((d) => d.id === id))
    .filter((d): d is CountyDepartment => Boolean(d));

  const phoneHref = `tel:${department.phone.replace(/[^0-9]/g, '')}`;

  const jumpTo = (sectionId: string) => {
    const el = document.getElementById(sectionId);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const effectiveHeroSrc =
    heroOverride?.imageKey || heroOverride?.imageUrl
      ? resolveMediaImageSrc({
          imageKey: heroOverride.imageKey,
          imageUrl: heroOverride.imageUrl,
          fallbackKey: 'heroCivic',
        })
      : department.heroImage;
  const effectiveHeroAlt =
    heroOverride?.imageAlt?.trim() ||
    (heroOverride?.imageKey && COUNTY_MEDIA_MAP[heroOverride.imageKey]?.defaultAlt) ||
    department.heroImageAlt ||
    `${department.name} facility`;

  return (
    <div className="surface-canvas">
      {/* Department Header Band */}
      <section
        className={`surface-card border-b border-hairline ${
          visualEditMode ? 'ring-2 ring-inset ring-sky-500/70' : ''
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-10 lg:pt-8 lg:pb-12">
          {visualEditMode && (
            <WixHeroEditButton
              onClick={onEditHero}
              label={`Edit ${department.abbreviation} hero`}
            />
          )}
          {/* Breadcrumb */}
          <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-2 text-xs sm:text-sm text-muted-ink">
            <button
              type="button"
              onClick={onGoHome}
              className="hover:text-primary-ink underline-offset-4 hover:underline cursor-pointer min-h-[36px] inline-flex items-center"
            >
              Home
            </button>
            <span aria-hidden="true">/</span>
            <button
              type="button"
              onClick={onBackToDirectory}
              className="hover:text-primary-ink underline-offset-4 hover:underline cursor-pointer min-h-[36px] inline-flex items-center"
            >
              Departments
            </button>
            <span aria-hidden="true">/</span>
            <span className="text-primary-ink font-medium truncate max-w-[260px] sm:max-w-none">
              {department.name}
            </span>
          </nav>

          {/* Back link */}
          <button
            type="button"
            onClick={onBackToDirectory}
            className="mt-2 inline-flex items-center gap-2 text-sm font-semibold accent-text hover:underline underline-offset-4 min-h-[40px] cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>All {allDepartments.length} departments</span>
          </button>

          {/* Two-column editorial header */}
          <div className="mt-5 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
            <div className="lg:col-span-7 flex flex-col justify-center">
              <p className="text-xs font-medium text-muted-ink">
                {heroOverride?.kicker?.trim() ? (
                  heroOverride.kicker.trim()
                ) : (
                  <>
                    {department.category}
                    <span aria-hidden="true"> · </span>
                    <span className="font-mono-tabular">{department.abbreviation}</span>
                  </>
                )}
              </p>
              <h1
                ref={headingRef}
                tabIndex={-1}
                className="mt-2 font-display text-3xl sm:text-4xl font-semibold text-primary-ink leading-[1.15] tracking-tight focus:outline-none"
              >
                {heroOverride?.title?.trim() || department.name}
              </h1>
              <p className="mt-4 text-base sm:text-lg text-secondary-ink leading-relaxed max-w-[62ch]">
                {heroOverride?.subtitle?.trim() || department.overview || department.mission}
              </p>

              <div className="mt-7 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() =>
                    onOpenMC311(department.name, department.id)
                  }
                  className="btn-civic-primary min-h-[48px] px-6 py-2.5 rounded-lg text-sm font-semibold cursor-pointer whitespace-nowrap"
                >
                  How to contact {department.abbreviation}
                </button>
                {(department.id === 'dhca' || department.id === 'dhhs') && onOpenHousing && (
                  <button
                    type="button"
                    onClick={onOpenHousing}
                    className="btn-civic-secondary min-h-[48px] px-5 py-2.5 rounded-lg text-sm font-semibold cursor-pointer whitespace-nowrap"
                  >
                    Open Housing Support tools
                  </button>
                )}
                {department.id === 'dhhs' && onOpenHHS && (
                  <button
                    type="button"
                    onClick={onOpenHHS}
                    className="btn-civic-secondary min-h-[48px] px-5 py-2.5 rounded-lg text-sm font-semibold cursor-pointer whitespace-nowrap"
                  >
                    Open Food, Health &amp; Bills tools
                  </button>
                )}
                <a
                  href={phoneHref}
                  className="btn-civic-secondary min-h-[48px] px-5 py-2.5 rounded-lg text-sm font-semibold inline-flex items-center gap-2 whitespace-nowrap tabular-nums"
                >
                  <Phone className="w-4 h-4" aria-hidden="true" />
                  <span>Call {department.phone}</span>
                </a>
              </div>
            </div>

            {/* Right panel: Editorial photo or structured snapshot */}
            <div className="lg:col-span-5 flex flex-col">
              {effectiveHeroSrc ? (
                <figure className="flex-1 flex flex-col">
                  <div className="relative flex-1 min-h-[220px] sm:min-h-[260px] rounded-xl overflow-hidden border border-hairline">
                    <AccessibleImage
                      src={effectiveHeroSrc}
                      alt={effectiveHeroAlt}
                      className="w-full h-full object-cover"
                      fallbackLabel={department.name}
                    />
                  </div>
                  {heroOverride?.caption?.trim() && (
                    <figcaption className="mt-2 text-xs text-muted-ink leading-snug">
                      {heroOverride.caption.trim()}
                    </figcaption>
                  )}
                </figure>
              ) : (
                <div className="flex-1 surface-canvas border border-hairline rounded-xl p-6 flex flex-col justify-between gap-5">
                  <div>
                    <p className="text-xs font-medium text-muted-ink">Department at a glance</p>
                    <p className="mt-1.5 font-display text-2xl font-semibold text-primary-ink tabular-nums">
                      {department.servicesCount} public services
                    </p>
                    <p className="mt-2 text-sm text-secondary-ink leading-relaxed">
                      {department.responseNote || 'Support is available by phone, TTY, or MC311.'}
                    </p>
                  </div>
                  <div className="pt-4 border-t border-hairline space-y-2 text-sm text-secondary-ink">
                    <p className="flex items-start gap-2">
                      <MapPin className="w-4 h-4 text-muted-ink shrink-0 mt-0.5" aria-hidden="true" />
                      <span>{department.address}</span>
                    </p>
                    <p className="flex items-center gap-2 tabular-nums">
                      <Phone className="w-4 h-4 text-muted-ink shrink-0" aria-hidden="true" />
                      <span>TTY Relay: {department.tty}</span>
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* 3-Column Operational Facts Strip */}
          <dl className="mt-10 pt-8 border-t border-hairline grid grid-cols-1 md:grid-cols-3 gap-6">
            <div>
              <dt className="flex items-center gap-2 text-xs font-medium text-muted-ink">
                <Clock className="w-4 h-4" aria-hidden="true" />
                <span>Office hours</span>
              </dt>
              <dd className="mt-1 text-sm font-semibold text-primary-ink">{department.hours}</dd>
            </div>
            <div>
              <dt className="flex items-center gap-2 text-xs font-medium text-muted-ink">
                <Phone className="w-4 h-4" aria-hidden="true" />
                <span>Main line &amp; TTY</span>
              </dt>
              <dd className="mt-1 text-sm font-semibold text-primary-ink tabular-nums">
                {department.phone} · TTY {department.tty}
              </dd>
            </div>
            <div>
              <dt className="flex items-center gap-2 text-xs font-medium text-muted-ink">
                <MapPin className="w-4 h-4" aria-hidden="true" />
                <span>Headquarters</span>
              </dt>
              <dd className="mt-1 text-sm font-semibold text-primary-ink">{department.address}</dd>
            </div>
          </dl>

          {/* Single-line Jump Links */}
          <div
            role="navigation"
            aria-label="On this department page"
            className="mt-8 flex gap-2 overflow-x-auto pb-1 -mx-4 px-4 sm:mx-0 sm:px-0"
          >
            {department.divisions && department.divisions.length > 0 && (
              <button
                type="button"
                onClick={() => jumpTo('dept-divisions')}
                className="min-h-[40px] px-4 py-2 rounded-lg text-sm font-medium surface-subtle text-primary-ink border border-hairline hover:opacity-85 whitespace-nowrap shrink-0 cursor-pointer"
              >
                Divisions
              </button>
            )}
            {department.programs && department.programs.length > 0 && (
              <button
                type="button"
                onClick={() => jumpTo('dept-programs')}
                className="min-h-[40px] px-4 py-2 rounded-lg text-sm font-medium surface-subtle text-primary-ink border border-hairline hover:opacity-85 whitespace-nowrap shrink-0 cursor-pointer"
              >
                Programs
              </button>
            )}
            {linkedServices.length > 0 && (
              <button
                type="button"
                onClick={() => jumpTo('dept-services')}
                className="min-h-[40px] px-4 py-2 rounded-lg text-sm font-medium surface-subtle text-primary-ink border border-hairline hover:opacity-85 whitespace-nowrap shrink-0 cursor-pointer"
              >
                Online services
              </button>
            )}
            {department.locations && department.locations.length > 0 && (
              <button
                type="button"
                onClick={() => jumpTo('dept-locations')}
                className="min-h-[40px] px-4 py-2 rounded-lg text-sm font-medium surface-subtle text-primary-ink border border-hairline hover:opacity-85 whitespace-nowrap shrink-0 cursor-pointer"
              >
                Locations
              </button>
            )}
            {department.faqs && department.faqs.length > 0 && (
              <button
                type="button"
                onClick={() => jumpTo('dept-faqs')}
                className="min-h-[40px] px-4 py-2 rounded-lg text-sm font-medium surface-subtle text-primary-ink border border-hairline hover:opacity-85 whitespace-nowrap shrink-0 cursor-pointer"
              >
                FAQs
              </button>
            )}
          </div>
        </div>
      </section>

      {/* Main Content + Sidebar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        <div className="lg:col-span-8 space-y-12">
          {/* Divisions */}
          {department.divisions && department.divisions.length > 0 && (
            <section id="dept-divisions" className="scroll-mt-24">
              <h2 className="font-display text-2xl font-semibold text-primary-ink">
                Divisions &amp; Core Functions
              </h2>
              <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
                {department.divisions.map((div) => (
                  <article
                    key={div.name}
                    className="surface-card border border-hairline rounded-xl p-5 flex flex-col justify-between gap-3"
                  >
                    <div>
                      <h3 className="text-base font-semibold text-primary-ink">{div.name}</h3>
                      <p className="mt-1.5 text-sm text-secondary-ink leading-relaxed">
                        {div.description}
                      </p>
                    </div>
                    {div.contact && (
                      <p className="text-xs font-mono-tabular text-muted-ink pt-2 border-t border-hairline">
                        Direct: {div.contact}
                      </p>
                    )}
                  </article>
                ))}
              </div>
            </section>
          )}

          {/* Key Programs */}
          {department.programs && department.programs.length > 0 && (
            <section id="dept-programs" className="scroll-mt-24">
              <h2 className="font-display text-2xl font-semibold text-primary-ink">
                Key Programs &amp; Initiatives
              </h2>
              <div className="mt-5 surface-card border border-hairline rounded-xl divide-y divide-[var(--border-hairline)]">
                {department.programs.map((prog) => (
                  <div
                    key={prog.title}
                    className="p-5 sm:p-6 flex flex-col sm:flex-row sm:items-start justify-between gap-4"
                  >
                    <div className="max-w-xl">
                      <h3 className="text-base font-semibold text-primary-ink">{prog.title}</h3>
                      <p className="mt-1.5 text-sm text-secondary-ink leading-relaxed">
                        {prog.description}
                      </p>
                      {prog.eligibility && (
                        <p className="mt-2 text-xs text-muted-ink">
                          Eligibility: {prog.eligibility}
                        </p>
                      )}
                    </div>
                    {prog.actionLabel && (
                      <button
                        type="button"
                        onClick={() => onOpenMC311(prog.mc311Topic || department.mc311Topic || department.name, department.id)}
                        className="btn-civic-secondary self-start min-h-[42px] px-4 py-2 rounded-lg text-sm font-semibold whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        {prog.actionLabel}
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Linked Resident Services */}
          {linkedServices.length > 0 && (
            <section id="dept-services" className="scroll-mt-24">
              <h2 className="font-display text-2xl font-semibold text-primary-ink">
                Resident Services
              </h2>
              <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
                {linkedServices.map((service) => (
                  <article
                    key={service.id}
                    className="surface-card border border-hairline rounded-xl p-5 flex flex-col justify-between gap-4"
                  >
                    <div>
                      <p className="text-xs font-medium text-muted-ink">
                        {service.estimatedTime} · {service.fee}
                      </p>
                      <h3 className="mt-1.5 text-base font-semibold text-primary-ink">
                        {service.title}
                      </h3>
                      <p className="mt-1.5 text-sm text-secondary-ink leading-relaxed">
                        {service.shortDesc}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onSelectService(service)}
                      className="inline-flex items-center gap-1.5 text-sm font-semibold accent-text hover:underline underline-offset-4 self-start min-h-[36px] cursor-pointer"
                    >
                      <span>View steps &amp; requirements</span>
                      <ArrowRight className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </article>
                ))}
              </div>
            </section>
          )}

          {/* Locations */}
          {department.locations && department.locations.length > 0 && (
            <section id="dept-locations" className="scroll-mt-24">
              <h2 className="font-display text-2xl font-semibold text-primary-ink">
                Locations &amp; Public Access
              </h2>
              <div className="mt-5 space-y-4">
                {department.locations.map((loc) => (
                  <article
                    key={loc.name}
                    className="surface-card border border-hairline rounded-xl p-5 sm:p-6"
                  >
                    <h3 className="text-base font-semibold text-primary-ink">{loc.name}</h3>
                    <p className="mt-1.5 text-sm text-secondary-ink flex items-start gap-2">
                      <MapPin className="w-4 h-4 text-muted-ink shrink-0 mt-0.5" aria-hidden="true" />
                      <span>{loc.address}</span>
                    </p>
                    <p className="mt-1 text-sm text-secondary-ink flex items-start gap-2">
                      <Clock className="w-4 h-4 text-muted-ink shrink-0 mt-0.5" aria-hidden="true" />
                      <span>{loc.hours}</span>
                    </p>
                    {loc.accessibility && (
                      <p className="mt-2.5 pt-2.5 border-t border-hairline text-xs text-muted-ink">
                        Accessibility: {loc.accessibility}
                      </p>
                    )}
                  </article>
                ))}
              </div>
              <div className="mt-4">
                <OfficialSourceLink
                  href={OFFICIAL_LOCATION_LINKS[department.id]?.url}
                  label={OFFICIAL_LOCATION_LINKS[department.id]?.label ?? ''}
                />
              </div>
            </section>
          )}

          {/* FAQs */}
          {department.faqs && department.faqs.length > 0 && (
            <section id="dept-faqs" className="scroll-mt-24">
              <h2 className="font-display text-2xl font-semibold text-primary-ink">
                Frequently Asked Questions
              </h2>
              <div className="mt-5 surface-card border border-hairline rounded-xl divide-y divide-[var(--border-hairline)] overflow-hidden">
                {department.faqs.map((faq, idx) => {
                  const isOpen = openFaq === idx;
                  return (
                    <div key={faq.question}>
                      <button
                        type="button"
                        aria-expanded={isOpen}
                        onClick={() => setOpenFaq(isOpen ? null : idx)}
                        className="w-full text-left px-5 py-4 flex items-center justify-between gap-4 min-h-[56px] hover:bg-black/[0.02] cursor-pointer"
                      >
                        <span className="text-sm sm:text-base font-semibold text-primary-ink">
                          {faq.question}
                        </span>
                        {isOpen ? (
                          <ChevronUp className="w-5 h-5 text-muted-ink shrink-0" aria-hidden="true" />
                        ) : (
                          <ChevronDown className="w-5 h-5 text-muted-ink shrink-0" aria-hidden="true" />
                        )}
                      </button>
                      {isOpen && (
                        <div className="px-5 pb-5 text-sm text-secondary-ink leading-relaxed max-w-[65ch]">
                          {faq.answer}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </section>
          )}
        </div>

        {/* Sticky Sidebar */}
        <aside className="lg:col-span-4 space-y-5 lg:sticky lg:top-24">
          <div className="surface-card border border-hairline rounded-xl p-6 space-y-4">
            <h2 className="text-base font-semibold text-primary-ink">Contact {department.abbreviation}</h2>
            <dl className="space-y-3 text-sm text-secondary-ink">
              <div className="flex items-start gap-2.5">
                <Phone className="w-4 h-4 text-muted-ink shrink-0 mt-0.5" aria-hidden="true" />
                <div className="tabular-nums">
                  <dt className="sr-only">Phone and TTY</dt>
                  <dd className="font-medium text-primary-ink">{department.phone}</dd>
                  <dd className="text-xs text-muted-ink">TTY: {department.tty}</dd>
                </div>
              </div>
              {department.email && (
                <div className="flex items-start gap-2.5">
                  <Mail className="w-4 h-4 text-muted-ink shrink-0 mt-0.5" aria-hidden="true" />
                  <div className="min-w-0">
                    <dt className="sr-only">Email</dt>
                    <dd>
                      <a
                        href={`mailto:${department.email}`}
                        className="break-all accent-text hover:underline underline-offset-4"
                      >
                        {department.email}
                      </a>
                    </dd>
                  </div>
                </div>
              )}
              <div className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-muted-ink shrink-0 mt-0.5" aria-hidden="true" />
                <dd>{department.address}</dd>
              </div>
            </dl>
            {department.responseNote && (
              <p className="text-xs text-muted-ink pt-3 border-t border-hairline leading-relaxed">
                {department.responseNote}
              </p>
            )}
          </div>

          <div className="surface-card border border-hairline rounded-xl p-6 space-y-3">
            <h2 className="text-base font-semibold text-primary-ink flex items-center gap-2">
              <Globe className="w-4 h-4 text-muted-ink shrink-0" aria-hidden="true" />
              <span>Accessibility &amp; Languages</span>
            </h2>
            <p className="text-sm text-secondary-ink leading-relaxed">
              {department.accessibilityNote ||
                'ADA accommodations including ASL interpreters, CART captioning, and alternative document formats are available on request.'}
            </p>
            <p className="text-xs text-muted-ink leading-relaxed">
              {department.languagesNote || 'Live interpretation in 150+ languages by calling 311.'}
            </p>
            <button
              type="button"
              onClick={() => onOpenMC311('ADA / ASL / Translation Accommodation')}
              className="btn-civic-secondary w-full min-h-[44px] px-4 py-2 rounded-lg text-sm font-semibold cursor-pointer"
            >
              Request accommodation
            </button>
          </div>

          {relatedDepartments.length > 0 && (
            <div className="surface-card border border-hairline rounded-xl p-6 space-y-3">
              <h2 className="text-base font-semibold text-primary-ink">Related Departments</h2>
              <ul className="divide-y divide-[var(--border-hairline)]">
                {relatedDepartments.map((rel) => (
                  <li key={rel.id}>
                    <button
                      type="button"
                      onClick={() => onSelectDepartment(rel.id)}
                      className="w-full py-3 text-left flex items-center justify-between gap-3 hover:opacity-80 cursor-pointer min-h-[44px]"
                    >
                      <span className="text-sm font-medium text-primary-ink">
                        {rel.name}{' '}
                        <span className="font-mono-tabular text-xs text-muted-ink">
                          ({rel.abbreviation})
                        </span>
                      </span>
                      <ArrowRight className="w-4 h-4 text-muted-ink shrink-0" aria-hidden="true" />
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </aside>
      </div>

      {/* Previous / Next Department Pager */}
      <nav
        aria-label="Browse adjacent departments"
        className="surface-card border-t border-hairline"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
          {prevDept ? (
            <button
              type="button"
              onClick={() => onSelectDepartment(prevDept.id)}
              className="text-left surface-canvas border border-hairline hover:border-[var(--border-strong)] rounded-xl p-4 flex items-center gap-3 cursor-pointer min-h-[68px]"
            >
              <ArrowLeft className="w-5 h-5 text-muted-ink shrink-0" aria-hidden="true" />
              <div className="min-w-0">
                <p className="text-xs text-muted-ink">Previous department</p>
                <p className="text-sm font-semibold text-primary-ink truncate">{prevDept.name}</p>
              </div>
            </button>
          ) : (
            <div className="hidden sm:block" />
          )}

          {nextDept && (
            <button
              type="button"
              onClick={() => onSelectDepartment(nextDept.id)}
              className="text-right surface-canvas border border-hairline hover:border-[var(--border-strong)] rounded-xl p-4 flex items-center justify-end gap-3 cursor-pointer min-h-[68px]"
            >
              <div className="min-w-0">
                <p className="text-xs text-muted-ink">Next department</p>
                <p className="text-sm font-semibold text-primary-ink truncate">{nextDept.name}</p>
              </div>
              <ArrowRight className="w-5 h-5 text-muted-ink shrink-0" aria-hidden="true" />
            </button>
          )}
        </div>
      </nav>
    </div>
  );
}

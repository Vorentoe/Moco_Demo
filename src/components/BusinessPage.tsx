import { useEffect, useRef } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Briefcase,
  Building2,
  FileCheck2,
  MapPin,
  Phone,
  Users,
} from 'lucide-react';
import type { CountyService, LanguageCode } from '../types/county';
import type { CMSHubMedia, CMSPageHeroOverride } from '../types/cms';
import { COUNTY_MEDIA_MAP, resolveMediaImageSrc } from '../lib/countyMedia';
import { toolTranslator, translateToolText, type ToolText } from '../data/toolTranslations';
import { AccessibleImage } from './AccessibleImage';
import { DataText } from './DataText';
import { WixHeroEditButton } from './WixHeroEditButton';

interface BusinessPageProps {
  language: LanguageCode;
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

interface BusinessResource {
  /** Program names stay in English, as they appear on signs and forms. */
  name: string;
  meta: ToolText;
  desc: ToolText;
  actionLabel: ToolText;
  topic?: string;
  deptId?: string;
}

const BUSINESS_RESOURCES: BusinessResource[] = [
  {
    name: 'Montgomery County Business Center',
    meta: 'Free bilingual counseling · Permitting help',
    desc: 'One-stop help to launch, relocate, or navigate county regulations, zoning, and small business resources.',
    actionLabel: 'Request business counseling',
    topic: 'Small Business Support & Licensing',
  },
  {
    name: 'MOVE Grant Program',
    meta: 'Commercial lease incentive',
    desc: 'Helps qualifying businesses and nonprofits expanding or relocating into vacant Montgomery County office space offset startup rent costs.',
    actionLabel: 'Ask about MOVE grants',
    topic: 'Small Business Support & Licensing',
  },
  {
    name: 'Office of Procurement (Bids & Contracts)',
    meta: 'Open RFPs · Local Small Business Reserve (LSBRP)',
    desc: 'Register as a county vendor, browse open solicitations and contract awards, and check Local Small Business Reserve eligibility.',
    deptId: 'procurement',
    actionLabel: 'Open Procurement office',
  },
  {
    name: 'Business Innovation Network',
    meta: 'Incubators & coworking',
    desc: 'Subsidized lab, office, and mentoring facilities supporting technology, life sciences, and minority-owned startups.',
    actionLabel: 'Ask about incubators',
    topic: 'Small Business Support & Licensing',
  },
  {
    name: 'WorkSource Montgomery',
    meta: 'Hiring · Job fairs · Training',
    desc: 'Connects local employers with qualified talent and helps Montgomery County residents access free career coaching and job training.',
    actionLabel: 'Request workforce referral',
    topic: 'Employment & Application Help',
  },
  {
    name: 'Montgomery County Economic Development Corp. (MCEDC)',
    meta: 'Business retention & relocation',
    desc: 'Official public-private economic development partner assisting major employers, bioscience firms, and headquarters relocating to the county.',
    actionLabel: 'Connect with economic dev.',
    topic: 'Small Business Support & Licensing',
  },
];

export function BusinessPage({
  language,
  services,
  hubMedia,
  heroOverride,
  visualEditMode = false,
  onEditHero,
  onGoHome,
  onSelectService,
  onOpenDepartment,
  onOpenMC311,
}: BusinessPageProps) {
  const tr = toolTranslator(language);
  const headingRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
    headingRef.current?.focus();
  }, []);

  const businessServices = services.filter(
    (s) => s.category === 'business' || s.category === 'jobs',
  );

  const jumpTo = (id: string) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div className="surface-canvas">
      {/* Header Band */}
      <section
        className={`surface-card border-b border-hairline ${
          visualEditMode ? 'ring-2 ring-inset ring-sky-500/70' : ''
        }`}
      >
        <div className="page-shell pt-6 pb-10 lg:pt-8 lg:pb-12">
          {visualEditMode && (
            <WixHeroEditButton onClick={onEditHero} label="Edit Business & Jobs hero" />
          )}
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
              <span className="text-primary-ink font-medium">{tr('Businesses, Jobs & Bids')}</span>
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
            <div className="lg:col-span-7 flex flex-col justify-center">
              <p className="text-xs font-medium text-muted-ink">
                <DataText
                  language={language}
                  text={
                    heroOverride?.kicker?.trim() ||
                    'Business Center · Office of Procurement · Office of Human Resources'
                  }
                />
              </p>
              <h1
                ref={headingRef}
                tabIndex={-1}
                className="mt-2 font-display text-3xl sm:text-4xl lg:text-[2.75rem] font-semibold text-primary-ink leading-[1.12] tracking-tight focus:outline-none"
              >
                <DataText language={language} text={heroOverride?.title?.trim() || 'Businesses, Jobs & County Contracts'} />
              </h1>
              <p className="mt-3.5 text-base sm:text-lg text-secondary-ink leading-relaxed max-w-[60ch]">
                <DataText
                  language={language}
                  text={
                    heroOverride?.subtitle?.trim() ||
                    'Start or expand a business, apply for county grants, bid on open solicitations, or explore civil service careers in Montgomery County.'
                  }
                />
              </p>
            </div>

            <figure className="lg:col-span-5 flex flex-col">
              <div className="relative flex-1 min-h-[230px] sm:min-h-[260px] rounded-xl overflow-hidden border border-hairline">
                <AccessibleImage
                  src={resolveMediaImageSrc({
                    imageKey: hubMedia?.imageKey,
                    imageUrl: hubMedia?.imageUrl,
                    fallbackKey: 'businessMainstreet',
                  })}
                  alt={translateToolText(language, hubMedia?.imageAlt || COUNTY_MEDIA_MAP.businessMainstreet.defaultAlt)}
                  className="w-full h-full object-cover"
                  fallbackLabel={tr('Montgomery County Local Business Main Street')}
                />
              </div>
              <figcaption className="mt-2 text-xs text-muted-ink leading-snug">
                <DataText
                  language={language}
                  text={hubMedia?.caption || 'Small business licensing, commercial permits, and county procurement.'}
                />
              </figcaption>
            </figure>
          </div>

          {/* 4 Clear Audience Lanes */}
          <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              {
                icon: Building2,
                title: tr('Start or expand'),
                sub: tr('Zoning, licenses, Business Center & MOVE grants'),
                onClick: () => jumpTo('biz-resources'),
              },
              {
                icon: FileCheck2,
                title: tr('Bids & contracts'),
                sub: tr('Open solicitations & Local Small Business Reserve'),
                onClick: () => onOpenDepartment('procurement'),
              },
              {
                icon: Briefcase,
                title: tr('County jobs'),
                sub: tr('Careers, internships, benefits & ADA hiring help'),
                onClick: () => jumpTo('biz-jobs'),
              },
              {
                icon: Users,
                title: tr('Workforce help'),
                sub: tr('WorkSource Montgomery training & employer support'),
                onClick: () => onOpenMC311('Employment & Application Help'),
              },
            ].map((lane) => {
              const Icon = lane.icon;
              return (
                <button
                  key={lane.title}
                  type="button"
                  onClick={lane.onClick}
                  className="group text-left surface-canvas hover:surface-subtle border border-hairline rounded-xl p-5 flex items-start gap-3.5 transition-colors cursor-pointer"
                >
                  <div className="w-10 h-10 rounded-lg accent-soft-bg flex items-center justify-center shrink-0">
                    <Icon className="w-5 h-5" aria-hidden="true" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-base font-semibold text-primary-ink group-hover:underline underline-offset-4">
                      {lane.title}
                    </p>
                    <p className="text-xs text-secondary-ink mt-1 leading-snug">{lane.sub}</p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      <div className="page-shell py-12 lg:py-16 space-y-16">
        {/* Resources & Programs */}
        <section id="biz-resources" className="scroll-mt-24 space-y-6">
          <div className="max-w-2xl">
            <h2 className="font-display text-2xl sm:text-3xl font-semibold text-primary-ink">
              {tr('Business Support & Procurement Programs')}
            </h2>
            <p className="mt-2 text-base text-secondary-ink">
              {tr('Official county offices and partner programs featured on montgomerycountymd.gov/businesses.')}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {BUSINESS_RESOURCES.map((item) => (
              <article
                key={item.name}
                className="surface-card border border-hairline rounded-xl p-6 flex flex-col justify-between gap-4"
              >
                <div>
                  <p className="text-xs font-medium text-muted-ink">{tr(item.meta)}</p>
                  <h3 className="mt-1.5 text-lg font-semibold text-primary-ink leading-snug">
                    <span lang="en">{item.name}</span>
                  </h3>
                  <p className="mt-2 text-sm text-secondary-ink leading-relaxed">{tr(item.desc)}</p>
                </div>
                <div className="pt-3 border-t border-hairline">
                  <button
                    type="button"
                    onClick={() =>
                      item.deptId
                        ? onOpenDepartment(item.deptId)
                        : onOpenMC311(item.topic || 'Small Business Support & Licensing')
                    }
                    className="inline-flex items-center gap-1.5 text-sm font-semibold accent-text hover:underline underline-offset-4 cursor-pointer min-h-[36px]"
                  >
                    <span>{tr(item.actionLabel)}</span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* Permits, Licensing & County Jobs */}
        <section id="biz-jobs" className="scroll-mt-24 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-8 space-y-5">
            <h2 className="font-display text-2xl sm:text-3xl font-semibold text-primary-ink">
              {tr('Permits, Licensing & County Careers')}
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {businessServices.map((svc) => (
                <article
                  key={svc.id}
                  className="surface-card border border-hairline rounded-xl p-5 flex flex-col justify-between gap-4"
                >
                  <div>
                    <p className="text-xs font-medium text-muted-ink">
                      <DataText language={language} text={svc.categoryLabel} /> ·{' '}
                      <DataText language={language} text={svc.estimatedTime} />
                    </p>
                    <h3 className="mt-1.5 text-base font-semibold text-primary-ink">
                      <DataText language={language} text={svc.title} />
                    </h3>
                    <p className="mt-1.5 text-sm text-secondary-ink leading-relaxed">
                      <DataText language={language} text={svc.shortDesc} />
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onSelectService(svc)}
                    className="inline-flex items-center gap-1.5 text-sm font-semibold accent-text hover:underline underline-offset-4 self-start min-h-[36px] cursor-pointer"
                  >
                    <span>{tr('View steps & requirements')}</span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </button>
                </article>
              ))}
            </div>
          </div>

          <aside className="lg:col-span-4 space-y-5">
            <div className="surface-card border border-hairline rounded-xl p-6 space-y-3 text-sm text-secondary-ink">
              <h3 className="text-base font-semibold text-primary-ink">{tr('Direct Office Contacts')}</h3>
              <ul className="divide-y divide-[var(--border-hairline)]">
                <li className="py-3 first:pt-0 space-y-1">
                  <p className="font-semibold text-primary-ink">{tr('Office of Procurement')}</p>
                  <p className="flex items-center gap-1.5 tabular-nums text-xs">
                    <Phone className="w-3.5 h-3.5 text-muted-ink" aria-hidden="true" />
                    <span>240-777-9900</span>
                  </p>
                  <p className="flex items-start gap-1.5 text-xs text-muted-ink">
                    <MapPin className="w-3.5 h-3.5 shrink-0 mt-0.5" aria-hidden="true" />
                    <span>101 Monroe Street, 11th Floor, Rockville</span>
                  </p>
                </li>
                <li className="py-3 space-y-1">
                  <p className="font-semibold text-primary-ink">{tr('Office of Human Resources')}</p>
                  <p className="flex items-center gap-1.5 tabular-nums text-xs">
                    <Phone className="w-3.5 h-3.5 text-muted-ink" aria-hidden="true" />
                    <span>240-777-5000 · TTY 301-251-4850</span>
                  </p>
                  <button
                    type="button"
                    onClick={() => onOpenDepartment('ohr')}
                    className="text-xs font-semibold accent-text underline underline-offset-4 cursor-pointer"
                  >
                    {tr('Open OHR page')}
                  </button>
                </li>
                <li className="py-3 last:pb-0 space-y-1">
                  <p className="font-semibold text-primary-ink">{tr('Permitting Services (DPS)')}</p>
                  <p className="flex items-center gap-1.5 tabular-nums text-xs">
                    <Phone className="w-3.5 h-3.5 text-muted-ink" aria-hidden="true" />
                    <span>{tr('Dial 311 · 2425 Reedie Dr, Wheaton')}</span>
                  </p>
                  <button
                    type="button"
                    onClick={() => onOpenDepartment('dps')}
                    className="text-xs font-semibold accent-text underline underline-offset-4 cursor-pointer"
                  >
                    {tr('Open DPS page')}
                  </button>
                </li>
              </ul>
            </div>
          </aside>
        </section>
      </div>
    </div>
  );
}

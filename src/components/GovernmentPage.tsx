import { useEffect, useRef } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ExternalLink,
  MapPin,
  Phone,
  ShieldAlert,
} from 'lucide-react';
import { LEADERSHIP_OFFICES } from '../data/countyData';
import type { LanguageCode } from '../types/county';
import type { CMSHubMedia, CMSPageHeroOverride } from '../types/cms';
import { COUNTY_MEDIA_MAP, resolveMediaImageSrc } from '../lib/countyMedia';
import { toolTranslator, translateToolText, type ToolText } from '../data/toolTranslations';
import { AccessibleImage } from './AccessibleImage';
import { DataText } from './DataText';
import { WixHeroEditButton } from './WixHeroEditButton';

interface GovernmentPageProps {
  language: LanguageCode;
  hubMedia?: CMSHubMedia;
  heroOverride?: CMSPageHeroOverride;
  visualEditMode?: boolean;
  onEditHero?: () => void;
  onGoHome: () => void;
  onOpenDepartment: (id: string) => void;
  onOpenMC311: (topic?: string) => void;
  onOpenNewsEvents: (tab?: 'all' | 'news' | 'events') => void;
}

const TRANSPARENCY_TOOLS: {
  title: ToolText;
  meta: ToolText;
  desc: ToolText;
  url?: string;
  deptId?: string;
  topic?: string;
}[] = [
  {
    title: 'Find my Councilmember',
    meta: 'Official district lookup map',
    desc: 'Enter your street address to look up your district and at-large Montgomery County Councilmembers.',
    url: 'https://mcgov-gis.maps.arcgis.com/apps/instant/lookup/index.html?appid=b57d3f11b2b847c5a7342e73f5079e98',
  },
  {
    title: 'Legislation & Resolutions',
    meta: 'Council bill search',
    desc: 'Search pending bills, enacted laws, zoning text amendments, and public hearing records.',
    url: 'https://apps.montgomerycountymd.gov/ccllims/',
  },
  {
    title: 'Open Budget',
    meta: 'Operating & capital budgets',
    desc: 'Explore how county tax dollars are allocated across schools, transit, public safety, and health.',
    deptId: 'omb',
  },
  {
    title: 'dataMontgomery & CountyStat',
    meta: 'Open public datasets & performance',
    desc: 'Download open datasets on MC311 response times, transit ridership, safety, and county performance metrics.',
    deptId: 'tebs',
  },
  {
    title: 'Boards, Committees & Commissions',
    meta: 'Volunteer civic seats',
    desc: 'Serve on local advisory boards shaping parks, housing, disability policy, transportation, and libraries.',
    topic: 'General County Question',
  },
  {
    title: 'Report Fraud, Waste or Abuse (OIG)',
    meta: 'Independent hotline · 240-777-7644',
    desc: 'Submit tips involving county funds, programs, or contracts to the Office of the Inspector General.',
    deptId: 'oig',
  },
];

/** Center names stay in English, as they appear on signs. */
const REGIONAL_CENTERS = [
  {
    name: 'Bethesda-Chevy Chase',
    address: '4805 Edgemoor Lane, Bethesda, MD 20814',
    phone: '240-777-8200',
  },
  {
    name: 'East County',
    address: '3300 Briggs Chaney Road, Silver Spring, MD 20904',
    phone: '240-777-8414',
  },
  {
    name: 'Mid-County (Wheaton)',
    address: '2425 Reedie Drive, 2nd Floor, Wheaton, MD 20902',
    phone: '240-777-8101',
  },
  {
    name: 'Silver Spring',
    address: 'One Veterans Place, Silver Spring, MD 20910',
    phone: '240-777-5301',
  },
  {
    name: 'Sidney Kramer Upcounty (Germantown)',
    address: '12900 Middlebrook Road, Germantown, MD 20874',
    phone: '240-777-8040',
  },
];

const PARTNER_AGENCIES: {
  name: ToolText;
  /** City names stay as they are. */
  note: ToolText | { name: string };
  desc: ToolText;
  deptId?: string;
}[] = [
  {
    name: 'Montgomery County Public Schools (MCPS)',
    note: 'Independent school system · 240-740-3000',
    desc: 'Student enrollment, school calendars, bus routes, and Board of Education meetings are managed separately by MCPS.',
  },
  {
    name: 'Courts & Judicial Services',
    note: 'District & Circuit Courts · State Judiciary',
    desc: 'Court dates, jury duty, traffic trials, and case lookups operate under the Maryland Judiciary (50 Maryland Ave, Rockville).',
  },
  {
    name: "State's Attorney's Office",
    note: 'Independent elected office · 240-777-7300',
    desc: 'Prosecution of criminal offenses and Victim & Witness Services.',
    deptId: 'sao',
  },
  {
    name: "Sheriff's Office",
    note: 'Independent elected office · 240-777-7000',
    desc: 'Court security, domestic violence protective orders (24/7: 240-777-7016), warrants, and court-ordered evictions.',
    deptId: 'sheriff',
  },
  {
    name: 'Incorporated Municipalities',
    note: { name: 'Rockville · Gaithersburg · Takoma Park' },
    desc: 'Residents inside incorporated cities may have city-run trash pickup, police, permitting, or landlord-tenant rules.',
  },
];

export function GovernmentPage({
  language,
  hubMedia,
  heroOverride,
  visualEditMode = false,
  onEditHero,
  onGoHome,
  onOpenDepartment,
  onOpenMC311,
  onOpenNewsEvents,
}: GovernmentPageProps) {
  const tr = toolTranslator(language);
  const headingRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
    headingRef.current?.focus();
  }, []);

  const [beforeEmail, afterEmail] = tr(
    'Contact ADA Title II Compliance at 240-777-6197 (TTY 301-251-4850) or {email}.',
  ).split('{email}');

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
            <WixHeroEditButton onClick={onEditHero} label="Edit Government hero" />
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
              <span className="text-primary-ink font-medium">{tr('Government & Transparency')}</span>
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

          <div className="mt-5 grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
            <div className="lg:col-span-7 flex flex-col justify-center">
              <p className="text-xs font-medium text-muted-ink">
                <DataText
                  language={language}
                  text={
                    heroOverride?.kicker?.trim() ||
                    'Executive · County Council · Concejo del Condado · Open Data'
                  }
                />
              </p>
              <h1
                ref={headingRef}
                tabIndex={-1}
                className="mt-2 font-display text-3xl sm:text-4xl lg:text-[2.75rem] font-semibold text-primary-ink leading-[1.12] tracking-tight focus:outline-none"
              >
                <DataText
                  language={language}
                  text={heroOverride?.title?.trim() || 'Government, Council & Transparency'}
                />
              </h1>
              <p className="mt-3.5 text-base sm:text-lg text-secondary-ink leading-relaxed max-w-[60ch]">
                <DataText
                  language={language}
                  text={
                    heroOverride?.subtitle?.trim() ||
                    'Look up your Councilmember, track legislation and Open Budget data, report fraud or waste, visit a Regional Services Center, or participate in accessible public hearings.'
                  }
                />
              </p>
              <div className="mt-6 flex flex-wrap gap-2">
                {[
                  { label: tr('Leadership'), id: 'gov-leadership' },
                  { label: tr('Council & Open Data'), id: 'gov-tools' },
                  { label: tr('Regional Centers'), id: 'gov-centers' },
                  { label: tr('Schools & Courts'), id: 'gov-partners' },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => jumpTo(tab.id)}
                    className="min-h-[40px] px-4 py-2 rounded-lg text-sm font-medium surface-subtle border border-hairline text-primary-ink hover:opacity-85 cursor-pointer whitespace-nowrap"
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>

            <figure className="lg:col-span-5 flex flex-col">
              <div className="flex-1 min-h-[220px] rounded-xl overflow-hidden border border-hairline">
                <AccessibleImage
                  src={resolveMediaImageSrc({
                    imageKey: hubMedia?.imageKey,
                    imageUrl: hubMedia?.imageUrl,
                    fallbackKey: 'councilTownhall',
                  })}
                  alt={translateToolText(
                    language,
                    hubMedia?.imageAlt || COUNTY_MEDIA_MAP.councilTownhall.defaultAlt,
                  )}
                  className="w-full h-full object-cover"
                  fallbackLabel={tr('Montgomery County Public Hearing Hall')}
                />
              </div>
              <figcaption className="mt-2 text-xs text-muted-ink leading-snug">
                <DataText
                  language={language}
                  text={
                    hubMedia?.caption ||
                    'County Executive, County Council hearings, open budgets, and 28 departments.'
                  }
                />
              </figcaption>
            </figure>
          </div>
        </div>
      </section>

      <div className="page-shell py-12 lg:py-16 space-y-16">
        {/* Elected Leadership */}
        <section id="gov-leadership" className="scroll-mt-24 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <h2 className="font-display text-2xl sm:text-3xl font-semibold text-primary-ink">
              {tr('Branches & Leadership Offices')}
            </h2>
            <button
              type="button"
              onClick={() => onOpenNewsEvents('events')}
              className="text-sm font-semibold accent-text underline underline-offset-4 cursor-pointer self-start sm:self-end"
            >
              {tr('View upcoming public hearings')}
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {LEADERSHIP_OFFICES.map((office) => (
              <article
                key={office.id}
                className="surface-card border border-hairline rounded-xl p-6 space-y-2"
              >
                <h3 className="text-lg font-semibold text-primary-ink">
                  <DataText language={language} text={office.role} />
                </h3>
                <p className="text-sm text-secondary-ink leading-relaxed">
                  <DataText language={language} text={office.summary} />
                </p>
                <p className="text-xs text-muted-ink tabular-nums pt-1">
                  {office.address} · {office.phone}
                </p>
              </article>
            ))}
          </div>
        </section>

        {/* Civic Tools & Transparency */}
        <section id="gov-tools" className="scroll-mt-24 space-y-5">
          <div className="max-w-2xl">
            <h2 className="font-display text-2xl sm:text-3xl font-semibold text-primary-ink">
              {tr('Council Tools, Open Data & Oversight')}
            </h2>
            <p className="mt-2 text-base text-secondary-ink">
              {tr('Direct links to the core civic lookup and transparency tools from montgomerycountymd.gov.')}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {TRANSPARENCY_TOOLS.map((tool) => (
              <article
                key={tool.title}
                className="surface-card border border-hairline rounded-xl p-6 flex flex-col justify-between gap-4"
              >
                <div>
                  <p className="text-xs font-medium text-muted-ink">{tr(tool.meta)}</p>
                  <h3 className="mt-1.5 text-lg font-semibold text-primary-ink leading-snug">
                    {tr(tool.title)}
                  </h3>
                  <p className="mt-2 text-sm text-secondary-ink leading-relaxed">{tr(tool.desc)}</p>
                </div>
                <div className="pt-3 border-t border-hairline">
                  {tool.url ? (
                    <a
                      href={tool.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-sm font-semibold accent-text hover:underline underline-offset-4 min-h-[36px]"
                    >
                      <span>{tr('Open official tool')}</span>
                      <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                    </a>
                  ) : tool.deptId ? (
                    <button
                      type="button"
                      onClick={() => onOpenDepartment(tool.deptId!)}
                      className="inline-flex items-center gap-1.5 text-sm font-semibold accent-text hover:underline underline-offset-4 cursor-pointer min-h-[36px]"
                    >
                      <span>{tr('Open office page')}</span>
                      <ArrowRight className="w-4 h-4" aria-hidden="true" />
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => onOpenMC311(tool.topic)}
                      className="inline-flex items-center gap-1.5 text-sm font-semibold accent-text hover:underline underline-offset-4 cursor-pointer min-h-[36px]"
                    >
                      <span>{tr('How to ask about this')}</span>
                      <ArrowRight className="w-4 h-4" aria-hidden="true" />
                    </button>
                  )}
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* Regional Services Centers */}
        <section id="gov-centers" className="scroll-mt-24 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <h2 className="font-display text-2xl sm:text-3xl font-semibold text-primary-ink">
                {tr('Five Regional Services Centers')}
              </h2>
              <p className="mt-1.5 text-sm text-secondary-ink">
                {tr('Neighborhood county offices open weekdays 8:30 AM – 5:00 PM.')}
              </p>
            </div>
            <button
              type="button"
              onClick={() => onOpenDepartment('regional-centers')}
              className="text-sm font-semibold accent-text underline underline-offset-4 cursor-pointer self-start sm:self-end"
            >
              {tr('View full Regional Centers page')}
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {REGIONAL_CENTERS.map((rc) => (
              <article
                key={rc.name}
                className="surface-card border border-hairline rounded-xl p-5 space-y-1.5"
              >
                <h3 className="text-base font-semibold text-primary-ink">
                  <span lang="en">{rc.name}</span>
                </h3>
                <p className="text-sm text-secondary-ink flex items-start gap-2">
                  <MapPin className="w-4 h-4 text-muted-ink shrink-0 mt-0.5" aria-hidden="true" />
                  <span>{rc.address}</span>
                </p>
                <p className="text-xs text-muted-ink flex items-center gap-2 tabular-nums">
                  <Phone className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <a
                    href={`tel:${rc.phone.replace(/[^0-9]/g, '')}`}
                    className="hover:underline underline-offset-4"
                  >
                    {rc.phone}
                  </a>
                </p>
              </article>
            ))}
          </div>
        </section>

        {/* County vs. Separate Agencies */}
        <section id="gov-partners" className="scroll-mt-24 space-y-5">
          <div className="max-w-2xl">
            <h2 className="font-display text-2xl sm:text-3xl font-semibold text-primary-ink">
              {tr('Independent Offices, Schools, Courts & Cities')}
            </h2>
            <p className="mt-1.5 text-sm text-secondary-ink">
              {tr(
                'Some commonly searched services are run separately from Montgomery County Executive departments. Here is where to go directly.',
              )}
            </p>
          </div>
          <div className="surface-card border border-hairline rounded-xl divide-y divide-[var(--border-hairline)] overflow-hidden">
            {PARTNER_AGENCIES.map((agency) => (
              <div
                key={agency.name}
                className="p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div>
                  <p className="text-xs font-medium text-muted-ink">
                    {typeof agency.note === 'string' ? tr(agency.note) : agency.note.name}
                  </p>
                  <h3 className="mt-1 text-base font-semibold text-primary-ink">{tr(agency.name)}</h3>
                  <p className="mt-1 text-sm text-secondary-ink max-w-2xl">{tr(agency.desc)}</p>
                </div>
                {agency.deptId && (
                  <button
                    type="button"
                    onClick={() => onOpenDepartment(agency.deptId!)}
                    className="btn-civic-secondary min-h-[42px] px-4 py-2 rounded-lg text-sm font-semibold whitespace-nowrap shrink-0 self-start sm:self-center cursor-pointer"
                  >
                    {tr('Open office page')}
                  </button>
                )}
              </div>
            ))}
          </div>

          <div className="surface-subtle border border-hairline rounded-xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <ShieldAlert className="w-5 h-5 text-muted-ink shrink-0 mt-0.5" aria-hidden="true" />
              <p className="min-w-0 text-sm text-secondary-ink">
                <strong className="text-primary-ink">
                  {tr('Need a digital accessibility fix or ASL/CART?')}
                </strong>{' '}
                {beforeEmail}
                <a
                  href="mailto:adacompliance@montgomerycountymd.gov"
                  className="underline font-semibold accent-text break-words"
                >
                  adacompliance@montgomerycountymd.gov
                </a>
                {afterEmail}
              </p>
            </div>
            <button
              type="button"
              onClick={() => onOpenMC311('ADA / ASL / Translation Accommodation')}
              className="btn-civic-primary min-h-[42px] px-4 py-2 rounded-lg text-sm font-semibold whitespace-nowrap shrink-0 cursor-pointer"
            >
              {tr('Request accommodation')}
            </button>
          </div>
        </section>
      </div>
    </div>
  );
}

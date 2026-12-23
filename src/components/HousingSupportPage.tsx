import { useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Clock,
  ExternalLink,
  FileText,
  Home,
  MapPin,
  Phone,
  RotateCcw,
  Search,
} from 'lucide-react';

import type { CMSHubMedia, CMSPageHeroOverride } from '../types/cms';
import type { LanguageCode } from '../types/county';
import { toolTranslator, translateToolText, type ToolText } from '../data/toolTranslations';
import { checkRent, RENT_CAP_PCT, VOLUNTARY_PCT } from '../utils/rentCheck';
import { useLandOnSection, type PageSection } from '../lib/useLandOnSection';
import { COUNTY_MEDIA_MAP, resolveMediaImageSrc } from '../lib/countyMedia';
import { AccessibleImage } from './AccessibleImage';
import { DataText } from './DataText';
import { WixHeroEditButton } from './WixHeroEditButton';

interface HousingSupportPageProps {
  language: LanguageCode;
  section?: PageSection | null;
  hubMedia?: CMSHubMedia;
  heroOverride?: CMSPageHeroOverride;
  visualEditMode?: boolean;
  onEditHero?: () => void;
  onGoHome: () => void;
  onOpenMC311: (topic?: string) => void;
  onOpenDepartment: (id: string) => void;
}

type IssueType = 'repairs' | 'rent' | 'deposit' | 'eviction' | 'discrimination';
type Municipality = 'county' | 'rockville' | 'gaithersburg' | 'takoma';
type PropertyType = 'apartment' | 'house';

interface RoutingStep {
  title: ToolText;
  /** Office names stay in English, as they appear on signs and letters. */
  office: ToolText | { name: string };
  why: ToolText;
  contact: ToolText | { name: string };
  mc311Topic?: string;
}

const TENANT_TOPIC = 'Tenant Rights or Code Inspection';
const EVICTION_TOPIC = 'Eviction or Emergency Rent Help';
const DHCA_VISIT = { name: '1401 Rockville Pike, 4th Floor · 240-777-0311' };
const CALL_311 = { name: '311 · 240-777-0311' };

/** Official pages behind the eviction steps, checked Dec 23, 2026. */
const HOUSING_STABILIZATION_URL =
  'https://www.montgomerycountymd.gov/department-health-human-services/about-us/services-end-prevent-homelessness/housing-stabilization-services';
const COURT_HOUSING_GUIDE_URL = 'https://www.mdcourts.gov/legalhelp/housing';

const EVICTION_STEPS: { title: ToolText; text: ToolText }[] = [
  {
    title: 'Call the county',
    text: 'Call 311 on weekdays, 7 AM to 7 PM, and say you are facing eviction. If you have a court judgment or a sheriff’s notice, you can also call Housing Stabilization Services at 240-777-4550 and leave a message. Phones close on county holidays.',
  },
  {
    title: 'Ask for a free lawyer',
    text: 'Call 211 and ask for Access to Counsel in Evictions, for tenants with lower incomes. You can also call the Maryland Court Help Center at 410-260-1392 on weekdays.',
  },
  { title: 'Go to your court date', text: 'If you miss it, the judge can rule against you.' },
  {
    title: 'Ask if paying can stop the eviction',
    text: 'If the case is only about unpaid rent, paying the full amount the court set, plus court costs, before the eviction usually stops it. This may not apply if you had three or more judgments in the past 12 months.',
  },
];

const EVICTION_PAPERS: ToolText[] = [
  'Photo ID for every adult',
  'Your lease',
  'Court papers or the sheriff’s notice',
  'Income and bank statements for the last 30 days',
  'A record of rent paid and owed, from your landlord',
];

const ANY_HOUR_LINES: { phone: string; text: ToolText }[] = [
  { phone: '211', text: '211 Maryland: find rent help and eviction legal help' },
  {
    phone: '240-777-4000',
    text: 'County Crisis Center: if you are about to lose your home. It does not pay rent. Walk in at 1301 Piccard Drive, Rockville.',
  },
  { phone: '240-907-2688', text: 'Homeless Information Line: shelter information' },
];

/** Turns the phone numbers in a sentence into links, so they can be tapped on a phone. */
function withPhoneLinks(text: string) {
  return text.split(/(\b\d{3}-\d{3}-\d{4}\b|\b[23]11\b)/).map((part, i) =>
    i % 2 ? (
      <a
        key={i}
        href={`tel:${part.replace(/-/g, '')}`}
        className="font-semibold accent-text underline underline-offset-4 whitespace-nowrap"
      >
        {part}
      </a>
    ) : (
      part
    ),
  );
}

function getComplaintSteps(
  issue: IssueType,
  municipality: Municipality,
  propertyType: PropertyType,
  toldLandlord: boolean,
): RoutingStep[] {
  if (issue === 'eviction') {
    return [
      {
        title: 'Call right away',
        office: '311 and Housing Stabilization Services',
        why: 'Say you are facing eviction and ask about emergency rent help. At night, on weekends and on holidays, call 211.',
        contact: { name: '311 · 240-777-0311 · 240-777-4550' },
        mc311Topic: EVICTION_TOPIC,
      },
      {
        title: 'Check your lease and court notice',
        office: { name: 'DHCA Landlord-Tenant Affairs' },
        why: 'Check that you got proper written notice, and learn your rights before your court date.',
        contact: DHCA_VISIT,
        mc311Topic: TENANT_TOPIC,
      },
    ];
  }

  if (issue === 'repairs') {
    const steps: RoutingStep[] = [];
    if (!toldLandlord) {
      steps.push({
        title: 'Tell your landlord in writing first',
        office: 'Written repair notice (keep a copy)',
        why: 'Send a dated email or letter that describes the problem. If you have no heat or a safety hazard, skip to the next step.',
        contact: 'Keep photos, dates, and messages',
      });
    }
    if (municipality === 'rockville') {
      steps.push({
        title: 'File with your city',
        office: { name: 'City of Rockville Inspection Services' },
        why: 'Rockville does its own housing inspections inside city limits.',
        contact: { name: '240-314-8240 · rockvillemd.gov' },
      });
    } else if (municipality === 'gaithersburg') {
      steps.push({
        title: 'File with your city',
        office: { name: 'City of Gaithersburg Neighborhood Services' },
        why: 'Gaithersburg enforces its own rental standards inside city limits.',
        contact: { name: '301-258-6340 · gaithersburgmd.gov' },
      });
    } else if (municipality === 'takoma') {
      steps.push({
        title: 'File with your city',
        office: { name: 'City of Takoma Park Housing & Community Development' },
        why: 'Takoma Park manages its own rental licensing and housing inspections.',
        contact: { name: '301-891-7119 · takomaparkmd.gov' },
      });
    } else {
      steps.push({
        title: 'Request a county inspection',
        office: { name: 'DHCA Housing Code Enforcement' },
        why: 'County inspectors check heat, mold, pests, leaks, smoke alarms, and structural safety.',
        contact: CALL_311,
        mc311Topic: TENANT_TOPIC,
      });
    }
    if (propertyType === 'apartment') {
      steps.push({
        title: 'If it is still not fixed',
        office: 'Check the Troubled or At-Risk Properties Report',
        why: 'Properties on this county list cannot raise rent until violations are cleared.',
        contact: 'Ask 311 about your building',
      });
    }
    return steps;
  }

  if (issue === 'rent') {
    return [
      {
        title: 'Check your increase against the cap',
        office: { name: 'DHCA Office of Rent Stabilization' },
        why: 'Most licensed rentals at least 23 years old are capped at {cap}% through June 30, 2027. For newer or exempt homes, the voluntary guideline is {guideline}%.',
        contact: CALL_311,
        mc311Topic: TENANT_TOPIC,
      },
      municipality === 'takoma'
        ? {
            title: 'Check Takoma Park’s rent rules',
            office: { name: 'City of Takoma Park Rent Stabilization' },
            why: 'Takoma Park runs its own rent stabilization program.',
            contact: { name: '301-891-7119' },
          }
        : {
            title: 'Ask for a written review if it is too high',
            office: { name: 'DHCA Landlord-Tenant Affairs' },
            why: 'Bring your lease and the written rent increase notice.',
            contact: DHCA_VISIT,
            mc311Topic: TENANT_TOPIC,
          },
    ];
  }

  if (issue === 'deposit') {
    return [
      {
        title: 'Start free mediation',
        office: { name: 'DHCA Office of Landlord-Tenant Affairs' },
        why: 'Handles deposit returns, lease disputes, unlawful fees, and renewal notices at no cost.',
        contact: CALL_311,
        mc311Topic: TENANT_TOPIC,
      },
      {
        title: 'Gather key paperwork',
        office: 'Your complaint packet',
        why: 'Keep your signed lease, move-in and move-out photos, deposit receipts, and written notices.',
        contact: DHCA_VISIT,
      },
    ];
  }

  return [
    {
      title: 'Report housing discrimination',
      office: { name: 'Montgomery County Office of Human Rights' },
      why: 'Investigates discrimination based on race, income source (such as vouchers), family status, or disability, and refusals to make reasonable accommodations.',
      contact: { name: '240-777-8450 · TTY 301-251-4850' },
    },
    {
      title: 'Ask for accessibility or language help',
      office: { name: 'ADA Title II Compliance / MC311' },
      why: 'Ask for an interpreter, Braille, large print, or a relay call.',
      contact: { name: '240-777-6197 · 311' },
      mc311Topic: 'ADA / ASL / Translation Accommodation',
    },
  ];
}

export function HousingSupportPage({
  language,
  section,
  hubMedia,
  heroOverride,
  visualEditMode = false,
  onEditHero,
  onGoHome,
  onOpenMC311,
  onOpenDepartment,
}: HousingSupportPageProps) {
  const headingRef = useRef<HTMLHeadingElement>(null);
  const tr = toolTranslator(language);
  const rates = { cap: RENT_CAP_PCT, guideline: VOLUNTARY_PCT };
  const nameOrText = (value: ToolText | { name: string }) => (typeof value === 'string' ? tr(value) : value.name);

  // Complaint finder wizard state
  const [wizardOpen, setWizardOpen] = useState(false);
  const [issue, setIssue] = useState<IssueType>('repairs');
  const [municipality, setMunicipality] = useState<Municipality>('county');
  const [propertyType, setPropertyType] = useState<PropertyType>('apartment');
  const [toldLandlord, setToldLandlord] = useState(false);
  const [wizardDone, setWizardDone] = useState(false);

  // Rent stabilization calculator state
  const [currentRent, setCurrentRent] = useState('');
  const [proposedRent, setProposedRent] = useState('');
  const [isStabilized, setIsStabilized] = useState<'yes' | 'no' | 'unsure' | null>(null);

  useLandOnSection(section, headingRef);

  const complaintResults = useMemo(
    () => getComplaintSteps(issue, municipality, propertyType, toldLandlord),
    [issue, municipality, propertyType, toldLandlord],
  );

  const rentCheck = checkRent(currentRent, proposedRent);
  const dollars = (amount: number) =>
    new Intl.NumberFormat(language, { style: 'currency', currency: 'USD', currencyDisplay: 'narrowSymbol' }).format(amount);

  const jumpTo = (id: string) => {
    const el = document.getElementById(id);
    if (!el) return;
    el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    const heading = el.querySelector<HTMLElement>('h2');
    heading?.setAttribute('tabindex', '-1');
    heading?.focus({ preventScroll: true });
  };

  return (
    <div className="surface-canvas">
      {/* Hero Band */}
      <section
        className={`border-b border-hairline ${
          visualEditMode ? 'ring-2 ring-inset ring-white/80' : ''
        }`}
        style={{
          backgroundColor: 'var(--accent-primary)',
          color: 'var(--accent-primary-fg)',
        }}
      >
        <div className="page-shell pt-6 pb-12 lg:pt-8 lg:pb-14">
          {visualEditMode && (
            <WixHeroEditButton onClick={onEditHero} inverted label="Edit Housing hero" />
          )}
          <nav
            aria-label={tr('Breadcrumb')}
            className="flex flex-wrap items-center gap-2 text-xs sm:text-sm opacity-90"
          >
            <button
              type="button"
              onClick={onGoHome}
              className="hover:underline underline-offset-4 cursor-pointer min-h-[36px] inline-flex items-center"
            >
              {tr('Home')}
            </button>
            <span aria-hidden="true">/</span>
            <span className="font-semibold">{tr('Housing Support')}</span>
          </nav>

          <button
            type="button"
            onClick={onGoHome}
            className="mt-1 inline-flex items-center gap-2 text-sm font-medium hover:underline underline-offset-4 min-h-[36px] opacity-90 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>{tr('Back to home')}</span>
          </button>

          <div className="mt-4 grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
            <div className="lg:col-span-7 flex flex-col justify-between gap-5">
              <div>
                {heroOverride?.kicker?.trim() && (
                  <p className="text-xs font-semibold uppercase tracking-wide opacity-85 mb-2">
                    {heroOverride.kicker.trim()}
                  </p>
                )}
                <h1
                  ref={headingRef}
                  tabIndex={-1}
                  className="font-display text-3xl sm:text-4xl lg:text-[2.85rem] font-semibold leading-[1.12] tracking-tight focus:outline-none"
                >
                  {heroOverride?.title?.trim() || tr('Housing help')}
                </h1>
                <p className="mt-3 text-base sm:text-lg opacity-90 leading-relaxed max-w-[56ch]">
                  {heroOverride?.subtitle?.trim() ||
                    tr(
                      'Two county departments share this work: Housing and Community Affairs (DHCA) and Health and Human Services (HHS). Pick what is happening and we point you to the right office.',
                    )}
                </p>
              </div>

              {/* Urgent Eviction / Shutoff Callout */}
              <aside
                className="rounded-xl border border-white/30 bg-black/25 p-5 space-y-2"
              >
                <h2 className="flex items-center gap-2 text-base font-semibold">
                  <AlertTriangle className="w-5 h-5 shrink-0" aria-hidden="true" />
                  <span>{tr('Eviction notice or utility shutoff?')}</span>
                </h2>
                <p className="text-base leading-relaxed">
                  {tr('Call 311 or 240-777-0311, weekdays 7 AM to 7 PM. At any other time, call 211.')}
                </p>
                <div className="pt-1 flex flex-wrap gap-x-4 gap-y-1 text-base font-semibold">
                  <button
                    type="button"
                    onClick={() => jumpTo('eviction')}
                    className="min-h-[44px] text-left underline underline-offset-4 cursor-pointer"
                  >
                    {tr('See what to do about an eviction')}
                  </button>
                  <button
                    type="button"
                    onClick={() => onOpenDepartment('dhhs')}
                    className="min-h-[44px] text-left underline underline-offset-4 cursor-pointer"
                  >
                    {tr('Health and Human Services office')}
                  </button>
                </div>
              </aside>
            </div>

            <figure className="lg:col-span-5 flex flex-col">
              <div className="relative flex-1 min-h-[240px] sm:min-h-[280px] rounded-xl overflow-hidden border border-white/25">
                <AccessibleImage
                  src={resolveMediaImageSrc({
                    imageKey: hubMedia?.imageKey,
                    imageUrl: hubMedia?.imageUrl,
                    fallbackKey: 'housingNeighborhood',
                  })}
                  alt={translateToolText(language, hubMedia?.imageAlt || COUNTY_MEDIA_MAP.housingNeighborhood.defaultAlt)}
                  className="w-full h-full object-cover"
                  fallbackLabel={tr('Montgomery County Residential Neighborhood')}
                />
              </div>
              <figcaption className="mt-2 text-xs opacity-85 leading-snug">
                <DataText
                  language={language}
                  text={hubMedia?.caption || 'Tenant protections, MPDU affordable housing, and residential permitting.'}
                />
              </figcaption>
            </figure>
          </div>

          {/* 4 Quick-Triage Cards */}
          <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
            {[
              {
                icon: AlertTriangle,
                title: tr('I can’t pay rent'),
                desc: tr('What to do first and who to call.'),
                onClick: () => jumpTo('eviction'),
              },
              {
                icon: Home,
                title: tr('Problem with my landlord'),
                desc: tr('Rent increases, deposits, leases, evictions.'),
                onClick: () => {
                  setIssue('deposit');
                  setWizardOpen(true);
                  setWizardDone(false);
                  jumpTo('complaint');
                },
              },
              {
                icon: Search,
                title: tr('I need an affordable place'),
                desc: tr('Income-restricted and rent-stabilized homes.'),
                onClick: () => jumpTo('find'),
              },
              {
                icon: FileText,
                title: tr('Repairs or code problems'),
                desc: tr('Find where to file, in the county or your city.'),
                onClick: () => {
                  setIssue('repairs');
                  setWizardOpen(true);
                  setWizardDone(false);
                  jumpTo('complaint');
                },
              },
            ].map((tile) => {
              const Icon = tile.icon;
              return (
                <button
                  key={tile.title}
                  type="button"
                  onClick={tile.onClick}
                  className="text-left surface-card text-primary-ink border border-hairline rounded-xl p-4 sm:p-5 flex items-start gap-3.5 hover:opacity-95 transition-opacity cursor-pointer min-h-[92px]"
                >
                  <div className="w-10 h-10 rounded-lg accent-soft-bg flex items-center justify-center shrink-0">
                    <Icon className="w-5 h-5" aria-hidden="true" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm sm:text-base font-semibold leading-snug">{tile.title}</p>
                    <p className="mt-1 text-xs sm:text-sm text-secondary-ink leading-snug">
                      {tile.desc}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      <div className="page-shell py-12 lg:py-16 space-y-16">
        {/* Eviction and rent emergencies */}
        <section id="eviction" className="scroll-mt-24">
          <p className="text-sm text-muted-ink">{tr('Eviction and rent emergencies')}</p>
          <h2 className="mt-1 font-display text-2xl sm:text-3xl font-semibold text-primary-ink">
            {tr('Facing eviction or can’t pay rent? Do this first')}
          </h2>
          <p className="mt-3 text-base text-secondary-ink leading-relaxed max-w-[65ch]">
            {tr('A landlord cannot evict you without a court order, and a sheriff or constable must be there.')}
          </p>
          <div className="mt-6 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
            <ol className="lg:col-span-7 space-y-6">
              {EVICTION_STEPS.map((step, i) => (
                <li key={step.title} className="flex gap-4">
                  <span
                    aria-hidden="true"
                    className="w-8 h-8 shrink-0 rounded-full btn-civic-primary flex items-center justify-center text-base font-semibold"
                  >
                    {i + 1}
                  </span>
                  <div>
                    <h3 className="text-lg font-semibold text-primary-ink">{tr(step.title)}</h3>
                    <p className="mt-1 text-base text-secondary-ink leading-relaxed">{withPhoneLinks(tr(step.text))}</p>
                  </div>
                </li>
              ))}
            </ol>
            <div className="lg:col-span-5 space-y-6">
              <div className="surface-card border border-[var(--border-strong)] rounded-xl p-6">
                <h3 className="text-lg font-semibold text-primary-ink">{tr('Nights, weekends and holidays')}</h3>
                <p className="mt-1 text-base text-secondary-ink">{tr('These lines answer at any hour.')}</p>
                <ul className="mt-4 space-y-4">
                  {ANY_HOUR_LINES.map((line) => (
                    <li key={line.phone}>
                      <a
                        href={`tel:${line.phone.replace(/-/g, '')}`}
                        className="btn-civic-secondary min-h-[44px] px-4 rounded-lg text-base font-semibold inline-flex items-center gap-2 tabular-nums"
                      >
                        <Phone className="w-4 h-4" aria-hidden="true" />
                        {line.phone}
                      </a>
                      <p className="mt-1.5 text-base text-secondary-ink leading-relaxed">{tr(line.text)}</p>
                    </li>
                  ))}
                </ul>
                <p className="mt-4 text-base font-semibold text-primary-ink">{tr('In danger right now? Call 911.')}</p>
              </div>
              <div>
                <h3 className="text-lg font-semibold text-primary-ink">{tr('Have these ready')}</h3>
                <ul className="mt-2 list-disc pl-5 space-y-1 text-base text-secondary-ink">
                  {EVICTION_PAPERS.map((paper) => (
                    <li key={paper}>{tr(paper)}</li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
          <div className="mt-6 flex flex-wrap gap-x-6 gap-y-2">
            {(
              [
                [HOUSING_STABILIZATION_URL, 'County eviction help and who qualifies'],
                [COURT_HOUSING_GUIDE_URL, 'Maryland courts: tenant and eviction guide'],
              ] as const
            ).map(([href, label]) => (
              <a
                key={href}
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                className="min-h-[44px] inline-flex items-center gap-2 text-base font-semibold accent-text underline underline-offset-4"
              >
                <span>{tr(label)}</span>
                <ExternalLink className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span className="sr-only">{tr('(opens in a new tab)')}</span>
              </a>
            ))}
          </div>
          <p className="mt-2 text-sm text-muted-ink">{tr('Not legal advice.')}</p>
        </section>

        {/* Tool 1: Where to File a Complaint */}
        <section
          id="complaint"
          className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start pt-8 border-t border-hairline scroll-mt-24"
        >
          <div className="lg:col-span-7 surface-card border border-hairline rounded-xl p-6 sm:p-8">
            <p className="text-xs font-medium text-muted-ink">{tr('Where to file · Tool')}</p>
            <h2 className="mt-1 font-display text-2xl sm:text-3xl font-semibold text-primary-ink">
              {tr('Find the right place for your complaint')}
            </h2>

            {!wizardOpen && !wizardDone && (
              <div className="mt-4 space-y-4">
                <p className="text-sm text-muted-ink">
                  {tr('4 quick questions · about 1 minute · nothing saved')}
                </p>
                <p className="text-base text-secondary-ink leading-relaxed max-w-[58ch]">
                  {tr('Repairs, rent, deposits, and evictions go to different offices, and Rockville, Gaithersburg, and Takoma Park run some of their own programs. Tell us what is happening and we list the steps in order.')}
                </p>
                <button
                  type="button"
                  onClick={() => setWizardOpen(true)}
                  className="btn-civic-primary min-h-[48px] px-6 py-2.5 rounded-lg text-sm font-semibold inline-flex items-center gap-2 cursor-pointer"
                >
                  <span>{tr('Start')}</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            )}

            {wizardOpen && !wizardDone && (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  setWizardDone(true);
                }}
                className="mt-5 space-y-5"
              >
                <div>
                  <label
                    htmlFor="housing-issue"
                    className="block text-sm font-semibold text-primary-ink mb-1.5"
                  >
                    {tr('1. What is the main problem?')}
                  </label>
                  <select
                    id="housing-issue"
                    value={issue}
                    onChange={(e) => setIssue(e.target.value as IssueType)}
                    className="w-full min-h-[48px] px-3.5 py-2.5 rounded-lg surface-canvas border border-hairline text-sm sm:text-base text-primary-ink"
                  >
                    <option value="repairs">{tr('Repairs, heat, mold, pests, or safety hazards')}</option>
                    <option value="rent">{tr('Rent increase is too high')}</option>
                    <option value="deposit">{tr('Security deposit, lease, or unlawful fee')}</option>
                    <option value="eviction">{tr('Eviction notice or court date')}</option>
                    <option value="discrimination">{tr('Discrimination or disability accommodation')}</option>
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="housing-muni"
                    className="block text-sm font-semibold text-primary-ink mb-1.5"
                  >
                    {tr('2. Where is your home located?')}
                  </label>
                  <select
                    id="housing-muni"
                    value={municipality}
                    onChange={(e) => setMunicipality(e.target.value as Municipality)}
                    className="w-full min-h-[48px] px-3.5 py-2.5 rounded-lg surface-canvas border border-hairline text-sm sm:text-base text-primary-ink"
                  >
                    <option value="rockville">{tr('City of Rockville')}</option>
                    <option value="gaithersburg">{tr('City of Gaithersburg')}</option>
                    <option value="takoma">{tr('City of Takoma Park')}</option>
                    <option value="county">{tr('Outside those cities (Silver Spring, Bethesda, Wheaton, Germantown, etc.)')}</option>
                  </select>
                </div>

                <div>
                  <span className="block text-sm font-semibold text-primary-ink mb-2">
                    {tr('3. What kind of home do you rent?')}
                  </span>
                  <div className="flex flex-wrap gap-2.5">
                    {(
                      [
                        { id: 'apartment', label: tr('Apartment or condo') },
                        { id: 'house', label: tr('House or townhouse') },
                      ] as const
                    ).map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        aria-pressed={propertyType === opt.id}
                        onClick={() => setPropertyType(opt.id)}
                        className={`min-h-[42px] px-4 py-2 rounded-lg text-sm font-medium border cursor-pointer ${
                          propertyType === opt.id
                            ? 'btn-civic-primary border-transparent'
                            : 'surface-canvas border-hairline text-secondary-ink'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>

                {issue === 'repairs' && (
                  <label className="flex items-start gap-2.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={toldLandlord}
                      onChange={(e) => setToldLandlord(e.target.checked)}
                      className="mt-0.5 w-4 h-4 accent-[var(--accent-primary)]"
                    />
                    <span className="text-sm text-secondary-ink">
                      {tr('4. I have already told my landlord in writing about this repair.')}
                    </span>
                  </label>
                )}

                <div className="flex flex-wrap gap-3 pt-1">
                  <button
                    type="submit"
                    className="btn-civic-primary min-h-[48px] px-6 py-2.5 rounded-lg text-sm font-semibold cursor-pointer"
                  >
                    {tr('Show where to file')}
                  </button>
                  <button
                    type="button"
                    onClick={() => setWizardOpen(false)}
                    className="btn-civic-secondary min-h-[48px] px-5 py-2.5 rounded-lg text-sm font-semibold cursor-pointer"
                  >
                    {tr('Cancel')}
                  </button>
                </div>
              </form>
            )}

            {wizardDone && (
              <div className="mt-5 space-y-5">
                <div className="flex items-center justify-between gap-3 border-b border-hairline pb-3">
                  <h3 className="text-lg font-semibold text-primary-ink">
                    {tr('Recommended steps, in order')}
                  </h3>
                  <button
                    type="button"
                    onClick={() => {
                      setWizardDone(false);
                      setWizardOpen(true);
                    }}
                    className="inline-flex items-center gap-1.5 text-sm font-semibold accent-text underline underline-offset-4 cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{tr('Start over')}</span>
                  </button>
                </div>

                <ol className="space-y-4">
                  {complaintResults.map((step, i) => (
                    <li
                      key={step.title}
                      className="surface-canvas border border-hairline rounded-xl p-4 sm:p-5 space-y-2"
                    >
                      <p className="text-sm font-medium text-muted-ink">
                        {i + 1}. {tr(step.title)}
                      </p>
                      <h4 className="text-base font-semibold text-primary-ink">{nameOrText(step.office)}</h4>
                      <p className="text-sm text-secondary-ink leading-relaxed">{tr(step.why, rates)}</p>
                      <p className="text-sm font-mono-tabular text-secondary-ink">{nameOrText(step.contact)}</p>
                      {step.mc311Topic && (
                        <div className="pt-1">
                          <button
                            type="button"
                            onClick={() => onOpenMC311(step.mc311Topic)}
                            className="text-sm font-semibold accent-text underline underline-offset-4 cursor-pointer"
                          >
                            {tr('How to contact the county about this')}
                          </button>
                        </div>
                      )}
                    </li>
                  ))}
                </ol>

                <p className="text-xs text-muted-ink">
                  {tr('Not legal advice.')}
                </p>
              </div>
            )}
          </div>

          <div className="lg:col-span-5 space-y-4 lg:pt-6">
            <h2 className="font-display text-2xl sm:text-3xl font-semibold text-primary-ink">
              {tr('Not sure where to complain?')}
            </h2>
            <p className="text-base text-secondary-ink leading-relaxed">
              {tr('Repairs go to housing code inspectors, deposits and leases to Landlord-Tenant Affairs, and rent increases to Rent Stabilization. Rockville, Gaithersburg, and Takoma Park handle some of these themselves.')}
            </p>
            <div className="pt-2 space-y-2 text-sm text-secondary-ink">
              <p className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 accent-text shrink-0 mt-0.5" aria-hidden="true" />
                <span>{tr('Free mediation through DHCA Landlord-Tenant Affairs.')}</span>
              </p>
              <p className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 accent-text shrink-0 mt-0.5" aria-hidden="true" />
                <span>{tr('Urgent no-heat complaints receive expedited inspection.')}</span>
              </p>
              <p className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 accent-text shrink-0 mt-0.5" aria-hidden="true" />
                <span>{tr('150+ languages supported when calling 311.')}</span>
              </p>
            </div>
          </div>
        </section>

        {/* Tool 2: Rent Stabilization Calculator */}
        <section
          id="rent"
          className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start pt-8 border-t border-hairline scroll-mt-24"
        >
          <div className="lg:col-span-5 space-y-4">
            <p className="text-xs font-medium text-muted-ink">{tr('Rent stabilization · Tool')}</p>
            <h2 className="font-display text-2xl sm:text-3xl font-semibold text-primary-ink">
              {tr('Is my rent increase allowed?')}
            </h2>
            <p className="text-base text-secondary-ink leading-relaxed">
              {tr('Most licensed rentals at least 23 years old are rent-stabilized. Right now their rent can go up by {cap}% at most.', rates)}
            </p>
            <ul className="space-y-3 text-sm text-secondary-ink leading-relaxed">
              {(
                [
                  'This cap runs from July 1, 2026 to June 30, 2027 (2.2% inflation plus 3%). The yearly cap never exceeds 6%.',
                  'Exempt homes are encouraged to follow the voluntary guideline, which is {guideline}% as of March 1, 2026.',
                  'Landlords on the county’s Troubled or At-Risk Properties Report may not raise rent until they are off the list.',
                ] as const
              ).map((rule) => (
                <li key={rule} className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 accent-text shrink-0 mt-0.5" aria-hidden="true" />
                  <span>{tr(rule, rates)}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-7 surface-card border border-hairline rounded-xl p-6 sm:p-8 space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="current-rent"
                  className="block text-sm font-semibold text-primary-ink mb-1.5"
                >
                  {tr('Current monthly rent ($)')}
                </label>
                <input
                  id="current-rent"
                  type="number"
                  min="0.01"
                  step="0.01"
                  inputMode="decimal"
                  value={currentRent}
                  onChange={(e) => setCurrentRent(e.target.value)}
                  className="w-full min-h-[48px] px-3.5 py-2.5 rounded-lg surface-canvas border border-hairline text-base text-primary-ink tabular-nums"
                />
              </div>
              <div>
                <label
                  htmlFor="proposed-rent"
                  className="block text-sm font-semibold text-primary-ink mb-1.5"
                >
                  {tr('Proposed new rent ($)')}
                </label>
                <input
                  id="proposed-rent"
                  type="number"
                  min="0.01"
                  step="0.01"
                  inputMode="decimal"
                  value={proposedRent}
                  onChange={(e) => setProposedRent(e.target.value)}
                  className="w-full min-h-[48px] px-3.5 py-2.5 rounded-lg surface-canvas border border-hairline text-base text-primary-ink tabular-nums"
                />
              </div>
            </div>

            <div>
              <span id="rent-age" className="block text-sm font-semibold text-primary-ink mb-2">
                {tr('Is your building at least 23 years old?')}
              </span>
              <div role="group" aria-labelledby="rent-age" className="flex flex-wrap gap-2">
                {(
                  [
                    { id: 'yes', label: tr('Yes, 23 years or older') },
                    { id: 'no', label: tr('No, newer or exempt') },
                    { id: 'unsure', label: tr('Not sure') },
                  ] as const
                ).map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    aria-pressed={isStabilized === opt.id}
                    onClick={() => setIsStabilized(opt.id)}
                    className={`min-h-[42px] px-4 py-2 rounded-lg text-sm font-medium border cursor-pointer ${
                      isStabilized === opt.id
                        ? 'btn-civic-primary border-transparent'
                        : 'surface-canvas border-hairline text-secondary-ink'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <div aria-live="polite" className="surface-canvas border border-hairline rounded-xl p-5 space-y-3">
              {!rentCheck || !isStabilized ? (
                <p className="text-base text-secondary-ink">
                  {tr('Fill in both rents and choose an answer to see your result.')}
                </p>
              ) : (
                <>
                  <div className="flex flex-wrap items-baseline justify-between gap-3">
                    <p className="text-sm text-secondary-ink">{tr('Proposed change')}</p>
                    <p className="text-2xl font-bold text-primary-ink tabular-nums">
                      {rentCheck.change > 0 ? '+' : ''}
                      {dollars(rentCheck.change)} {tr('per month')} ({rentCheck.change > 0 ? '+' : ''}
                      {rentCheck.changePct.toFixed(2)}%)
                    </p>
                  </div>

                  {isStabilized === 'yes' && (
                    <p
                      className="flex items-start gap-2 text-base font-semibold"
                      style={{ color: rentCheck.overCap ? 'var(--accent-alert)' : 'var(--accent-green)' }}
                    >
                      {rentCheck.overCap ? (
                        <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5" aria-hidden="true" />
                      ) : (
                        <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5" aria-hidden="true" />
                      )}
                      <span>
                        {tr(
                          rentCheck.overCap
                            ? 'Above the {cap}% cap. The most a rent-stabilized home can go up to is {amount} a month.'
                            : 'Within the {cap}% cap. The most a rent-stabilized home can go up to is {amount} a month.',
                          { ...rates, amount: dollars(rentCheck.capRent) },
                        )}
                      </span>
                    </p>
                  )}
                  {isStabilized === 'no' && (
                    <p className="text-base text-primary-ink leading-relaxed">
                      {tr(
                        rentCheck.overGuideline
                          ? 'The cap does not apply. This is above the {guideline}% voluntary guideline, which would be {amount} a month.'
                          : 'The cap does not apply. This is within the {guideline}% voluntary guideline, which would be {amount} a month.',
                        { ...rates, amount: dollars(rentCheck.guidelineRent) },
                      )}
                    </p>
                  )}
                  {isStabilized === 'unsure' && (
                    <div className="space-y-2 text-base text-primary-ink leading-relaxed">
                      <p className="font-semibold">{tr('It depends on your building.')}</p>
                      <p>
                        {tr(
                          rentCheck.overCap
                            ? 'If it is rent-stabilized, this is above the cap. The limit would be {amount} a month.'
                            : 'If it is rent-stabilized, this is within the cap. The limit would be {amount} a month.',
                          { amount: dollars(rentCheck.capRent) },
                        )}
                      </p>
                      <p>{tr('If it is newer or exempt, there is no cap. Call 311 and ask if your home is rent-stabilized.')}</p>
                    </div>
                  )}
                  {isStabilized !== 'no' && rentCheck.overCap && (
                    <button
                      type="button"
                      onClick={() => onOpenMC311(TENANT_TOPIC)}
                      className="btn-civic-primary min-h-[44px] px-5 py-2 rounded-lg text-sm font-semibold cursor-pointer"
                    >
                      {tr('How to ask for a review')}
                    </button>
                  )}
                  <p className="text-sm text-muted-ink pt-2 border-t border-hairline">
                    {tr('Estimate only, not legal advice. Exemptions may apply, such as City of Takoma Park rules or capital improvement petitions. Call 311 to check your home.')}
                  </p>
                </>
              )}
            </div>
          </div>
        </section>

        {/* Bottom Cards: Visit DHCA & Find Affordable Home */}
        <section
          id="find"
          className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-8 border-t border-hairline scroll-mt-24"
        >
          <article className="surface-card border border-hairline rounded-xl p-6 sm:p-7 flex flex-col justify-between gap-5">
            <div className="space-y-2.5">
              <h2 className="font-display text-2xl font-semibold text-primary-ink">{tr('Visit DHCA')}</h2>
              <p className="text-sm text-secondary-ink flex items-start gap-2">
                <MapPin className="w-4 h-4 text-muted-ink shrink-0 mt-0.5" aria-hidden="true" />
                <span>1401 Rockville Pike, 4th floor, Rockville, MD 20852</span>
              </p>
              <p className="text-sm font-semibold text-primary-ink flex items-center gap-2">
                <Clock className="w-4 h-4 text-muted-ink shrink-0" aria-hidden="true" />
                <span>{tr('Weekdays 8:30 AM to 5:00 PM (arrive by 4:30 PM)')}</span>
              </p>
              <p className="text-sm text-secondary-ink flex items-center gap-2 tabular-nums">
                <Phone className="w-4 h-4 text-muted-ink shrink-0" aria-hidden="true" />
                <span>311 · 240-777-0311 · TTY 301-251-4850</span>
              </p>
            </div>
            <div>
              <button
                type="button"
                onClick={() => onOpenDepartment('dhca')}
                className="btn-civic-secondary min-h-[44px] px-5 py-2 rounded-lg text-sm font-semibold inline-flex items-center gap-2 cursor-pointer"
              >
                <span>{tr('Open DHCA department page')}</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </article>

          <article className="surface-card border border-hairline rounded-xl p-6 sm:p-7 flex flex-col justify-between gap-5">
            <div className="space-y-2.5">
              <h2 className="font-display text-2xl font-semibold text-primary-ink">
                {tr('Find an affordable home')}
              </h2>
              <p className="text-sm text-secondary-ink leading-relaxed">
                {tr('The county has Moderately Priced Dwelling Units (MPDU), income-restricted rentals, senior housing, and programs for first-time homebuyers.')}
              </p>
              <ul className="list-disc pl-5 space-y-1.5 text-sm text-secondary-ink pt-1">
                <li>{tr('MPDU rental and homeownership programs')}</li>
                <li>{tr('Housing Choice Vouchers (HOC) and emergency shelter')}</li>
                <li>{tr('Utility and energy bill help through HHS')}</li>
              </ul>
            </div>
            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => onOpenMC311('Tenant Rights or Code Inspection')}
                className="btn-civic-primary min-h-[44px] px-5 py-2 rounded-lg text-sm font-semibold cursor-pointer"
              >
                {tr('Ask about affordable housing')}
              </button>
              <button
                type="button"
                onClick={() => onOpenDepartment('dhhs')}
                className="btn-civic-secondary min-h-[44px] px-5 py-2 rounded-lg text-sm font-semibold cursor-pointer"
              >
                {tr('Health and Human Services office')}
              </button>
            </div>
          </article>
        </section>
      </div>
    </div>
  );
}

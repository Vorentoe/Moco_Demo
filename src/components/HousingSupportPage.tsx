import { useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Clock,
  FileText,
  Home,
  MapPin,
  Phone,
  RotateCcw,
  Search,
} from 'lucide-react';

import type { CMSHubMedia, CMSPageHeroOverride } from '../types/cms';
import { useLandOnSection, type PageSection } from '../lib/useLandOnSection';
import { COUNTY_MEDIA_MAP, resolveMediaImageSrc } from '../lib/countyMedia';
import { AccessibleImage } from './AccessibleImage';
import { WixHeroEditButton } from './WixHeroEditButton';

interface HousingSupportPageProps {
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
  order: string;
  office: string;
  why: string;
  contact: string;
  mc311Topic?: string;
}

const RENT_CAP_PCT = 5.2; // July 1, 2026 – June 30, 2027 (2.2% CPI + 3%)
const VOLUNTARY_PCT = 3.3; // Effective March 1, 2026

function getComplaintSteps(
  issue: IssueType,
  municipality: Municipality,
  propertyType: PropertyType,
  toldLandlord: boolean,
): RoutingStep[] {
  const steps: RoutingStep[] = [];

  if (issue === 'eviction') {
    steps.push({
      order: '1. Call right away',
      office: 'MC311 Housing Emergency Line',
      why: 'Say "housing emergency" to connect with eviction prevention, emergency rental aid, and free tenant legal referrals.',
      contact: '311 or 240-777-0311 (Mon–Fri, 7 AM – 7 PM)',
      mc311Topic: 'Health & Energy Assistance Referral',
    });
    steps.push({
      order: '2. Confirm lease & court notice',
      office: 'DHCA Landlord-Tenant Affairs',
      why: 'Verify that proper written notice was provided and learn your rights before your court date.',
      contact: '240-777-0311 · 1401 Rockville Pike, 4th Floor',
      mc311Topic: 'Tenant Rights or Code Inspection',
    });
    return steps;
  }

  if (issue === 'repairs') {
    if (!toldLandlord) {
      steps.push({
        order: '1. Notify your landlord in writing first',
        office: 'Written repair notice (keep a copy)',
        why: 'Send a dated email or letter describing the problem so inspectors can document your request. For no-heat or life-safety hazards, skip straight to step 2.',
        contact: 'Keep photos, dates, and messages',
      });
    }
    if (municipality === 'rockville') {
      steps.push({
        order: toldLandlord ? '1. File with your city' : '2. File with your city',
        office: 'City of Rockville Inspection Services',
        why: 'Rockville handles residential housing code inspections inside city limits.',
        contact: '240-314-8240 · rockvillemd.gov',
      });
    } else if (municipality === 'gaithersburg') {
      steps.push({
        order: toldLandlord ? '1. File with your city' : '2. File with your city',
        office: 'City of Gaithersburg Neighborhood Services',
        why: 'Gaithersburg enforces property maintenance and rental standards inside city limits.',
        contact: '301-258-6340 · gaithersburgmd.gov',
      });
    } else if (municipality === 'takoma') {
      steps.push({
        order: toldLandlord ? '1. File with your city' : '2. File with your city',
        office: 'City of Takoma Park Housing & Community Development',
        why: 'Takoma Park manages its own rental licensing and housing code inspections.',
        contact: '301-891-7119 · takomaparkmd.gov',
      });
    } else {
      steps.push({
        order: toldLandlord ? '1. Request a county inspection' : '2. Request a county inspection',
        office: 'DHCA Housing Code Enforcement',
        why: 'County inspectors check heat, mold, pests, leaks, smoke alarms, and structural safety.',
        contact: '311 or 240-777-0311',
        mc311Topic: 'Tenant Rights or Code Inspection',
      });
    }
    if (propertyType === 'apartment') {
      steps.push({
        order: 'Next if unresolved',
        office: 'Check Troubled or At-Risk Properties Report',
        why: 'Properties placed on the County’s Troubled or At-Risk list cannot raise rent until violations are cleared.',
        contact: 'Ask MC311 about your building status',
      });
    }
    return steps;
  }

  if (issue === 'rent') {
    steps.push({
      order: '1. Check your increase against the cap',
      office: 'Office of Rent Stabilization (DHCA)',
      why: `Most licensed rentals 23+ years old are capped at ${RENT_CAP_PCT}% through June 30, 2027. Newer/exempt units are guided by the ${VOLUNTARY_PCT}% Voluntary Rent Guideline.`,
      contact: '311 or 240-777-0311',
      mc311Topic: 'Tenant Rights or Code Inspection',
    });
    if (municipality === 'takoma') {
      steps.push({
        order: '2. Takoma Park rent rules',
        office: 'City of Takoma Park Rent Stabilization',
        why: 'Takoma Park administers its own municipal rent stabilization program.',
        contact: '301-891-7119',
      });
    } else {
      steps.push({
        order: '2. Ask for written review if too high',
        office: 'DHCA Landlord-Tenant Affairs',
        why: 'Bring or attach your lease and written rent increase notice to request an official county review.',
        contact: '1401 Rockville Pike, 4th Floor · 240-777-0311',
        mc311Topic: 'Tenant Rights or Code Inspection',
      });
    }
    return steps;
  }

  if (issue === 'deposit') {
    steps.push({
      order: '1. Start free neutral mediation',
      office: 'DHCA Office of Landlord-Tenant Affairs',
      why: 'Handles security deposit returns, lease disputes, unlawful fees, and renewal notice rules at no cost.',
      contact: '311 or 240-777-0311',
      mc311Topic: 'Tenant Rights or Code Inspection',
    });
    steps.push({
      order: '2. Gather key paperwork',
      office: 'Prepare your complaint packet',
      why: 'Keep a copy of your signed lease, move-in/move-out photos, deposit receipts, and written notices.',
      contact: '1401 Rockville Pike, 4th Floor, Rockville',
    });
    return steps;
  }

  // discrimination / ADA
  steps.push({
    order: '1. Fair housing & disability accommodations',
    office: 'Montgomery County Office of Human Rights',
    why: 'Investigates housing discrimination based on race, income source (vouchers), family status, disability, or refusal to grant reasonable accommodations.',
    contact: '240-777-8450 · TTY 301-251-4850',
  });
  steps.push({
    order: '2. Accessibility or language help',
    office: 'ADA Title II Compliance / MC311',
    why: 'Request interpreters, Braille/large print, or relay callback for any housing intake.',
    contact: '240-777-6197 · 311',
    mc311Topic: 'ADA / ASL / Translation Accommodation',
  });
  return steps;
}

export function HousingSupportPage({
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

  // Complaint finder wizard state
  const [wizardOpen, setWizardOpen] = useState(false);
  const [issue, setIssue] = useState<IssueType>('repairs');
  const [municipality, setMunicipality] = useState<Municipality>('county');
  const [propertyType, setPropertyType] = useState<PropertyType>('apartment');
  const [toldLandlord, setToldLandlord] = useState(false);
  const [wizardDone, setWizardDone] = useState(false);

  // Rent stabilization calculator state
  const [currentRent, setCurrentRent] = useState('1800');
  const [proposedRent, setProposedRent] = useState('1920');
  const [isStabilized, setIsStabilized] = useState<'yes' | 'no' | 'unsure'>('yes');

  useLandOnSection(section, headingRef);

  const complaintResults = useMemo(
    () => getComplaintSteps(issue, municipality, propertyType, toldLandlord),
    [issue, municipality, propertyType, toldLandlord],
  );

  const rentCalc = useMemo(() => {
    const cur = parseFloat(currentRent.replace(/[^0-9.]/g, ''));
    const prop = parseFloat(proposedRent.replace(/[^0-9.]/g, ''));
    if (!Number.isFinite(cur) || cur <= 0 || !Number.isFinite(prop) || prop <= 0) {
      return null;
    }
    const diff = prop - cur;
    const pct = (diff / cur) * 100;
    const maxStabilized = cur * (1 + RENT_CAP_PCT / 100);
    const maxVoluntary = cur * (1 + VOLUNTARY_PCT / 100);
    return { cur, prop, diff, pct, maxStabilized, maxVoluntary };
  }, [currentRent, proposedRent]);

  const jumpTo = (id: string) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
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
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-12 lg:pt-8 lg:pb-14">
          {visualEditMode && (
            <WixHeroEditButton onClick={onEditHero} inverted label="Edit Housing hero" />
          )}
          <nav
            aria-label="Breadcrumb"
            className="flex flex-wrap items-center gap-2 text-xs sm:text-sm opacity-90"
          >
            <button
              type="button"
              onClick={onGoHome}
              className="hover:underline underline-offset-4 cursor-pointer min-h-[36px] inline-flex items-center"
            >
              Home
            </button>
            <span aria-hidden="true">/</span>
            <span className="font-semibold">Housing Support</span>
          </nav>

          <button
            type="button"
            onClick={onGoHome}
            className="mt-1 inline-flex items-center gap-2 text-sm font-medium hover:underline underline-offset-4 min-h-[36px] opacity-90 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>Back to home</span>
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
                  {heroOverride?.title?.trim() || 'Housing help'}
                </h1>
                <p className="mt-3 text-base sm:text-lg opacity-90 leading-relaxed max-w-[56ch]">
                  {heroOverride?.subtitle?.trim() ||
                    'Two County departments share this work: Housing and Community Affairs (DHCA) and Health and Human Services (HHS). Pick what is happening and we point you to the right office so you never apply twice.'}
                </p>
              </div>

              {/* Urgent Eviction / Shutoff Callout */}
              <aside
                id="cant-pay"
                className="rounded-xl border border-white/30 bg-black/25 p-5 space-y-2 scroll-mt-24"
              >
                <h2 className="flex items-center gap-2 text-base font-semibold">
                  <AlertTriangle className="w-5 h-5 shrink-0" aria-hidden="true" />
                  <span>Eviction notice or shutoff?</span>
                </h2>
                <p className="text-sm opacity-95 leading-relaxed">
                  Call <strong>311</strong> or <strong>240-777-0311</strong> now and say{' '}
                  &ldquo;housing emergency.&rdquo; Weekdays 7 a.m. to 7 p.m.
                </p>
                <div className="pt-1 flex flex-wrap gap-3 text-sm font-semibold">
                  <button
                    type="button"
                    onClick={() => onOpenMC311('Health & Energy Assistance Referral')}
                    className="underline underline-offset-4 cursor-pointer"
                  >
                    Request emergency help
                  </button>
                  <button
                    type="button"
                    onClick={() => onOpenDepartment('dhhs')}
                    className="underline underline-offset-4 cursor-pointer opacity-90 hover:opacity-100"
                  >
                    HHS benefits page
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
                  alt={hubMedia?.imageAlt || COUNTY_MEDIA_MAP.housingNeighborhood.defaultAlt}
                  className="w-full h-full object-cover"
                  fallbackLabel="Montgomery County Residential Neighborhood"
                />
              </div>
              <figcaption className="mt-2 text-xs opacity-85 leading-snug">
                {hubMedia?.caption ||
                  'Tenant protections, MPDU affordable housing, and residential permitting.'}
              </figcaption>
            </figure>
          </div>

          {/* 4 Quick-Triage Cards */}
          <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
            {[
              {
                icon: AlertTriangle,
                title: 'I can’t pay rent',
                desc: 'Emergency help and who to call first.',
                onClick: () => jumpTo('cant-pay'),
              },
              {
                icon: Home,
                title: 'Problem with my landlord',
                desc: 'Rent increases, deposits, leases, evictions.',
                onClick: () => {
                  setIssue('deposit');
                  setWizardOpen(true);
                  setWizardDone(false);
                  jumpTo('complaint');
                },
              },
              {
                icon: Search,
                title: 'I need an affordable place',
                desc: 'MPDU income-restricted & rent-stabilized homes.',
                onClick: () => jumpTo('find'),
              },
              {
                icon: FileText,
                title: 'Repairs or code problems',
                desc: 'Find where to file, in the County or your city.',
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

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16 space-y-16">
        {/* Tool 1: Where to File a Complaint */}
        <section
          id="complaint"
          className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start scroll-mt-24"
        >
          <div className="lg:col-span-7 surface-card border border-hairline rounded-xl p-6 sm:p-8">
            <p className="text-xs font-medium text-muted-ink">Where to file · Tool</p>
            <h2 className="mt-1 font-display text-2xl sm:text-3xl font-semibold text-primary-ink">
              Find the right place for your complaint
            </h2>

            {!wizardOpen && !wizardDone && (
              <div className="mt-4 space-y-4">
                <p className="text-sm text-muted-ink">
                  4 quick questions · about 1 minute · nothing saved
                </p>
                <p className="text-base text-secondary-ink leading-relaxed max-w-[58ch]">
                  Repairs, rent, deposits, and evictions go to different offices—and Rockville,
                  Gaithersburg, and Takoma Park run some of their own programs. Tell us what is
                  happening and we list the exact steps in order.
                </p>
                <button
                  type="button"
                  onClick={() => setWizardOpen(true)}
                  className="btn-civic-primary min-h-[48px] px-6 py-2.5 rounded-lg text-sm font-semibold inline-flex items-center gap-2 cursor-pointer"
                >
                  <span>Start</span>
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
                    1. What is the main problem?
                  </label>
                  <select
                    id="housing-issue"
                    value={issue}
                    onChange={(e) => setIssue(e.target.value as IssueType)}
                    className="w-full min-h-[48px] px-3.5 py-2.5 rounded-lg surface-canvas border border-hairline text-sm sm:text-base text-primary-ink"
                  >
                    <option value="repairs">Repairs, heat, mold, pests, or safety hazards</option>
                    <option value="rent">Rent increase is too high</option>
                    <option value="deposit">Security deposit, lease, or unlawful fee</option>
                    <option value="eviction">Eviction notice or court date</option>
                    <option value="discrimination">Discrimination or disability accommodation</option>
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="housing-muni"
                    className="block text-sm font-semibold text-primary-ink mb-1.5"
                  >
                    2. Where is your home located?
                  </label>
                  <select
                    id="housing-muni"
                    value={municipality}
                    onChange={(e) => setMunicipality(e.target.value as Municipality)}
                    className="w-full min-h-[48px] px-3.5 py-2.5 rounded-lg surface-canvas border border-hairline text-sm sm:text-base text-primary-ink"
                  >
                    <option value="county">Unincorporated Montgomery County (Silver Spring, Bethesda, Wheaton, Germantown, etc.)</option>
                    <option value="rockville">City of Rockville</option>
                    <option value="gaithersburg">City of Gaithersburg</option>
                    <option value="takoma">City of Takoma Park</option>
                  </select>
                </div>

                <div>
                  <span className="block text-sm font-semibold text-primary-ink mb-2">
                    3. What kind of home do you rent?
                  </span>
                  <div className="flex flex-wrap gap-2.5">
                    {(
                      [
                        { id: 'apartment', label: 'Apartment or condo' },
                        { id: 'house', label: 'House or townhouse' },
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
                      4. I have already notified my landlord in writing about this repair.
                    </span>
                  </label>
                )}

                <div className="flex flex-wrap gap-3 pt-1">
                  <button
                    type="submit"
                    className="btn-civic-primary min-h-[48px] px-6 py-2.5 rounded-lg text-sm font-semibold cursor-pointer"
                  >
                    Show where to file
                  </button>
                  <button
                    type="button"
                    onClick={() => setWizardOpen(false)}
                    className="btn-civic-secondary min-h-[48px] px-5 py-2.5 rounded-lg text-sm font-semibold cursor-pointer"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            )}

            {wizardDone && (
              <div className="mt-5 space-y-5">
                <div className="flex items-center justify-between gap-3 border-b border-hairline pb-3">
                  <h3 className="text-lg font-semibold text-primary-ink">
                    Recommended steps, in order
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
                    <span>Start over</span>
                  </button>
                </div>

                <ol className="space-y-4">
                  {complaintResults.map((step) => (
                    <li
                      key={step.order + step.office}
                      className="surface-canvas border border-hairline rounded-xl p-4 sm:p-5 space-y-2"
                    >
                      <p className="text-xs font-medium text-muted-ink">{step.order}</p>
                      <h4 className="text-base font-semibold text-primary-ink">{step.office}</h4>
                      <p className="text-sm text-secondary-ink leading-relaxed">{step.why}</p>
                      <p className="text-xs font-mono-tabular text-muted-ink">{step.contact}</p>
                      {step.mc311Topic && (
                        <div className="pt-1">
                          <button
                            type="button"
                            onClick={() => onOpenMC311(step.mc311Topic)}
                            className="text-sm font-semibold accent-text underline underline-offset-4 cursor-pointer"
                          >
                            How to contact the county about this
                          </button>
                        </div>
                      )}
                    </li>
                  ))}
                </ol>

                <p className="text-xs text-muted-ink">
                  Not legal advice. For an eviction or court date, call 311 right away.
                </p>
              </div>
            )}
          </div>

          <div className="lg:col-span-5 space-y-4 lg:pt-6">
            <h2 className="font-display text-2xl sm:text-3xl font-semibold text-primary-ink">
              Not sure where to complain?
            </h2>
            <p className="text-base text-secondary-ink leading-relaxed">
              Repairs go to housing code inspectors, deposits and leases to Landlord-Tenant Affairs,
              and rent increases to Rent Stabilization. Rockville, Gaithersburg, and Takoma Park
              handle some of these themselves.
            </p>
            <div className="pt-2 space-y-2 text-sm text-secondary-ink">
              <p className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 accent-text shrink-0 mt-0.5" aria-hidden="true" />
                <span>Free mediation through DHCA Landlord-Tenant Affairs.</span>
              </p>
              <p className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 accent-text shrink-0 mt-0.5" aria-hidden="true" />
                <span>Urgent no-heat complaints receive expedited inspection.</span>
              </p>
              <p className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 accent-text shrink-0 mt-0.5" aria-hidden="true" />
                <span>150+ languages supported when calling 311.</span>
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
            <p className="text-xs font-medium text-muted-ink">Rent stabilization · Tool</p>
            <h2 className="font-display text-2xl sm:text-3xl font-semibold text-primary-ink">
              Is my rent increase allowed?
            </h2>
            <p className="text-base text-secondary-ink leading-relaxed">
              Most licensed rentals at least 23 years old are rent-stabilized. Right now their rent
              can go up by <strong className="text-primary-ink tabular-nums">{RENT_CAP_PCT}% at most</strong>.
            </p>
            <ul className="space-y-3 text-sm text-secondary-ink leading-relaxed">
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 accent-text shrink-0 mt-0.5" aria-hidden="true" />
                <span>
                  From July 1, 2026 to June 30, 2027, the cap on rent-stabilized units is{' '}
                  <strong>5.2%</strong> (2.2% inflation plus 3%). The yearly cap never exceeds 6%.
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 accent-text shrink-0 mt-0.5" aria-hidden="true" />
                <span>
                  Exempt units are strongly encouraged to follow the Voluntary Rent Guideline, which
                  is <strong>3.3%</strong> as of March 1, 2026.
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 accent-text shrink-0 mt-0.5" aria-hidden="true" />
                <span>
                  Landlords on the County&apos;s Troubled or At-Risk Properties Report may not raise
                  rent until that designation is removed.
                </span>
              </li>
            </ul>
          </div>

          <div className="lg:col-span-7 surface-card border border-hairline rounded-xl p-6 sm:p-8 space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="current-rent"
                  className="block text-sm font-semibold text-primary-ink mb-1.5"
                >
                  Current monthly rent ($)
                </label>
                <input
                  id="current-rent"
                  type="number"
                  min="1"
                  step="1"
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
                  Proposed new rent ($)
                </label>
                <input
                  id="proposed-rent"
                  type="number"
                  min="1"
                  step="1"
                  value={proposedRent}
                  onChange={(e) => setProposedRent(e.target.value)}
                  className="w-full min-h-[48px] px-3.5 py-2.5 rounded-lg surface-canvas border border-hairline text-base text-primary-ink tabular-nums"
                />
              </div>
            </div>

            <div>
              <span className="block text-sm font-semibold text-primary-ink mb-2">
                Is your building at least 23 years old (rent-stabilized)?
              </span>
              <div className="flex flex-wrap gap-2">
                {(
                  [
                    { id: 'yes', label: 'Yes, 23+ years old' },
                    { id: 'no', label: 'No, newer / exempt' },
                    { id: 'unsure', label: 'Not sure' },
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

            {rentCalc && (
              <div
                aria-live="polite"
                className="surface-canvas border border-hairline rounded-xl p-5 space-y-3"
              >
                <div className="flex flex-wrap items-baseline justify-between gap-3">
                  <p className="text-sm text-secondary-ink">Proposed change</p>
                  <p className="text-2xl font-bold text-primary-ink tabular-nums">
                    {rentCalc.diff >= 0 ? '+' : ''}
                    ${rentCalc.diff.toFixed(0)}/mo ({rentCalc.pct >= 0 ? '+' : ''}
                    {rentCalc.pct.toFixed(1)}%)
                  </p>
                </div>

                {isStabilized === 'no' ? (
                  <p className="text-sm text-secondary-ink leading-relaxed">
                    <strong>Voluntary guideline check:</strong> 3.3% would be{' '}
                    <strong className="tabular-nums">
                      ${rentCalc.maxVoluntary.toFixed(0)}/mo
                    </strong>
                    .{' '}
                    {rentCalc.pct > VOLUNTARY_PCT
                      ? 'This proposed increase is above Montgomery County’s voluntary guideline.'
                      : 'This proposed increase is within the voluntary guideline.'}
                  </p>
                ) : rentCalc.pct > RENT_CAP_PCT ? (
                  <div className="space-y-2.5">
                    <p
                      className="flex items-start gap-2 text-sm font-semibold"
                      style={{ color: 'var(--accent-alert)' }}
                    >
                      <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                      <span>
                        Above the 5.2% cap. Maximum allowed for a rent-stabilized unit is{' '}
                        <span className="tabular-nums">${rentCalc.maxStabilized.toFixed(0)}/mo</span>.
                      </span>
                    </p>
                    <button
                      type="button"
                      onClick={() => onOpenMC311('Tenant Rights or Code Inspection')}
                      className="btn-civic-primary min-h-[44px] px-5 py-2 rounded-lg text-sm font-semibold cursor-pointer"
                    >
                      Ask Rent Stabilization to review
                    </button>
                  </div>
                ) : (
                  <p
                    className="flex items-start gap-2 text-sm font-semibold"
                    style={{ color: 'var(--accent-green)' }}
                  >
                    <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                    <span>
                      Within the 5.2% cap (up to{' '}
                      <span className="tabular-nums">${rentCalc.maxStabilized.toFixed(0)}/mo</span>).
                    </span>
                  </p>
                )}

                <p className="text-xs text-muted-ink pt-2 border-t border-hairline">
                  Estimate only—not legal advice. Exemptions (such as City of Takoma Park rules or
                  capital improvement petitions) may apply. Call 311 to verify your unit.
                </p>
              </div>
            )}
          </div>
        </section>

        {/* Bottom Cards: Visit DHCA & Find Affordable Home */}
        <section
          id="find"
          className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-8 border-t border-hairline scroll-mt-24"
        >
          <article className="surface-card border border-hairline rounded-xl p-6 sm:p-7 flex flex-col justify-between gap-5">
            <div className="space-y-2.5">
              <h2 className="font-display text-2xl font-semibold text-primary-ink">Visit DHCA</h2>
              <p className="text-sm text-secondary-ink flex items-start gap-2">
                <MapPin className="w-4 h-4 text-muted-ink shrink-0 mt-0.5" aria-hidden="true" />
                <span>1401 Rockville Pike, 4th floor, Rockville, MD 20852</span>
              </p>
              <p className="text-sm font-semibold text-primary-ink flex items-center gap-2">
                <Clock className="w-4 h-4 text-muted-ink shrink-0" aria-hidden="true" />
                <span>Weekdays 8:30 AM – 5:00 PM (arrive by 4:30 PM)</span>
              </p>
              <p className="text-sm text-secondary-ink flex items-center gap-2 tabular-nums">
                <Phone className="w-4 h-4 text-muted-ink shrink-0" aria-hidden="true" />
                <span>311 or 240-777-0311 · TTY 301-251-4850</span>
              </p>
            </div>
            <div>
              <button
                type="button"
                onClick={() => onOpenDepartment('dhca')}
                className="btn-civic-secondary min-h-[44px] px-5 py-2 rounded-lg text-sm font-semibold inline-flex items-center gap-2 cursor-pointer"
              >
                <span>Open DHCA department page</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </article>

          <article className="surface-card border border-hairline rounded-xl p-6 sm:p-7 flex flex-col justify-between gap-5">
            <div className="space-y-2.5">
              <h2 className="font-display text-2xl font-semibold text-primary-ink">
                Find an affordable home
              </h2>
              <p className="text-sm text-secondary-ink leading-relaxed">
                Explore Montgomery County’s Moderately Priced Dwelling Units (MPDU), income-restricted
                rentals, senior housing, and first-time homebuyer programs.
              </p>
              <ul className="space-y-1.5 text-sm text-secondary-ink pt-1">
                <li>· MPDU rental and homeownership programs</li>
                <li>· Housing Choice Vouchers (HOC) &amp; emergency shelter links</li>
                <li>· Utility &amp; energy bill assistance through HHS</li>
              </ul>
            </div>
            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => onOpenMC311('Tenant Rights or Code Inspection')}
                className="btn-civic-primary min-h-[44px] px-5 py-2 rounded-lg text-sm font-semibold cursor-pointer"
              >
                Ask about affordable housing
              </button>
              <button
                type="button"
                onClick={() => onOpenDepartment('dhhs')}
                className="btn-civic-secondary min-h-[44px] px-5 py-2 rounded-lg text-sm font-semibold cursor-pointer"
              >
                Energy &amp; rent relief (HHS)
              </button>
            </div>
          </article>
        </section>
      </div>
    </div>
  );
}

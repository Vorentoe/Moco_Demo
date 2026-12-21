import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  MapPin,
  Phone,
  RotateCcw,
  Search,
} from 'lucide-react';
import { findSiteAnswers, type SiteAnswer } from '../utils/answerFinder';
import type { CMSHubMedia, CMSPageHeroOverride } from '../types/cms';
import { COUNTY_MEDIA_MAP, resolveMediaImageSrc } from '../lib/countyMedia';
import { AccessibleImage } from './AccessibleImage';
import { WixHeroEditButton } from './WixHeroEditButton';

interface HHSPageProps {
  hubMedia?: CMSHubMedia;
  heroOverride?: CMSPageHeroOverride;
  visualEditMode?: boolean;
  onEditHero?: () => void;
  onGoHome: () => void;
  onOpenMC311: (topic?: string) => void;
  onOpenDepartment: (id: string) => void;
  onOpenHousing: () => void;
}

const BENEFIT_ROWS = [
  {
    name: 'Food (SNAP)',
    note: 'Apply online',
    desc: 'Monthly funds on an EBT card to buy groceries. About 68,800 Montgomery County residents receive SNAP each month.',
    actionLabel: 'Ask DHHS about SNAP',
    topic: 'Health & Energy Assistance Referral',
  },
  {
    name: 'Health coverage (Medicaid)',
    note: 'Rules update Jan 1, 2027',
    desc: 'Free or low-cost health insurance for adults, children, and pregnant people. Adults will not lose Medicaid before July 1, 2027 over new work-reporting rules.',
    actionLabel: 'Check Medicaid rules',
    topic: 'Health & Energy Assistance Referral',
  },
  {
    name: 'Energy & Utility Relief (MEAP)',
    note: 'Seasonal assistance',
    desc: 'Helps income-eligible households lower winter heating and electric bills and avoid utility shutoffs.',
    actionLabel: 'Request energy relief help',
    topic: 'Health & Energy Assistance Referral',
  },
  {
    name: 'WIC (Women, Infants & Children)',
    note: 'Nutrition support',
    desc: 'Supplemental healthy foods, nutrition counseling, and breastfeeding support for pregnant people, new parents, and children under 5.',
    actionLabel: 'Ask about WIC clinics',
    topic: 'Health & Energy Assistance Referral',
  },
  {
    name: '24/7 Behavioral Health & Crisis Center',
    note: 'Free · Confidential',
    desc: 'Immediate walk-in and phone support for mental health or substance-use crises—no appointment required.',
    actionLabel: 'Call 240-777-4000',
    phone: '240-777-4000',
  },
];

const CONTACTS = [
  {
    name: 'MC311 County Services',
    desc: 'County benefits navigation and food assistance referrals. Mon–Fri, 7 AM–7 PM. Interpreters in 150+ languages. Press 2 for Spanish.',
    phone: '311',
    altPhone: '240-777-0311',
  },
  {
    name: 'Maryland DHS Customer Service (SNAP)',
    desc: 'State questions about SNAP applications, renewals, and work-reporting rules.',
    phone: '1-800-332-6347',
  },
  {
    name: 'Maryland Health Connection',
    desc: 'Official state Medicaid Check-In and health plan enrollment in 200+ languages.',
    phone: '1-855-642-8572',
  },
  {
    name: 'HealthChoice Helpline',
    desc: 'Help choosing or switching your Maryland Medicaid managed care health plan.',
    phone: '800-284-4510',
  },
  {
    name: '211 Maryland',
    desc: '24/7 confidential helpline to connect with local food pantries, shelters, and bill relief.',
    phone: '211',
  },
];

// Approximate monthly gross income thresholds (illustrative guidance for prototype)
function getSnapLimit(size: number): number {
  const table: Record<number, number> = { 1: 2510, 2: 3408, 3: 4304, 4: 5200, 5: 6098, 6: 6994 };
  return table[size] || 6994 + (size - 6) * 896;
}

function getMedicaidLimit(size: number): number {
  const table: Record<number, number> = { 1: 1800, 2: 2433, 3: 3065, 4: 3698, 5: 4331, 6: 4963 };
  return table[size] || 4963 + (size - 6) * 632;
}

export function HHSPage({
  hubMedia,
  heroOverride,
  visualEditMode = false,
  onEditHero,
  onGoHome,
  onOpenMC311,
  onOpenDepartment,
  onOpenHousing,
}: HHSPageProps) {
  const headingRef = useRef<HTMLHeadingElement>(null);

  // Instant benefits Q&A
  const [question, setQuestion] = useState('');
  const [showAnswer, setShowAnswer] = useState(false);

  // Tool 1: Stay Covered work-rules check
  const [checkOpen, setCheckOpen] = useState(false);
  const [checkDone, setCheckDone] = useState(false);
  const [ageGroup, setAgeGroup] = useState<'under19' | '19to64' | '65plus'>('19to64');
  const [hasExemption, setHasExemption] = useState<string>('none');
  const [monthlyHours, setMonthlyHours] = useState<'80plus' | 'under80' | 'unsure'>('unsure');

  // Tool 2: Benefits Finder
  const [finderOpen, setFinderOpen] = useState(false);
  const [finderDone, setFinderDone] = useState(false);
  const [householdSize, setHouseholdSize] = useState(2);
  const [monthlyIncome, setMonthlyIncome] = useState('2400');
  const [hasChildrenOrPregnant, setHasChildrenOrPregnant] = useState(false);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
    headingRef.current?.focus();
  }, []);

  const answers = useMemo<SiteAnswer[]>(() => {
    if (!question.trim() || question.trim().length < 3) return [];
    return findSiteAnswers(question.trim(), 2);
  }, [question]);

  const stayCoveredResult = useMemo(() => {
    if (ageGroup === 'under19' || ageGroup === '65plus') {
      return {
        headline: 'You are likely exempt based on age.',
        detail:
          'New adult work-reporting rules generally do not apply to children, teens under 19, or older adults 65+. Keep your address and renewal mail updated with Maryland DHS or Maryland Health Connection.',
      };
    }
    if (hasExemption !== 'none') {
      return {
        headline: 'You may qualify for an exemption.',
        detail:
          'Residents who are pregnant, caring for a young child or family member with a disability, medically unable to work, or experiencing homelessness are often exempt. Ask a DHHS navigator to document your exemption before July 1, 2027.',
      };
    }
    if (monthlyHours === '80plus') {
      return {
        headline: 'You appear to meet the 80-hour monthly threshold.',
        detail:
          'Keep pay stubs, school enrollment letters, job-training confirmations, or volunteer hour logs handy in case you are asked to verify them during renewal.',
      };
    }
    return {
      headline: 'You may need to prepare documentation—but no one loses Medicaid before July 1, 2027.',
      detail:
        'Maryland confirmed adults will not lose or be denied Medicaid through June 30, 2027 for not meeting work-reporting rules. Combining paid work, job training, school, or volunteering (e.g., through Montgomery County Volunteer Center) can count toward 80 monthly hours.',
    };
  }, [ageGroup, hasExemption, monthlyHours]);

  const finderResults = useMemo(() => {
    const inc = parseFloat(monthlyIncome.replace(/[^0-9.]/g, '')) || 0;
    const snapMax = getSnapLimit(householdSize);
    const medMax = getMedicaidLimit(householdSize);
    const meapMax = snapMax * 0.9;

    const programs: { name: string; status: string; note: string }[] = [];
    if (inc <= snapMax) {
      programs.push({
        name: 'Food (SNAP)',
        status: 'May qualify',
        note: `Estimated monthly gross limit for ${householdSize}: about $${snapMax.toLocaleString('en-US')}.`,
      });
    }
    if (inc <= medMax || (hasChildrenOrPregnant && inc <= medMax * 1.45)) {
      programs.push({
        name: 'Health coverage (Medicaid / MCHP)',
        status: 'May qualify',
        note: hasChildrenOrPregnant
          ? 'Higher income limits apply for children and pregnant residents.'
          : `Estimated monthly limit for ${householdSize}: about $${medMax.toLocaleString('en-US')}.`,
      });
    }
    if (inc <= meapMax) {
      programs.push({
        name: 'Energy & Utility Relief (MEAP)',
        status: 'May qualify',
        note: 'Helps lower winter heating and electric bills and prevent shutoffs.',
      });
    }
    if (hasChildrenOrPregnant && inc <= snapMax) {
      programs.push({
        name: 'WIC Nutrition Program',
        status: 'May qualify',
        note: 'Healthy foods and nutrition support for pregnant people and children under age 5.',
      });
    }
    programs.push({
      name: 'Local Food Hubs & Free Assistance',
      status: 'Open to all',
      note: 'No income paperwork required at many neighborhood food distribution sites. Call 311 for locations near your ZIP code.',
    });
    return programs;
  }, [householdSize, monthlyIncome, hasChildrenOrPregnant]);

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
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-12 lg:pt-8 lg:pb-14 space-y-5">
          {visualEditMode && (
            <WixHeroEditButton onClick={onEditHero} inverted label="Edit HHS hero" />
          )}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <nav
              aria-label="Breadcrumb"
              className="flex items-center gap-2 text-xs sm:text-sm opacity-90"
            >
              <button
                type="button"
                onClick={onGoHome}
                className="hover:underline underline-offset-4 cursor-pointer min-h-[36px] inline-flex items-center"
              >
                Home
              </button>
              <span aria-hidden="true">/</span>
              <span className="font-semibold">Health &amp; Human Services</span>
            </nav>
            <button
              type="button"
              onClick={onGoHome}
              className="inline-flex items-center gap-2 text-sm font-medium hover:underline underline-offset-4 min-h-[36px] opacity-90 cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              <span>Back to home</span>
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
            <div className="lg:col-span-7 flex flex-col justify-center space-y-4">
              {heroOverride?.kicker?.trim() && (
                <p className="text-xs font-semibold uppercase tracking-wide opacity-85">
                  {heroOverride.kicker.trim()}
                </p>
              )}
              <button
                type="button"
                onClick={() => jumpTo('check')}
                className="text-left inline-flex flex-wrap items-center gap-2 text-xs sm:text-sm bg-black/20 hover:bg-black/30 rounded-lg px-3.5 py-2 transition-colors cursor-pointer self-start"
              >
                <strong className="font-semibold">Jan 1, 2027 update:</strong>
                <span>
                  New Medicaid work rules. No one loses Medicaid for them before July 1, 2027. Check
                  if they apply to you
                </span>
                <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
              </button>

              <h1
                ref={headingRef}
                tabIndex={-1}
                className="font-display text-3xl sm:text-4xl lg:text-[2.85rem] font-semibold leading-[1.12] tracking-tight max-w-2xl focus:outline-none"
              >
                {heroOverride?.title?.trim() || 'Food, health coverage and help with bills'}
              </h1>
              <p className="text-base sm:text-lg opacity-90 leading-relaxed max-w-[58ch]">
                {heroOverride?.subtitle?.trim() ||
                  'Find answers from Montgomery County and Maryland benefit guides—no sign-in required, nothing you enter is saved, and you can talk to a person anytime.'}
              </p>

              <nav
                aria-label="On this page"
                className="flex flex-wrap gap-x-5 gap-y-2 text-sm font-semibold"
              >
                {[
                  { label: 'Stay Covered check', id: 'check' },
                  { label: 'What can I get?', id: 'finder' },
                  { label: 'Apply or renew', id: 'benefits' },
                  { label: 'Talk to a person', id: 'help' },
                ].map((link) => (
                  <button
                    key={link.id}
                    type="button"
                    onClick={() => jumpTo(link.id)}
                    className="underline underline-offset-4 hover:opacity-80 cursor-pointer py-1"
                  >
                    {link.label}
                  </button>
                ))}
              </nav>
            </div>

            <figure className="lg:col-span-5 flex flex-col">
              <div className="relative flex-1 min-h-[240px] sm:min-h-[280px] rounded-xl overflow-hidden border border-white/25">
                <AccessibleImage
                  src={resolveMediaImageSrc({
                    imageKey: hubMedia?.imageKey,
                    imageUrl: hubMedia?.imageUrl,
                    fallbackKey: 'hhsCommunityCare',
                  })}
                  alt={hubMedia?.imageAlt || COUNTY_MEDIA_MAP.hhsCommunityCare.defaultAlt}
                  className="w-full h-full object-cover"
                  fallbackLabel="Montgomery County Community Health and Family Resource Center"
                />
              </div>
              <figcaption className="mt-2 text-xs opacity-85 leading-snug">
                {hubMedia?.caption ||
                  'SNAP, Medicaid, family care, senior services, and 24/7 crisis support.'}
              </figcaption>
            </figure>
          </div>

          {/* Instant Benefits Answer Bar (grounded in site content) */}
          <form
            role="search"
            onSubmit={(e) => {
              e.preventDefault();
              setShowAnswer(true);
            }}
            className="max-w-3xl pt-2 space-y-2.5"
          >
            <label htmlFor="hhs-ask" className="block text-sm font-medium opacity-95">
              Search benefit rules &amp; answers already on this site
            </label>
            <div className="flex flex-col sm:flex-row gap-2.5">
              <div className="relative flex-1">
                <Search
                  className="w-5 h-5 text-muted-ink absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  id="hhs-ask"
                  type="search"
                  value={question}
                  onChange={(e) => {
                    setQuestion(e.target.value);
                    setShowAnswer(true);
                  }}
                  placeholder="Do the new Medicaid rules apply to me?"
                  className="w-full min-h-[50px] pl-11 pr-4 py-2.5 rounded-lg surface-card border border-hairline text-primary-ink placeholder:text-muted-ink text-base"
                />
              </div>
              <button
                type="submit"
                className="min-h-[50px] px-6 py-2.5 rounded-lg surface-card text-primary-ink border border-hairline font-semibold text-sm hover:opacity-90 cursor-pointer whitespace-nowrap"
              >
                Find answer
              </button>
            </div>

            <div className="flex flex-wrap gap-2">
              {[
                'Do the new Medicaid rules apply to me?',
                'What counts toward 80 hours?',
                'Energy relief utility bill',
              ].map((sample) => (
                <button
                  key={sample}
                  type="button"
                  onClick={() => {
                    setQuestion(sample);
                    setShowAnswer(true);
                  }}
                  className="bg-black/20 hover:bg-black/30 rounded-md px-3 py-1.5 text-xs font-medium cursor-pointer"
                >
                  {sample}
                </button>
              ))}
            </div>

            {showAnswer && question.trim().length >= 3 && (
              <div
                aria-live="polite"
                className="surface-card text-primary-ink border border-hairline rounded-xl p-5 space-y-3"
              >
                {answers.length === 0 ? (
                  <p className="text-sm text-secondary-ink">
                    No direct answer matched &ldquo;{question}&rdquo;. Try the Stay Covered check
                    below or call <strong>311</strong> for live help in 150+ languages.
                  </p>
                ) : (
                  answers.map((ans) => (
                    <div key={ans.id} className="space-y-1">
                      <p className="text-xs font-medium text-muted-ink">{ans.sourceLabel}</p>
                      <p className="text-sm font-semibold text-primary-ink">{ans.question}</p>
                      <p className="text-sm text-secondary-ink leading-relaxed">{ans.answer}</p>
                    </div>
                  ))
                )}
              </div>
            )}
          </form>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16 space-y-16">
        {/* Tool 1: Stay Covered Check */}
        <section
          id="check"
          className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start scroll-mt-24"
        >
          <div className="lg:col-span-5 space-y-3.5">
            <p className="text-xs font-medium text-muted-ink">3 minutes · no sign-in · nothing saved</p>
            <h2 className="font-display text-2xl sm:text-3xl font-semibold text-primary-ink">
              Have or want Medicaid or SNAP? See if the new rules apply to you
            </h2>
            <p className="text-base text-secondary-ink leading-relaxed">
              Answer three quick questions to see whether new work-reporting rules likely apply,
              whether you may be exempt, and what to keep ready.
            </p>
            <button
              type="button"
              onClick={() => jumpTo('help')}
              className="text-sm font-semibold accent-text underline underline-offset-4 cursor-pointer"
            >
              Rather talk to a person?
            </button>
          </div>

          <div className="lg:col-span-7 surface-card border border-hairline rounded-xl p-6 sm:p-8">
            <p className="text-xs font-medium text-muted-ink">Stay Covered check</p>
            <h3 className="mt-1 text-xl sm:text-2xl font-semibold text-primary-ink">
              See whether the new work rules apply to you
            </h3>

            {!checkOpen && !checkDone && (
              <div className="mt-4 space-y-4">
                <p className="text-sm text-secondary-ink leading-relaxed">
                  Covers new SNAP and Medicaid work-reporting rules. Nothing you enter is saved or
                  sent anywhere.
                </p>
                <button
                  type="button"
                  onClick={() => setCheckOpen(true)}
                  className="btn-civic-primary min-h-[48px] px-6 py-2.5 rounded-lg text-sm font-semibold cursor-pointer"
                >
                  Start the check
                </button>
                <p className="text-xs text-muted-ink leading-relaxed">
                  Maryland announced on November 20, 2026 that adults will not lose or be denied
                  Medicaid through June 30, 2027 for not meeting the new work-reporting rules.
                </p>
              </div>
            )}

            {checkOpen && !checkDone && (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  setCheckDone(true);
                }}
                className="mt-5 space-y-5"
              >
                <div>
                  <span className="block text-sm font-semibold text-primary-ink mb-2">
                    1. Which age group applies to you?
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {(
                      [
                        { id: 'under19', label: 'Under 19' },
                        { id: '19to64', label: '19 to 64' },
                        { id: '65plus', label: '65 or older' },
                      ] as const
                    ).map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        aria-pressed={ageGroup === opt.id}
                        onClick={() => setAgeGroup(opt.id)}
                        className={`min-h-[42px] px-4 py-2 rounded-lg text-sm font-medium border cursor-pointer ${
                          ageGroup === opt.id
                            ? 'btn-civic-primary border-transparent'
                            : 'surface-canvas border-hairline text-secondary-ink'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="hhs-exemption"
                    className="block text-sm font-semibold text-primary-ink mb-1.5"
                  >
                    2. Do any of these describe you?
                  </label>
                  <select
                    id="hhs-exemption"
                    value={hasExemption}
                    onChange={(e) => setHasExemption(e.target.value)}
                    className="w-full min-h-[46px] px-3.5 py-2 rounded-lg surface-canvas border border-hairline text-sm text-primary-ink"
                  >
                    <option value="none">None of these apply right now</option>
                    <option value="pregnant">Pregnant or recently gave birth</option>
                    <option value="caregiver">Caring for a young child or disabled family member</option>
                    <option value="disability">Receiving disability or medically unable to work</option>
                    <option value="housing">Experiencing homelessness or unstable housing</option>
                  </select>
                </div>

                <div>
                  <span className="block text-sm font-semibold text-primary-ink mb-2">
                    3. Combined work, school, training, or volunteer hours each month
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {(
                      [
                        { id: '80plus', label: '80+ hours/month' },
                        { id: 'under80', label: 'Under 80 hours' },
                        { id: 'unsure', label: 'Not sure' },
                      ] as const
                    ).map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        aria-pressed={monthlyHours === opt.id}
                        onClick={() => setMonthlyHours(opt.id)}
                        className={`min-h-[42px] px-4 py-2 rounded-lg text-sm font-medium border cursor-pointer ${
                          monthlyHours === opt.id
                            ? 'btn-civic-primary border-transparent'
                            : 'surface-canvas border-hairline text-secondary-ink'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex flex-wrap gap-3">
                  <button
                    type="submit"
                    className="btn-civic-primary min-h-[46px] px-6 py-2 rounded-lg text-sm font-semibold cursor-pointer"
                  >
                    See my result
                  </button>
                  <button
                    type="button"
                    onClick={() => setCheckOpen(false)}
                    className="btn-civic-secondary min-h-[46px] px-5 py-2 rounded-lg text-sm font-semibold cursor-pointer"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            )}

            {checkDone && (
              <div className="mt-5 surface-canvas border border-hairline rounded-xl p-5 space-y-3">
                <p className="flex items-start gap-2 text-base font-semibold text-primary-ink">
                  <CheckCircle2 className="w-5 h-5 accent-text shrink-0 mt-0.5" aria-hidden="true" />
                  <span>{stayCoveredResult.headline}</span>
                </p>
                <p className="text-sm text-secondary-ink leading-relaxed">
                  {stayCoveredResult.detail}
                </p>
                <div className="pt-2 flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={() => onOpenMC311('Health & Energy Assistance Referral')}
                    className="btn-civic-primary min-h-[42px] px-4 py-2 rounded-lg text-sm font-semibold cursor-pointer"
                  >
                    Talk with a DHHS navigator
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setCheckDone(false);
                      setCheckOpen(true);
                    }}
                    className="inline-flex items-center gap-1.5 text-sm font-semibold accent-text underline underline-offset-4 cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Check again</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </section>

        {/* Tool 2: Benefits Finder */}
        <section
          id="finder"
          className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start pt-8 border-t border-hairline scroll-mt-24"
        >
          <div className="lg:col-span-7 surface-card border border-hairline rounded-xl p-6 sm:p-8 order-2 lg:order-1">
            <p className="text-xs font-medium text-muted-ink">Benefits finder</p>
            <h3 className="mt-1 text-xl sm:text-2xl font-semibold text-primary-ink">
              Find out what your household may get
            </h3>

            {!finderOpen && !finderDone && (
              <div className="mt-4 space-y-4">
                <p className="text-sm text-secondary-ink leading-relaxed">
                  Compares your household size and approximate monthly income with typical limits
                  for food, health coverage, energy relief, and nutrition support. Nothing is saved.
                </p>
                <button
                  type="button"
                  onClick={() => setFinderOpen(true)}
                  className="btn-civic-primary min-h-[48px] px-6 py-2.5 rounded-lg text-sm font-semibold cursor-pointer"
                >
                  Start finder
                </button>
              </div>
            )}

            {finderOpen && !finderDone && (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  setFinderDone(true);
                }}
                className="mt-5 space-y-4"
              >
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="hhs-size"
                      className="block text-sm font-semibold text-primary-ink mb-1.5"
                    >
                      Household size
                    </label>
                    <select
                      id="hhs-size"
                      value={householdSize}
                      onChange={(e) => setHouseholdSize(Number(e.target.value))}
                      className="w-full min-h-[46px] px-3.5 py-2 rounded-lg surface-canvas border border-hairline text-sm text-primary-ink tabular-nums"
                    >
                      {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
                        <option key={n} value={n}>
                          {n} {n === 1 ? 'person' : 'people'}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label
                      htmlFor="hhs-income"
                      className="block text-sm font-semibold text-primary-ink mb-1.5"
                    >
                      Approx. monthly income before taxes ($)
                    </label>
                    <input
                      id="hhs-income"
                      type="number"
                      min="0"
                      value={monthlyIncome}
                      onChange={(e) => setMonthlyIncome(e.target.value)}
                      className="w-full min-h-[46px] px-3.5 py-2 rounded-lg surface-canvas border border-hairline text-sm text-primary-ink tabular-nums"
                    />
                  </div>
                </div>

                <label className="flex items-start gap-2.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={hasChildrenOrPregnant}
                    onChange={(e) => setHasChildrenOrPregnant(e.target.checked)}
                    className="mt-0.5 w-4 h-4 accent-[var(--accent-primary)]"
                  />
                  <span className="text-sm text-secondary-ink">
                    My household includes children under 19 or someone who is pregnant.
                  </span>
                </label>

                <div className="flex flex-wrap gap-3 pt-1">
                  <button
                    type="submit"
                    className="btn-civic-primary min-h-[46px] px-6 py-2 rounded-lg text-sm font-semibold cursor-pointer"
                  >
                    Show programs
                  </button>
                  <button
                    type="button"
                    onClick={() => setFinderOpen(false)}
                    className="btn-civic-secondary min-h-[46px] px-5 py-2 rounded-lg text-sm font-semibold cursor-pointer"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            )}

            {finderDone && (
              <div className="mt-5 space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <h4 className="text-base font-semibold text-primary-ink">
                    Programs you may qualify for ({householdSize} people)
                  </h4>
                  <button
                    type="button"
                    onClick={() => {
                      setFinderDone(false);
                      setFinderOpen(true);
                    }}
                    className="text-sm font-semibold accent-text underline underline-offset-4 cursor-pointer"
                  >
                    Edit answers
                  </button>
                </div>
                <ul className="divide-y divide-[var(--border-hairline)] surface-canvas border border-hairline rounded-xl px-4">
                  {finderResults.map((prog) => (
                    <li key={prog.name} className="py-3.5 space-y-1">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-sm font-semibold text-primary-ink">{prog.name}</span>
                        <span
                          className="text-xs font-semibold"
                          style={{ color: 'var(--accent-green)' }}
                        >
                          {prog.status}
                        </span>
                      </div>
                      <p className="text-xs sm:text-sm text-secondary-ink">{prog.note}</p>
                    </li>
                  ))}
                </ul>
                <p className="text-xs text-muted-ink">
                  Estimates only—official eligibility is determined by Maryland DHS and Montgomery
                  County DHHS.
                </p>
              </div>
            )}
          </div>

          <div className="lg:col-span-5 space-y-3.5 order-1 lg:order-2 lg:pt-6">
            <p className="text-xs font-medium text-muted-ink">2 minutes · no sign-in · nothing saved</p>
            <h2 className="font-display text-2xl sm:text-3xl font-semibold text-primary-ink">
              Not sure what to apply for?
            </h2>
            <p className="text-base text-secondary-ink leading-relaxed">
              See which food, health coverage, energy, and nutrition programs fit your household—plus
              where to get free one-on-one help applying.
            </p>
            <button
              type="button"
              onClick={onOpenHousing}
              className="text-sm font-semibold accent-text underline underline-offset-4 cursor-pointer"
            >
              Need rent or eviction help? Open Housing Support
            </button>
          </div>
        </section>

        {/* Apply, Renew & Talk to a Person */}
        <section
          id="benefits"
          className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start pt-8 border-t border-hairline scroll-mt-24"
        >
          <div className="lg:col-span-7 space-y-4">
            <h2 className="font-display text-2xl sm:text-3xl font-semibold text-primary-ink">
              Apply, renew or check a benefit
            </h2>
            <div className="surface-card border border-hairline rounded-xl divide-y divide-[var(--border-hairline)] overflow-hidden">
              {BENEFIT_ROWS.map((row) => (
                <article
                  key={row.name}
                  className="p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="min-w-0">
                    <p className="text-xs font-medium text-muted-ink">{row.note}</p>
                    <h3 className="mt-1 text-base sm:text-lg font-semibold text-primary-ink">
                      {row.name}
                    </h3>
                    <p className="mt-1 text-sm text-secondary-ink leading-relaxed">{row.desc}</p>
                  </div>
                  {row.phone ? (
                    <a
                      href={`tel:${row.phone.replace(/[^0-9]/g, '')}`}
                      className="btn-civic-secondary min-h-[42px] px-4 py-2 rounded-lg text-sm font-semibold whitespace-nowrap shrink-0 self-start sm:self-center inline-flex items-center tabular-nums"
                    >
                      {row.actionLabel}
                    </a>
                  ) : (
                    <button
                      type="button"
                      onClick={() => onOpenMC311(row.topic)}
                      className="btn-civic-secondary min-h-[42px] px-4 py-2 rounded-lg text-sm font-semibold whitespace-nowrap shrink-0 self-start sm:self-center cursor-pointer"
                    >
                      {row.actionLabel}
                    </button>
                  )}
                </article>
              ))}
            </div>
          </div>

          <aside id="help" className="lg:col-span-5 space-y-5 scroll-mt-24">
            <div className="surface-card border border-hairline rounded-xl p-6 space-y-4">
              <h2 className="font-display text-2xl font-semibold text-primary-ink">
                Talk to a person
              </h2>
              <ul className="divide-y divide-[var(--border-hairline)]">
                {CONTACTS.map((c) => (
                  <li key={c.name} className="py-3.5 first:pt-0 last:pb-0 space-y-1">
                    <p className="text-sm font-semibold text-primary-ink">{c.name}</p>
                    <p className="text-xs sm:text-sm text-secondary-ink leading-relaxed">
                      {c.desc}
                    </p>
                    <p className="text-sm font-semibold accent-text flex items-center gap-1.5 tabular-nums pt-0.5">
                      <Phone className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      <a
                        href={`tel:${c.phone.replace(/[^0-9]/g, '')}`}
                        className="hover:underline underline-offset-4"
                      >
                        {c.phone}
                      </a>
                      {c.altPhone && (
                        <span className="text-muted-ink font-normal">({c.altPhone})</span>
                      )}
                    </p>
                  </li>
                ))}
              </ul>
            </div>

            <div className="surface-card border border-hairline rounded-xl p-6 space-y-2.5 text-sm text-secondary-ink">
              <h3 className="text-base font-semibold text-primary-ink">Visit DHHS</h3>
              <p className="flex items-start gap-2">
                <MapPin className="w-4 h-4 text-muted-ink shrink-0 mt-0.5" aria-hidden="true" />
                <span>401 Hungerford Drive, Rockville, MD 20850</span>
              </p>
              <p className="text-xs text-muted-ink">Mon–Fri, 8:30 AM – 5:00 PM · TTY 301-251-4850</p>
              <button
                type="button"
                onClick={() => onOpenDepartment('dhhs')}
                className="inline-flex items-center gap-1.5 font-semibold accent-text underline underline-offset-4 pt-1 cursor-pointer"
              >
                <span>Open DHHS department page</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </aside>
        </section>
      </div>
    </div>
  );
}

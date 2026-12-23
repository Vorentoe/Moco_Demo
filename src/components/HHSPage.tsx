import { useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ExternalLink,
  MapPin,
  Phone,
  RotateCcw,
  Search,
} from 'lucide-react';
import { OfficialSourceLink } from './OfficialSourceLink';
import { useLandOnSection, type PageSection } from '../lib/useLandOnSection';
import { findSiteAnswers, type SiteAnswer } from '../utils/answerFinder';
import type { CMSHubMedia, CMSPageHeroOverride } from '../types/cms';
import { findPrograms } from '../data/benefitLimits';
import { toolTranslator, translateToolText, type ToolText } from '../data/toolTranslations';
import type { LanguageCode } from '../types/county';
import { COUNTY_MEDIA_MAP, resolveMediaImageSrc } from '../lib/countyMedia';
import { AccessibleImage } from './AccessibleImage';
import { DataText } from './DataText';
import { WixHeroEditButton } from './WixHeroEditButton';

interface HHSPageProps {
  language: LanguageCode;
  section?: PageSection | null;
  hubMedia?: CMSHubMedia;
  heroOverride?: CMSPageHeroOverride;
  visualEditMode?: boolean;
  onEditHero?: () => void;
  onGoHome: () => void;
  onOpenMC311: (topic?: string) => void;
  onOpenDepartment: (id: string) => void;
  onOpenHousing: () => void;
}

interface BenefitRow {
  name: ToolText;
  note: ToolText;
  desc: ToolText;
  actionLabel: ToolText;
  /** One of these says where the button goes. */
  url?: string;
  section?: string;
  phone?: string;
}

const BENEFIT_ROWS: BenefitRow[] = [
  {
    name: 'Food (SNAP)',
    note: 'Apply online',
    desc: 'Monthly funds on an EBT card to buy groceries.',
    actionLabel: 'Apply for SNAP',
    url: 'https://benefits.maryland.gov/home/',
  },
  {
    name: 'Health coverage (Medicaid)',
    note: 'Rules update Jan 1, 2027',
    desc: 'Free or low-cost health insurance for adults, children, and pregnant people. Adults will not lose Medicaid before July 1, 2027 over new work-reporting rules.',
    actionLabel: 'Check Medicaid rules',
    section: 'check',
  },
  {
    name: 'Energy & Utility Relief (MEAP)',
    note: 'Seasonal assistance',
    desc: 'Helps income-eligible households lower winter heating and electric bills and avoid utility shutoffs.',
    actionLabel: 'See how to apply',
    url: 'https://dhs.maryland.gov/office-of-home-energy-programs/apply-energy-assistance/',
  },
  {
    name: 'WIC (Women, Infants & Children)',
    note: 'Nutrition support',
    desc: 'Supplemental healthy foods, nutrition counseling, and breastfeeding support for pregnant people, new parents, and children under 5.',
    actionLabel: 'See how to apply',
    url: 'https://health.maryland.gov/phpa/wic/Pages/wic-apply.aspx',
  },
  {
    name: '24/7 Behavioral Health & Crisis Center',
    note: 'Free · Confidential',
    desc: 'Immediate walk-in and phone support for mental health or substance-use crises—no appointment required.',
    actionLabel: 'Call 240-777-4000',
    phone: '240-777-4000',
  },
];

interface Contact {
  /** Helpline names that are not translated stay in English. */
  name: string;
  desc: ToolText;
  phone: string;
  altPhone?: string;
}

const CONTACTS: Contact[] = [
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

const SAMPLE_QUESTIONS: ToolText[] = [
  'Do the new Medicaid rules apply to me?',
  'What counts toward 80 hours?',
  'Energy relief utility bill',
];

/**
 * Medicaid work rules, checked Dec 22, 2026.
 * Who is exempt and what counts: https://www.marylandhealthconnection.gov/checkin/
 * No loss of coverage through June 30, 2027 (Maryland Department of Health, Nov 20, 2026):
 * MEDICAID_DELAY_URL below.
 * SNAP has separate work rules, already in effect since Nov 1, 2025: SNAP_WORK_RULES_URL below.
 */
const MEDICAID_CHECKIN_URL = 'https://www.marylandhealthconnection.gov/checkin/';
const MEDICAID_DELAY_URL =
  'https://health.maryland.gov/newsroom/Pages/Maryland%20to%20delay%20enforcement%20of%20new%20Medicaid%20work%20requirements%20through%20June%2030,%202027,%20helping%20Marylanders%20maintain%20coverage.aspx';
const SNAP_WORK_RULES_URL = 'https://dhs.maryland.gov/important-changes-snap-benefits/';

function OfficialLink({ href, children, newTab = '(opens in a new tab)' }: { href: string; children: string; newTab?: string }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex items-center gap-1.5 text-sm font-semibold accent-text underline underline-offset-4"
    >
      <span>
        {children}
        <span className="sr-only"> {newTab}</span>
      </span>
      <ExternalLink className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
    </a>
  );
}

export function HHSPage({
  language,
  section,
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
  const tr = toolTranslator(language);
  // Split around the number, which is shown in bold.
  const [noAnswerBefore, noAnswerAfter] = tr(
    'No direct answer matched “{question}”. Try the Stay Covered check below or call 311 for live help in 150+ languages.',
  ).split('311');
  const fromData = (english: string) => translateToolText(language, english);

  // Instant benefits Q&A
  const [question, setQuestion] = useState('');
  const [showAnswer, setShowAnswer] = useState(false);

  // Tool 1: Stay Covered work-rules check
  const [checkOpen, setCheckOpen] = useState(false);
  const [checkDone, setCheckDone] = useState(false);
  const [ageGroup, setAgeGroup] = useState<'under19' | '19to64' | '65plus'>('19to64');
  const [hasExemption, setHasExemption] = useState<string>('none');
  const [activity, setActivity] = useState<'meets' | 'below' | 'unsure'>('unsure');

  // Tool 2: Benefits Finder
  const [finderOpen, setFinderOpen] = useState(false);
  const [finderDone, setFinderDone] = useState(false);
  const [householdSize, setHouseholdSize] = useState(2);
  const [monthlyIncome, setMonthlyIncome] = useState('');
  const [hasChildUnder19, setHasChildUnder19] = useState(false);
  const [hasChildUnder5, setHasChildUnder5] = useState(false);
  const [isPregnant, setIsPregnant] = useState(false);

  useLandOnSection(section, headingRef);

  const answers = useMemo<SiteAnswer[]>(() => {
    if (!question.trim() || question.trim().length < 3) return [];
    // Answers are written in English, so look up a translated sample by its English wording.
    const sample = SAMPLE_QUESTIONS.find((text) => translateToolText(language, text) === question.trim());
    return findSiteAnswers(sample ?? question.trim(), 2);
  }, [question, language]);

  const stayCoveredResult = useMemo(() => {
    if (ageGroup === 'under19' || ageGroup === '65plus') {
      return {
        headline: tr('The Medicaid work rules do not apply at your age.'),
        detail:
          tr('They cover some adults ages 19 to 64. Keep your contact information up to date with Maryland Health Connection and complete your renewal on time.'),
      };
    }
    if (hasExemption !== 'none') {
      return {
        headline: tr('You may not have to meet the work rules.'),
        detail:
          tr('Maryland Health Connection makes the decision and may ask you for proof. Read any letter or email from them, and reply by the date it gives.'),
      };
    }
    if (activity === 'meets') {
      return {
        headline: tr('You may already meet the work rules.'),
        detail:
          tr('Maryland Health Connection first checks data it already has. Keep pay stubs, school enrollment letters, and training or volunteer records in case it asks for more proof.'),
      };
    }
    return {
      headline: tr('The work rules may apply to you.'),
      detail:
        tr('You can meet them in a month by earning at least $580 from a job, attending school at least half-time, or completing 80 hours of any mix of paid work, school, job training and volunteering. Maryland will still ask you to verify this from January 2027, but you will not lose or be denied Medicaid through June 30, 2027 for not meeting the work rules.'),
    };
  }, [ageGroup, hasExemption, activity, language]);

  const finderResults = useMemo(
    () =>
      findPrograms({
        size: householdSize,
        monthlyIncome: Number(monthlyIncome),
        hasChildUnder19,
        hasChildUnder5,
        isPregnant,
      }),
    [householdSize, monthlyIncome, hasChildUnder19, hasChildUnder5, isPregnant],
  );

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
        <div className="page-shell pt-6 pb-12 lg:pt-8 lg:pb-14 space-y-5">
          {visualEditMode && (
            <WixHeroEditButton onClick={onEditHero} inverted label="Edit HHS hero" />
          )}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <nav
              aria-label={tr('Breadcrumb')}
              className="flex items-center gap-2 text-xs sm:text-sm opacity-90"
            >
              <button
                type="button"
                onClick={onGoHome}
                className="hover:underline underline-offset-4 cursor-pointer min-h-[36px] inline-flex items-center"
              >
                {tr('Home')}
              </button>
              <span aria-hidden="true">/</span>
              <span className="font-semibold">{tr('Health & Human Services')}</span>
            </nav>
            <button
              type="button"
              onClick={onGoHome}
              className="inline-flex items-center gap-2 text-sm font-medium hover:underline underline-offset-4 min-h-[36px] opacity-90 cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              <span>{tr('Back to home')}</span>
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
            <div className="lg:col-span-7 flex flex-col justify-center space-y-4">
              {heroOverride?.kicker?.trim() && (
                <p className="text-xs font-semibold uppercase tracking-wide opacity-85">
                  <DataText language={language} text={heroOverride.kicker.trim()} />
                </p>
              )}
              <button
                type="button"
                onClick={() => jumpTo('check')}
                className="text-left inline-flex flex-wrap items-center gap-2 text-xs sm:text-sm bg-black/20 hover:bg-black/30 rounded-lg px-3.5 py-2 transition-colors cursor-pointer self-start"
              >
                <strong className="font-semibold">{tr('Jan 1, 2027 update:')}</strong>
                <span>
                  {tr('New Medicaid work rules. No one loses Medicaid for them before July 1, 2027. Check if they apply to you')}
                </span>
                <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
              </button>

              <h1
                ref={headingRef}
                tabIndex={-1}
                className="font-display text-3xl sm:text-4xl lg:text-[2.85rem] font-semibold leading-[1.12] tracking-tight max-w-2xl focus:outline-none"
              >
                <DataText language={language} text={heroOverride?.title?.trim() || 'Food, health coverage and help with bills'} />
              </h1>
              <p className="text-base sm:text-lg opacity-90 leading-relaxed max-w-[58ch]">
                <DataText
                  language={language}
                  text={
                    heroOverride?.subtitle?.trim() ||
                    'Find answers from Montgomery County and Maryland benefit guides—no sign-in required, nothing you enter is saved, and you can call 311 to talk to a person on weekdays.'
                  }
                />
              </p>

              <nav
                aria-label={tr('On this page')}
                className="flex flex-wrap gap-x-5 gap-y-2 text-sm font-semibold"
              >
                {[
                  { label: tr('Stay Covered check'), id: 'check' },
                  { label: tr('What can I get?'), id: 'finder' },
                  { label: tr('Apply or renew'), id: 'benefits' },
                  { label: tr('Talk to a person'), id: 'help' },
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
                  alt={fromData(hubMedia?.imageAlt || COUNTY_MEDIA_MAP.hhsCommunityCare.defaultAlt)}
                  className="w-full h-full object-cover"
                  fallbackLabel={tr('Montgomery County Community Health and Family Resource Center')}
                />
              </div>
              <figcaption className="mt-2 text-xs opacity-85 leading-snug">
                <DataText
                  language={language}
                  text={hubMedia?.caption || 'SNAP, Medicaid, family care, senior services, and 24/7 crisis support.'}
                />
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
              {tr('Search benefit rules & answers already on this site')}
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
                  placeholder={tr('Do the new Medicaid rules apply to me?')}
                  className="w-full min-h-[50px] pl-11 pr-4 py-2.5 rounded-lg surface-card border border-hairline text-primary-ink placeholder:text-muted-ink text-base"
                />
              </div>
              <button
                type="submit"
                className="min-h-[50px] px-6 py-2.5 rounded-lg surface-card text-primary-ink border border-hairline font-semibold text-sm hover:opacity-90 cursor-pointer whitespace-nowrap"
              >
                {tr('Find answer')}
              </button>
            </div>

            <div className="flex flex-wrap gap-2">
              {SAMPLE_QUESTIONS.map((text) => tr(text)).map((sample) => (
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
                    {noAnswerBefore.replace('{question}', () => question)}
                    <strong>311</strong>
                    {noAnswerAfter}
                  </p>
                ) : (
                  <>
                    {language !== 'en' && (
                      <p className="text-sm text-secondary-ink">
                        {tr('These answers are in English. Call 311 and ask for an interpreter.')}
                      </p>
                    )}
                    {answers.map((ans) => (
                      <div key={ans.id} lang="en" className="space-y-1">
                        <p className="text-xs font-medium text-muted-ink">{ans.sourceLabel}</p>
                        <p className="text-sm font-semibold text-primary-ink">{ans.question}</p>
                        <p className="text-sm text-secondary-ink leading-relaxed">{ans.answer}</p>
                        <OfficialSourceLink
                          href={ans.officialLink?.url}
                          label={ans.officialLink?.label ?? ''}
                        />
                      </div>
                    ))}
                  </>
                )}
              </div>
            )}
          </form>
        </div>
      </section>

      <div className="page-shell py-12 lg:py-16 space-y-16">
        {/* Tool 1: Stay Covered Check */}
        <section
          id="check"
          className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start scroll-mt-24"
        >
          <div className="lg:col-span-5 space-y-3.5">
            <p className="text-xs font-medium text-muted-ink">{tr('3 minutes · no sign-in · nothing saved')}</p>
            <h2 className="font-display text-2xl sm:text-3xl font-semibold text-primary-ink">
              {tr('Have or want Medicaid? See if the new work rules apply to you')}
            </h2>
            <p className="text-base text-secondary-ink leading-relaxed">
              {tr('Answer three quick questions to see whether the new Medicaid work rules may apply, whether you may be exempt, and what to keep ready.')}
            </p>
            <p className="text-sm text-secondary-ink leading-relaxed">
              {tr('Get SNAP? SNAP has its own work rules, in effect since November 1, 2025. They cover some adults up to age 64. If they apply to you and you do not meet them, you can get SNAP for only three months.')}
            </p>
            <p>
              <OfficialLink newTab={tr('(opens in a new tab)')} href={SNAP_WORK_RULES_URL}>{tr('Read the SNAP work rules')}</OfficialLink>
            </p>
            <button
              type="button"
              onClick={() => jumpTo('help')}
              className="text-sm font-semibold accent-text underline underline-offset-4 cursor-pointer"
            >
              {tr('Rather talk to a person?')}
            </button>
          </div>

          <div className="lg:col-span-7 surface-card border border-hairline rounded-xl p-6 sm:p-8">
            <p className="text-xs font-medium text-muted-ink">{tr('Stay Covered check')}</p>
            <h3 className="mt-1 text-xl sm:text-2xl font-semibold text-primary-ink">
              {tr('See whether the Medicaid work rules may apply to you')}
            </h3>

            {!checkOpen && !checkDone && (
              <div className="mt-4 space-y-4">
                <p className="text-sm text-secondary-ink leading-relaxed">
                  {tr('Covers the Medicaid work rules that start January 1, 2027. Nothing you enter is saved or sent anywhere.')}
                </p>
                <button
                  type="button"
                  onClick={() => setCheckOpen(true)}
                  className="btn-civic-primary min-h-[48px] px-6 py-2.5 rounded-lg text-sm font-semibold cursor-pointer"
                >
                  {tr('Start the check')}
                </button>
                <p className="text-xs text-muted-ink leading-relaxed">
                  {tr('Maryland announced on November 20, 2026 that adults will not lose or be denied Medicaid through June 30, 2027 for not meeting the new work-reporting rules. Other Medicaid changes still start January 1, 2027, including renewals every six months for some adults.')}
                </p>
                <OfficialLink newTab={tr('(opens in a new tab)')} href={MEDICAID_DELAY_URL}>{tr('Read the state announcement')}</OfficialLink>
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
                    {tr('1. Which age group applies to you?')}
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {(
                      [
                        { id: 'under19', label: tr('Under 19') },
                        { id: '19to64', label: tr('19 to 64') },
                        { id: '65plus', label: tr('65 or older') },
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
                    {tr('2. Do any of these describe you?')}
                  </label>
                  <select
                    id="hhs-exemption"
                    value={hasExemption}
                    onChange={(e) => setHasExemption(e.target.value)}
                    className="w-full min-h-[46px] px-3.5 py-2 rounded-lg surface-canvas border border-hairline text-sm text-primary-ink"
                  >
                    <option value="none">{tr('None of these apply right now')}</option>
                    <option value="pregnant">{tr('Pregnant, or gave birth in the past 12 months')}</option>
                    <option value="caregiver">
                      {tr('Caring for a child under 14 or a person with a disability')}
                    </option>
                    <option value="health">
                      {tr('Disability, health condition or substance use treatment that limits work')}
                    </option>
                    <option value="medicare">{tr('Have Medicare Part A or Part B')}</option>
                    <option value="benefits">{tr('Must follow SNAP or TANF work rules')}</option>
                    <option value="veteran">{tr('Veteran with a disability')}</option>
                    <option value="foster">{tr('Under 26 and was in foster care')}</option>
                    <option value="native">{tr('American Indian or Alaska Native')}</option>
                    <option value="jail">{tr('In jail or prison now or in the past 90 days')}</option>
                    <option value="hospital">
                      {tr('Stayed overnight in a hospital or traveled for medical care since last renewal')}
                    </option>
                  </select>
                </div>

                <div>
                  <span className="block text-sm font-semibold text-primary-ink mb-1">
                    {tr('3. Do you do any of these in a month?')}
                  </span>
                  <ul className="mb-2.5 list-disc pl-5 text-sm text-secondary-ink">
                    <li>{tr('Earn at least $580 from a job')}</li>
                    <li>{tr('Go to school at least half-time')}</li>
                    <li>{tr('Complete 80 hours of work, school, job training or volunteering combined')}</li>
                  </ul>
                  <div className="flex flex-wrap gap-2">
                    {(
                      [
                        { id: 'meets', label: tr('Yes, at least one') },
                        { id: 'below', label: tr('No') },
                        { id: 'unsure', label: tr('Not sure') },
                      ] as const
                    ).map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        aria-pressed={activity === opt.id}
                        onClick={() => setActivity(opt.id)}
                        className={`min-h-[42px] px-4 py-2 rounded-lg text-sm font-medium border cursor-pointer ${
                          activity === opt.id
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
                    {tr('See my result')}
                  </button>
                  <button
                    type="button"
                    onClick={() => setCheckOpen(false)}
                    className="btn-civic-secondary min-h-[46px] px-5 py-2 rounded-lg text-sm font-semibold cursor-pointer"
                  >
                    {tr('Cancel')}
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
                <OfficialLink newTab={tr('(opens in a new tab)')} href={MEDICAID_CHECKIN_URL}>
                  {tr('Check with Maryland Health Connection')}
                </OfficialLink>
                <div className="pt-2 flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={() => onOpenMC311('Health & Energy Assistance Referral')}
                    className="btn-civic-primary min-h-[42px] px-4 py-2 rounded-lg text-sm font-semibold cursor-pointer"
                  >
                    {tr('Contact 311 for help')}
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
                    <span>{tr('Check again')}</span>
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
            <p className="text-xs font-medium text-muted-ink">{tr('Benefits finder')}</p>
            <h3 className="mt-1 text-xl sm:text-2xl font-semibold text-primary-ink">
              {tr('Find out what your household may get')}
            </h3>

            {!finderOpen && !finderDone && (
              <div className="mt-4 space-y-4">
                <p className="text-sm text-secondary-ink leading-relaxed">
                  {tr('Compares your household size and monthly income with the current official limits for food, health coverage, energy relief, and nutrition support. Nothing is saved.')}
                </p>
                <button
                  type="button"
                  onClick={() => setFinderOpen(true)}
                  className="btn-civic-primary min-h-[48px] px-6 py-2.5 rounded-lg text-sm font-semibold cursor-pointer"
                >
                  {tr('Start finder')}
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
                      {tr('Household size')}
                    </label>
                    <select
                      id="hhs-size"
                      value={householdSize}
                      onChange={(e) => setHouseholdSize(Number(e.target.value))}
                      className="w-full min-h-[46px] px-3.5 py-2 rounded-lg surface-canvas border border-hairline text-sm text-primary-ink tabular-nums"
                    >
                      {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
                        <option key={n} value={n}>
                          {n} {tr(n === 1 ? 'person' : 'people')}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label
                      htmlFor="hhs-income"
                      className="block text-sm font-semibold text-primary-ink mb-1.5"
                    >
                      {tr('Approx. monthly income before taxes ($)')}
                    </label>
                    <input
                      id="hhs-income"
                      type="number"
                      min="0"
                      step="any"
                      required
                      value={monthlyIncome}
                      onChange={(e) => setMonthlyIncome(e.target.value)}
                      className="w-full min-h-[46px] px-3.5 py-2 rounded-lg surface-canvas border border-hairline text-sm text-primary-ink tabular-nums"
                    />
                  </div>
                </div>

                <fieldset className="space-y-2.5">
                  <legend className="text-sm font-semibold text-primary-ink mb-1.5">
                    {tr('My household includes (check all that apply)')}
                  </legend>
                  {[
                    {
                      label: tr('A child under 5'),
                      checked: hasChildUnder5,
                      onChange: setHasChildUnder5,
                    },
                    {
                      label: tr('A child or teen age 5 to 18'),
                      checked: hasChildUnder19,
                      onChange: setHasChildUnder19,
                    },
                    {
                      label: tr('Someone who is pregnant (do not count the baby in household size)'),
                      checked: isPregnant,
                      onChange: setIsPregnant,
                    },
                  ].map((option) => (
                    <label key={option.label} className="flex items-start gap-2.5 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={option.checked}
                        onChange={(e) => option.onChange(e.target.checked)}
                        className="mt-0.5 w-4 h-4 shrink-0 accent-[var(--accent-primary)]"
                      />
                      <span className="text-sm text-secondary-ink">{option.label}</span>
                    </label>
                  ))}
                </fieldset>

                <div className="flex flex-wrap gap-3 pt-1">
                  <button
                    type="submit"
                    className="btn-civic-primary min-h-[46px] px-6 py-2 rounded-lg text-sm font-semibold cursor-pointer"
                  >
                    {tr('Show programs')}
                  </button>
                  <button
                    type="button"
                    onClick={() => setFinderOpen(false)}
                    className="btn-civic-secondary min-h-[46px] px-5 py-2 rounded-lg text-sm font-semibold cursor-pointer"
                  >
                    {tr('Cancel')}
                  </button>
                </div>
              </form>
            )}

            {finderDone && (
              <div className="mt-5 space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <h4 className="text-base font-semibold text-primary-ink">
                    {tr('Programs you may qualify for')} ({householdSize}{' '}
                    {tr(householdSize === 1 ? 'person' : 'people')})
                  </h4>
                  <button
                    type="button"
                    onClick={() => {
                      setFinderDone(false);
                      setFinderOpen(true);
                    }}
                    className="text-sm font-semibold accent-text underline underline-offset-4 cursor-pointer"
                  >
                    {tr('Edit answers')}
                  </button>
                </div>
                {finderResults.length === 0 ? (
                  <p className="text-sm text-secondary-ink leading-relaxed surface-canvas border border-hairline rounded-xl p-4">
                    {tr('Your income is above the limits we checked for your household size.')}
                  </p>
                ) : (
                  <ul className="divide-y divide-[var(--border-hairline)] surface-canvas border border-hairline rounded-xl px-4">
                    {finderResults.map((prog) => (
                      <li key={prog.name} className="py-4 space-y-2">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="text-sm font-semibold text-primary-ink">{fromData(prog.name)}</span>
                          <span
                            className="text-xs font-semibold"
                            style={{ color: 'var(--accent-green)' }}
                          >
                            {tr('May qualify')}
                          </span>
                        </div>
                        <ul className="text-sm text-primary-ink tabular-nums">
                          {prog.limits.map((limit) => (
                            <li key={limit.label}>
                              {fromData(limit.label)}: ${limit.amount.toLocaleString('en-US')} {tr('a month')}
                            </li>
                          ))}
                        </ul>
                        <p className="text-xs sm:text-sm text-secondary-ink">{fromData(prog.note)}</p>
                        <OfficialLink newTab={tr('(opens in a new tab)')} href={prog.applyUrl}>{fromData(prog.applyLabel)}</OfficialLink>
                        <p className="text-xs text-muted-ink">
                          {tr('Limits:')} {fromData(prog.period)}.{' '}
                          <a
                            href={prog.sourceUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="underline underline-offset-4"
                          >
                            {tr('Official limits')}
                            <span className="sr-only">
                              {' '}
                              {fromData(prog.name)} {tr('(opens in a new tab)')}
                            </span>
                          </a>
                        </p>
                      </li>
                    ))}
                  </ul>
                )}
                <p className="text-sm text-secondary-ink leading-relaxed">
                  {tr('Program not listed? You can still apply. Different limits can apply if someone is 60 or older or has a disability, and people who get SNAP or Medicaid may be able to get WIC. For food near you, call 311.')}
                </p>
                <p className="text-xs text-muted-ink">
                  {tr('This compares income only. Other rules apply, including immigration status, and the state or your local office makes the decision.')}
                </p>
              </div>
            )}
          </div>

          <div className="lg:col-span-5 space-y-3.5 order-1 lg:order-2 lg:pt-6">
            <p className="text-xs font-medium text-muted-ink">{tr('2 minutes · no sign-in · nothing saved')}</p>
            <h2 className="font-display text-2xl sm:text-3xl font-semibold text-primary-ink">
              {tr('Not sure what to apply for?')}
            </h2>
            <p className="text-base text-secondary-ink leading-relaxed">
              {tr('See which food, health coverage, energy, and nutrition programs may fit your household.')}
            </p>
            <button
              type="button"
              onClick={onOpenHousing}
              className="text-sm font-semibold accent-text underline underline-offset-4 cursor-pointer"
            >
              {tr('Need rent or eviction help? Open Housing Support')}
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
              {tr('Apply, renew or check a benefit')}
            </h2>
            <div className="surface-card border border-hairline rounded-xl divide-y divide-[var(--border-hairline)] overflow-hidden">
              {BENEFIT_ROWS.map((row) => (
                <article
                  key={row.name}
                  className="p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="min-w-0">
                    <p className="text-xs font-medium text-muted-ink">{tr(row.note)}</p>
                    <h3 className="mt-1 text-base sm:text-lg font-semibold text-primary-ink">
                      {tr(row.name)}
                    </h3>
                    <p className="mt-1 text-sm text-secondary-ink leading-relaxed">{tr(row.desc)}</p>
                  </div>
                  {row.phone ? (
                    <a
                      href={`tel:${row.phone.replace(/[^0-9]/g, '')}`}
                      className="btn-civic-secondary min-h-[42px] px-4 py-2 rounded-lg text-sm font-semibold whitespace-nowrap shrink-0 self-start sm:self-center inline-flex items-center tabular-nums"
                    >
                      {tr(row.actionLabel)}
                    </a>
                  ) : row.url ? (
                    <a
                      href={row.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn-civic-secondary min-h-[44px] px-4 py-2 rounded-lg text-sm font-semibold whitespace-nowrap shrink-0 self-start sm:self-center inline-flex items-center gap-2"
                    >
                      {tr(row.actionLabel)}
                      <ExternalLink className="w-4 h-4" aria-hidden="true" />
                      <span className="sr-only">{tr('for {program} (opens in a new tab)', { program: tr(row.name) })}</span>
                    </a>
                  ) : (
                    <button
                      type="button"
                      onClick={() => jumpTo(row.section ?? 'help')}
                      className="btn-civic-secondary min-h-[42px] px-4 py-2 rounded-lg text-sm font-semibold whitespace-nowrap shrink-0 self-start sm:self-center cursor-pointer"
                    >
                      {tr(row.actionLabel)}
                    </button>
                  )}
                </article>
              ))}
            </div>
          </div>

          <aside id="help" className="lg:col-span-5 space-y-5 scroll-mt-24">
            <div className="surface-card border border-hairline rounded-xl p-6 space-y-4">
              <h2 className="font-display text-2xl font-semibold text-primary-ink">
                {tr('Talk to a person')}
              </h2>
              <ul className="divide-y divide-[var(--border-hairline)]">
                {CONTACTS.map((c) => (
                  <li key={c.name} className="py-3.5 first:pt-0 last:pb-0 space-y-1">
                    <p className="text-sm font-semibold text-primary-ink">
                      <DataText language={language} text={c.name} />
                    </p>
                    <p className="text-xs sm:text-sm text-secondary-ink leading-relaxed">
                      {tr(c.desc)}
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
              <h3 className="text-base font-semibold text-primary-ink">{tr('Visit DHHS')}</h3>
              <p className="flex items-start gap-2">
                <MapPin className="w-4 h-4 text-muted-ink shrink-0 mt-0.5" aria-hidden="true" />
                <span>401 Hungerford Drive, Rockville, MD 20850</span>
              </p>
              <p className="text-xs text-muted-ink">{tr('Mon–Fri, 8:30 AM – 5:00 PM · TTY 301-251-4850')}</p>
              <button
                type="button"
                onClick={() => onOpenDepartment('dhhs')}
                className="inline-flex items-center gap-1.5 font-semibold accent-text underline underline-offset-4 pt-1 cursor-pointer"
              >
                <span>{tr('Open DHHS department page')}</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </aside>
        </section>
      </div>
    </div>
  );
}

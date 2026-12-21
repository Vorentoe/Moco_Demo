import { useEffect, useRef } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  ExternalLink,
  Mail,
  MapPin,
  Phone,
  Users,
  Vote,
} from 'lucide-react';

import type { CMSHubMedia, CMSPageHeroOverride } from '../types/cms';
import { COUNTY_MEDIA_MAP, resolveMediaImageSrc } from '../lib/countyMedia';
import { AccessibleImage } from './AccessibleImage';
import { WixHeroEditButton } from './WixHeroEditButton';

interface VotingHubPageProps {
  hubMedia?: CMSHubMedia;
  heroOverride?: CMSPageHeroOverride;
  visualEditMode?: boolean;
  onEditHero?: () => void;
  onGoHome: () => void;
  onOpenDepartment: (id: string) => void;
  onOpenMC311: (topic?: string) => void;
}

const VOTER_STEPS = [
  {
    step: '01',
    title: 'Register or Check Your Voter Status',
    desc: 'Verify your current Maryland registration, party affiliation, and address online. Same-day voter registration is also available at Early Voting centers and Election Day polling places with proof of residency.',
    linkLabel: 'Maryland Voter Lookup (MD SBE)',
    href: 'https://voterservices.elections.maryland.gov/VoterSearch',
  },
  {
    step: '02',
    title: 'Choose How You Want to Vote',
    desc: 'Vote by mail-in ballot (request online or by form), visit any Montgomery County Early Voting center regardless of precinct, or vote in person on Election Day (7:00 AM – 8:00 PM).',
    linkLabel: 'Request Mail-In Ballot (MD SBE)',
    href: 'https://voterservices.elections.maryland.gov/OnlineMailinRequest',
  },
  {
    step: '03',
    title: 'Find Your Polling Place or Ballot Drop Box',
    desc: 'Montgomery County installs 50+ secure, 24/7 video-monitored ballot drop boxes at libraries, recreation centers, and community colleges during every election cycle.',
    linkLabel: 'Official Polling Place Locator',
    href: 'https://voterservices.elections.maryland.gov/PollingPlaceSearch',
  },
  {
    step: '04',
    title: 'Accessible & Multilingual Voting Support',
    desc: 'Every voting center offers ballot marking devices with audio/high-contrast screens, curbside voting on request, and official Spanish-language election materials and bilingual election workers.',
    actionLabel: 'Request voting accommodation',
    topic: 'ADA / ASL / Translation Accommodation',
  },
];

export function VotingHubPage({
  hubMedia,
  heroOverride,
  visualEditMode = false,
  onEditHero,
  onGoHome,
  onOpenDepartment,
  onOpenMC311,
}: VotingHubPageProps) {
  const headingRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
    headingRef.current?.focus();
  }, []);

  const heroSrc = resolveMediaImageSrc({
    imageKey: hubMedia?.imageKey,
    imageUrl: hubMedia?.imageUrl,
    fallbackKey: 'votingCivicCenter',
  });
  const heroAlt = hubMedia?.imageAlt || COUNTY_MEDIA_MAP.votingCivicCenter.defaultAlt;
  const heroCaption =
    hubMedia?.caption ||
    'Voter registration, mail-in ballots, drop boxes, and accessible early voting.';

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
            <WixHeroEditButton onClick={onEditHero} label="Edit Elections hero" />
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
              <span className="text-primary-ink font-medium">Elections &amp; Voting</span>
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
                <Vote className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{heroOverride?.kicker?.trim() || 'Montgomery County Board of Elections'}</span>
              </p>
              <h1
                ref={headingRef}
                tabIndex={-1}
                className="font-display text-3xl sm:text-4xl lg:text-[2.75rem] font-semibold text-primary-ink leading-[1.12] tracking-tight focus:outline-none"
              >
                {heroOverride?.title?.trim() || 'Elections & Voting Hub'}
              </h1>
              <p className="text-base sm:text-lg text-secondary-ink leading-relaxed max-w-[60ch]">
                {heroOverride?.subtitle?.trim() ||
                  'Register to vote, request a mail-in ballot, find ballot drop boxes and early voting centers, or apply to serve as a paid Montgomery County Election Judge.'}
              </p>
              <div className="pt-1 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => onOpenDepartment('elections')}
                  className="btn-civic-secondary min-h-[44px] px-5 py-2 rounded-lg text-sm font-semibold cursor-pointer"
                >
                  Board of Elections office info
                </button>
                <button
                  type="button"
                  onClick={() => onOpenMC311('Election Judge Application & Voter Questions')}
                  className="btn-civic-primary min-h-[44px] px-5 py-2 rounded-lg text-sm font-semibold cursor-pointer"
                >
                  Ask a voting question
                </button>
              </div>
            </div>

            <figure className="lg:col-span-5 flex flex-col">
              <div className="relative flex-1 min-h-[240px] sm:min-h-[270px] rounded-xl overflow-hidden border border-hairline">
                <AccessibleImage
                  src={heroSrc}
                  alt={heroAlt}
                  className="w-full h-full object-cover"
                  fallbackLabel="Montgomery County Early Voting Center"
                />
              </div>
              <figcaption className="mt-2 text-xs text-muted-ink leading-snug">
                {heroCaption}
              </figcaption>
            </figure>
          </div>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16 space-y-12">
        {/* 4-Step Voter Readiness Guide */}
        <section className="space-y-5">
          <h2 className="font-display text-2xl sm:text-3xl font-semibold text-primary-ink">
            Your 4-Step Voting Checklist
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {VOTER_STEPS.map((item) => (
              <article
                key={item.step}
                className="surface-card border border-hairline rounded-xl p-6 flex flex-col justify-between gap-4"
              >
                <div className="space-y-2">
                  <span className="font-mono-tabular text-xs font-semibold px-2 py-0.5 rounded accent-soft-bg">
                    Step {item.step}
                  </span>
                  <h3 className="text-lg font-semibold text-primary-ink">{item.title}</h3>
                  <p className="text-sm text-secondary-ink leading-relaxed">{item.desc}</p>
                </div>
                <div className="pt-3 border-t border-hairline">
                  {item.href ? (
                    <a
                      href={item.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-sm font-semibold accent-text underline underline-offset-4 min-h-[36px]"
                    >
                      <span>{item.linkLabel}</span>
                      <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                      <span className="sr-only"> (opens in a new tab)</span>
                    </a>
                  ) : (
                    <button
                      type="button"
                      onClick={() => onOpenMC311(item.topic)}
                      className="text-sm font-semibold accent-text underline underline-offset-4 cursor-pointer min-h-[36px]"
                    >
                      {item.actionLabel}
                    </button>
                  )}
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* Serve as an Election Worker + Contact */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 surface-card border border-hairline rounded-xl p-6 sm:p-8 space-y-4">
            <h2 className="font-display text-2xl font-semibold text-primary-ink flex items-center gap-2.5">
              <Users className="w-6 h-6 accent-text" aria-hidden="true" />
              <span>Serve as a Paid Election Judge or Student Helper</span>
            </h2>
            <p className="text-sm sm:text-base text-secondary-ink leading-relaxed">
              Montgomery County recruits thousands of registered voters—and high school students ages
              16+ (earning SSL hours or a stipend)—to staff Early Voting centers and Election Day
              polling places. Bilingual speakers are especially needed.
            </p>
            <ul className="space-y-2 text-sm text-secondary-ink">
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 accent-text shrink-0 mt-0.5" aria-hidden="true" />
                <span>Paid training plus daily stipend (or Student Service Learning hours)</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 accent-text shrink-0 mt-0.5" aria-hidden="true" />
                <span>Spanish, Chinese, Korean, French, Amharic &amp; ASL volunteers encouraged</span>
              </li>
            </ul>
            <div className="pt-2">
              <button
                type="button"
                onClick={() => onOpenMC311('Election Judge Application & Voter Questions')}
                className="btn-civic-primary min-h-[44px] px-5 py-2.5 rounded-lg text-sm font-semibold cursor-pointer"
              >
                Ask about becoming an Election Judge
              </button>
            </div>
          </div>

          <div className="lg:col-span-5 surface-card border border-hairline rounded-xl p-6 sm:p-8 space-y-4">
            <h2 className="font-display text-xl font-semibold text-primary-ink">
              Board of Elections Office
            </h2>
            <dl className="space-y-3 text-sm">
              <div className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-muted-ink shrink-0 mt-0.5" aria-hidden="true" />
                <dd className="text-secondary-ink">
                  18753 N. Frederick Avenue, Suite 210, Gaithersburg, MD 20879
                </dd>
              </div>
              <div className="flex items-start gap-2.5">
                <Phone className="w-4 h-4 text-muted-ink shrink-0 mt-0.5" aria-hidden="true" />
                <dd className="text-secondary-ink tabular-nums">
                  <a
                    href="tel:2407778500"
                    className="font-semibold accent-text underline underline-offset-4"
                  >
                    240-777-8500
                  </a>{' '}
                  · MD Relay 711
                </dd>
              </div>
              <div className="flex items-start gap-2.5">
                <Mail className="w-4 h-4 text-muted-ink shrink-0 mt-0.5" aria-hidden="true" />
                <dd className="text-secondary-ink">
                  <a
                    href="mailto:elections@montgomerycountymd.gov"
                    className="font-semibold accent-text underline underline-offset-4"
                  >
                    elections@montgomerycountymd.gov
                  </a>
                </dd>
              </div>
            </dl>
          </div>
        </section>
      </div>
    </div>
  );
}

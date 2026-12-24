import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ChevronDown, ChevronUp, Clock, ExternalLink, Phone } from 'lucide-react';
import type { CountyDepartment } from '../types/county';
import type { CMSPageHeroOverride } from '../types/cms';
import {
  MC311_ALL_SERVICES_URL,
  MC311_PHONE,
  MC311_STATUS_URL,
  ONLINE_REQUEST_GROUPS,
  findRequestTopic,
} from '../data/mc311Requests';
import { MC311_LANGUAGES } from '../data/mc311Languages';
import type { OfficialLink } from '../data/officialLinks';
import { REPORT_PAGE } from '../data/residentPages';
import { InternalLink, TEXT_LINK } from './ResidentPageView';
import { WixHeroEditButton } from './WixHeroEditButton';

interface MC311PageProps {
  /** What the resident was looking at or searched for before coming here. */
  topic?: string;
  /** Set when the resident came from this department's page or one of its services. */
  department?: CountyDepartment;
  heroOverride?: CMSPageHeroOverride;
  visualEditMode?: boolean;
  onEditHero?: () => void;
  onGoHome: () => void;
  onOpenDepartment: (id: string) => void;
  onNavigate: (route: string) => void;
}

// Worked out Dec 22, 2026 from https://data.montgomerycountymd.gov/resource/jrcn-in39 (requests
// created June 1 to Dec 16, 2026). Medians count requests that are still open: leaving them out
// makes tree requests look like 4 days, when nearly half of them have not been closed.
const TURNAROUND_ROWS = [
  { service: 'Trash, recycling and bulk pickup', team: 'Solid Waste', requests: 100325, label: '2 days' },
  { service: 'Bus service and stops', team: 'Transit', requests: 13433, label: 'Same day' },
  { service: 'Street trees', team: 'Tree Maintenance', requests: 9984, label: 'About 10 weeks' },
  { service: 'Roads and potholes', team: 'Highway Services', requests: 9898, label: '1 day' },
  { service: 'Property and code complaints', team: 'Code Enforcement', requests: 6401, label: '8 days' },
  { service: 'Traffic signals and signs', team: 'Traffic', requests: 3955, label: '5 days' },
];

const MC311_FAQS = [
  {
    question: 'What if I can’t find my request online?',
    answer:
      'Call 311, or 240-777-0311 from outside the county, Monday to Friday, 7 AM to 7 PM. Some topics on the county site have no online form and give a phone number or email address instead.',
  },
  {
    question: 'What if 311 doesn’t work from my phone?',
    answer: 'Call 240-777-0311. It reaches the same MC311 center from anywhere.',
  },
  {
    question: 'How do I get help in a language other than English?',
    answer:
      'Call 311 (or 240-777-0311) and press 2 for Spanish, or stay on the line and ask for an interpreter. MC311 can help in more than 150 languages.',
  },
  {
    question: 'Can I send a request to the county from this site?',
    answer:
      'No. This is an unofficial design demo. The links on this page open the county’s own site, where you can send a request and get a request number.',
  },
];

const telHref = (phone: string) => `tel:${phone.replace(/\D/g, '')}`;

function RequestLink({ link, primary = false }: { link: OfficialLink; primary?: boolean }) {
  const isEmail = link.url.startsWith('mailto:');
  return (
    <a
      href={link.url}
      {...(isEmail ? {} : { target: '_blank', rel: 'noopener noreferrer' })}
      className={
        primary
          ? 'btn-civic-secondary min-h-[48px] px-5 py-2.5 rounded-lg text-base font-semibold inline-flex items-center justify-between gap-3'
          : 'min-h-[44px] py-2 text-base text-primary-ink underline underline-offset-4 decoration-1 hover:decoration-2 inline-flex items-center gap-2'
      }
    >
      <span>{link.label}</span>
      {!isEmail && (
        <>
          <ExternalLink className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span className="sr-only">(opens in a new tab)</span>
        </>
      )}
    </a>
  );
}

export function MC311Page({
  topic,
  department,
  heroOverride,
  visualEditMode = false,
  onEditHero,
  onGoHome,
  onOpenDepartment,
  onNavigate,
}: MC311PageProps) {
  const headingRef = useRef<HTMLHeadingElement>(null);
  const [openFaq, setOpenFaq] = useState<number | null>(null);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
    headingRef.current?.focus();
  }, [topic, department?.id]);

  const match = topic ? findRequestTopic(topic, Boolean(department)) : null;
  // General questions need no card: the page already starts with how to call 311.
  const showTopic = Boolean(topic) && !/^general\b.*question$/i.test(topic ?? '');
  const directPhone = match ? match.phone : department?.phone;
  const showDirectPhone = Boolean(directPhone && directPhone !== MC311_PHONE);

  return (
    <div className="surface-canvas">
      <section
        className={`border-b border-hairline ${
          visualEditMode ? 'ring-2 ring-inset ring-white/80' : ''
        }`}
        style={{
          backgroundColor: 'var(--accent-primary)',
          color: 'var(--accent-primary-fg)',
        }}
      >
        <div className="page-shell pt-6 pb-10 lg:pt-8 lg:pb-12">
          {visualEditMode && (
            <WixHeroEditButton onClick={onEditHero} inverted label="Edit MC311 header" />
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
            <span className="font-semibold">MC311</span>
          </nav>

          <button
            type="button"
            onClick={onGoHome}
            className="mt-1 inline-flex items-center gap-2 text-sm font-medium hover:underline underline-offset-4 min-h-[36px] opacity-90 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>Back to home</span>
          </button>

          {heroOverride?.kicker?.trim() && (
            <p className="mt-4 text-xs font-semibold uppercase tracking-wide opacity-85">
              {heroOverride.kicker.trim()}
            </p>
          )}
          <h1
            ref={headingRef}
            tabIndex={-1}
            className="mt-4 font-display text-3xl sm:text-4xl lg:text-[2.75rem] font-semibold leading-[1.12] tracking-tight focus:outline-none"
          >
            {heroOverride?.title?.trim() || 'Report a problem or ask for help'}
          </h1>
          <p className="mt-3 text-base sm:text-lg leading-relaxed max-w-[58ch]">
            {heroOverride?.subtitle?.trim() ||
              'MC311 is the county’s center for questions and requests that are not emergencies. Call, or send your request on the county site.'}
          </p>
          <div className="mt-6 flex flex-col sm:flex-row gap-3">
            <a
              href={telHref(MC311_PHONE)}
              className="surface-card text-primary-ink min-h-[48px] px-5 py-2.5 rounded-lg text-base font-semibold inline-flex items-center justify-center gap-2 tabular-nums"
            >
              <Phone className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Call 311 or {MC311_PHONE}</span>
            </a>
            <a
              href={MC311_ALL_SERVICES_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[48px] px-5 py-2.5 rounded-lg border border-white/60 text-base font-semibold inline-flex items-center justify-center gap-2 hover:bg-white/10"
            >
              <span>Find a request on the county site</span>
              <ExternalLink className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span className="sr-only">(opens in a new tab)</span>
            </a>
          </div>
          <p className="mt-4 text-sm sm:text-base leading-relaxed">
            Phone hours: Monday to Friday, 7 AM to 7 PM. TTY 301-251-4850 or Maryland Relay 711.{' '}
            <strong>In an emergency, call 911.</strong>
          </p>
        </div>
      </section>

      <div className="page-shell py-10 lg:py-14 space-y-12">
        {showTopic && (
          <section
            aria-labelledby="mc311-topic"
            className="surface-card border border-hairline rounded-xl p-6 sm:p-8 space-y-4"
          >
            <h2
              id="mc311-topic"
              className="font-display text-2xl sm:text-3xl font-semibold text-primary-ink tracking-tight"
            >
              {match?.title ?? department?.name ?? `Help with “${topic}”`}
            </h2>
            <p className="text-base text-secondary-ink leading-relaxed max-w-[65ch]">
              {match?.note ??
                (match?.links || showDirectPhone
                  ? 'You can go straight to the right place, or call 311 for help.'
                  : 'We don’t have a direct link for this. Call 311, or search for it on the county site.')}
            </p>
            <div className="flex flex-col sm:flex-row sm:flex-wrap gap-3">
              {match?.links?.map((link) => <RequestLink key={link.url} link={link} primary />)}
              {showDirectPhone && directPhone && (
                <a
                  href={telHref(directPhone)}
                  className="btn-civic-secondary min-h-[48px] px-5 py-2.5 rounded-lg text-base font-semibold inline-flex items-center gap-2 tabular-nums"
                >
                  <Phone className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>Call {directPhone}</span>
                </a>
              )}
              <a
                href={telHref(MC311_PHONE)}
                className="btn-civic-secondary min-h-[48px] px-5 py-2.5 rounded-lg text-base font-semibold inline-flex items-center gap-2 tabular-nums"
              >
                <Phone className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Call 311 or {MC311_PHONE}</span>
              </a>
            </div>
          </section>
        )}

        <section aria-labelledby="mc311-online">
          <h2
            id="mc311-online"
            className="font-display text-2xl sm:text-3xl font-semibold text-primary-ink tracking-tight"
          >
            Common requests you can make online
          </h2>
          <p className="mt-2 text-base text-secondary-ink leading-relaxed max-w-[65ch]">
            Each link opens the county’s page for that request. Have the address or nearest cross street
            ready. On most pages, select “Create Service Request” to start.
          </p>
          <InternalLink
            to={`#${REPORT_PAGE.path}`}
            onNavigate={onNavigate}
            className={`${TEXT_LINK} text-base font-semibold`}
          >
            Get help writing a report about a street or neighborhood problem
          </InternalLink>
          <div className="mt-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {ONLINE_REQUEST_GROUPS.map((group) => (
              <div key={group.title} className="surface-card border border-hairline rounded-xl p-5">
                <h3 className="text-lg font-semibold text-primary-ink border-b border-hairline pb-2">
                  {group.title}
                </h3>
                <ul className="mt-2">
                  {group.links.map((link) => (
                    <li key={link.url}>
                      <RequestLink link={link} />
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
          <p className="mt-5 text-base text-secondary-ink leading-relaxed">
            <strong className="text-primary-ink">Missed trash or recycling pickup?</strong> Report it by
            phone: call 311 by 7 PM, no later than 2 business days after your collection day.
          </p>
        </section>

        <section aria-labelledby="mc311-how-to" className="max-w-[70ch] text-base text-secondary-ink leading-relaxed">
          <h2 id="mc311-how-to" className="font-display text-2xl font-semibold text-primary-ink">
            How to make a request online
          </h2>
          <ol className="mt-3 list-decimal pl-6 space-y-2">
            <li>
              Choose a request above. If yours is not listed,{' '}
              <a
                href={MC311_ALL_SERVICES_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold accent-text underline underline-offset-4"
              >
                browse all 311 services<span className="sr-only"> (opens in a new tab)</span>
              </a>{' '}
              by department, or search there for a topic such as “pothole repair”.
            </li>
            <li>Read the page for that topic. Some topics give a phone number or email address to use instead.</li>
            <li>Select “Create Service Request”, if the page has it.</li>
            <li>Fill in the form and submit it. Required fields are marked with an asterisk (*).</li>
            <li>Keep your request number, so you can check on it later.</li>
          </ol>
        </section>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-7 surface-card border border-hairline rounded-xl p-6 sm:p-8 space-y-5">
            <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-1">
              <h2 className="font-display text-2xl sm:text-3xl font-semibold text-primary-ink tracking-tight">
                How long things take
              </h2>
              <span className="text-xs sm:text-sm text-muted-ink">
                Typical time to close · June 1 to December 16, 2026
              </span>
            </div>

            <dl className="flex flex-wrap gap-x-10 gap-y-4 py-2 border-b border-hairline">
              <div>
                <dt className="text-xs sm:text-sm text-muted-ink">Requests</dt>
                <dd className="mt-0.5 text-2xl sm:text-3xl font-bold tracking-tight tabular-nums text-primary-ink">
                  296,830
                </dd>
              </div>
              <div>
                <dt className="text-xs sm:text-sm text-muted-ink">Closed the same day</dt>
                <dd
                  className="mt-0.5 text-2xl sm:text-3xl font-bold tracking-tight tabular-nums"
                  style={{ color: 'var(--accent-green)' }}
                >
                  59%
                </dd>
              </div>
              <div>
                <dt className="text-xs sm:text-sm text-muted-ink">Closed so far</dt>
                <dd className="mt-0.5 text-2xl sm:text-3xl font-bold tracking-tight tabular-nums text-primary-ink">
                  98%
                </dd>
              </div>
            </dl>

            <div className="overflow-x-auto -mx-2 px-2">
              <table className="w-full border-collapse text-sm">
                <caption className="sr-only">
                  Requests and typical time to close by Montgomery County service
                </caption>
                <thead>
                  <tr className="border-b border-hairline text-left text-muted-ink">
                    <th scope="col" className="py-2.5 pr-3 font-semibold">
                      Service
                    </th>
                    <th scope="col" className="px-3 py-2.5 text-right font-semibold">
                      Requests
                    </th>
                    <th scope="col" className="py-2.5 pl-4 font-semibold">
                      Typical time to close
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-hairline)]">
                  {TURNAROUND_ROWS.map((row) => (
                      <tr key={row.service} className="hover:bg-black/[0.02]">
                        <th scope="row" className="py-3.5 pr-3 text-left font-semibold text-primary-ink">
                          {row.service}
                          <span className="block text-xs font-normal text-muted-ink">
                            {row.team}
                          </span>
                        </th>
                        <td className="px-3 py-3.5 text-right tabular-nums text-secondary-ink">
                          {row.requests.toLocaleString('en-US')}
                        </td>
                        <td className="py-3.5 pl-4">
                          <span className="font-semibold text-primary-ink tabular-nums">{row.label}</span>
                        </td>
                      </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <p className="text-xs text-muted-ink leading-relaxed">
              Source: MC311 service requests, Montgomery County open data (data.montgomerycountymd.gov).
              About half of requests close faster than the time shown. The counts include questions as well as requests for work, and a closed request does not always mean the work is done.
            </p>
          </div>

          <div className="lg:col-span-5 space-y-6">
            <section
              id="track"
              className="surface-card border border-hairline rounded-xl p-6 space-y-3 scroll-mt-24"
            >
              <h2 className="font-display text-2xl font-semibold text-primary-ink">
                Check on a request
              </h2>
              <p className="text-base text-secondary-ink leading-relaxed">
                Use the request number and email address you gave the county. You can also call 311.
              </p>
              <a
                href={MC311_STATUS_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-civic-primary w-full min-h-[48px] px-5 py-2.5 rounded-lg text-base font-semibold inline-flex items-center justify-center gap-2 text-center"
              >
                <span>Check status on the county site</span>
                <ExternalLink className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span className="sr-only">(opens in a new tab)</span>
              </a>
            </section>

            <section className="surface-card border border-hairline rounded-xl p-6 space-y-3">
              <h2 className="text-lg font-semibold text-primary-ink">MC311 in your language</h2>
              <div className="divide-y divide-[var(--border-hairline)]">
                {MC311_LANGUAGES.map(({ lang, label, rtl, text }) => (
                  <details key={lang} lang={lang} dir={rtl && 'rtl'}>
                    <summary className="min-h-[44px] py-2.5 text-base font-semibold accent-text cursor-pointer">
                      {label}
                    </summary>
                    <div className="pb-4 space-y-2 text-base text-primary-ink leading-relaxed">
                      {text.map((paragraph) => (
                        <p key={paragraph}>{paragraph}</p>
                      ))}
                    </div>
                  </details>
                ))}
              </div>
            </section>

            <div className="surface-card border border-hairline rounded-xl p-6 space-y-4">
              <h2 className="text-base font-semibold text-primary-ink flex items-center gap-2">
                <Clock className="w-4 h-4 text-muted-ink" aria-hidden="true" />
                <span>Direct lines &amp; accessibility</span>
              </h2>
              <dl className="space-y-2.5 text-sm tabular-nums">
                <div className="flex items-center justify-between gap-3">
                  <dt className="text-secondary-ink">In-county 311</dt>
                  <dd className="font-semibold text-primary-ink">311</dd>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <dt className="text-secondary-ink">Outside county / mobile</dt>
                  <dd className="font-semibold text-primary-ink">240-777-0311</dd>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <dt className="text-secondary-ink">TTY</dt>
                  <dd className="font-semibold text-primary-ink">301-251-4850</dd>
                </div>
                <div className="flex items-center justify-between gap-3 pt-2 border-t border-hairline">
                  <dt className="text-secondary-ink">Emergency (24/7)</dt>
                  <dd className="font-semibold text-primary-ink">911</dd>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <dt className="text-secondary-ink">Police non-emergency</dt>
                  <dd className="font-semibold text-primary-ink">301-279-8000</dd>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <dt className="text-secondary-ink">24/7 Crisis Center</dt>
                  <dd className="font-semibold text-primary-ink">240-777-4000</dd>
                </div>
              </dl>

              <button
                type="button"
                onClick={() => onOpenDepartment('dgs')}
                className="btn-civic-secondary w-full min-h-[44px] px-4 py-2 rounded-lg text-sm font-semibold cursor-pointer"
              >
                Disability access: ADA office, 240-777-6197
              </button>
            </div>
          </div>
        </div>

        <section className="max-w-4xl">
          <h2 className="font-display text-2xl font-semibold text-primary-ink">
            Common questions about 311
          </h2>
          <div className="mt-5 surface-card border border-hairline rounded-xl divide-y divide-[var(--border-hairline)] overflow-hidden">
            {MC311_FAQS.map((faq, idx) => {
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
      </div>
    </div>
  );
}

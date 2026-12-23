import { useEffect, useRef, type MouseEvent, type ReactNode } from 'react';
import { ArrowRight, ExternalLink, Info, Phone } from 'lucide-react';
import {
  RESIDENT_COLLECTIONS,
  RESIDENT_PAGES,
  type BusRoutePage,
  type HomePermitPage,
  type PageLink,
  type ParkingPage,
  type ResidentCollection,
  type ResidentPage,
} from '../data/residentPages';
import { translateToolText } from '../data/toolTranslations';
import type { LanguageCode } from '../types/county';
import { routeToPath } from '../lib/routes';
import { OfficialSourceLink } from './OfficialSourceLink';

type Navigate = (route: string) => void;

const TTY = '301-251-4850';

export function InternalLink({
  to,
  onNavigate,
  className,
  children,
}: {
  to: string;
  onNavigate: Navigate;
  className?: string;
  children: ReactNode;
}) {
  const handleClick = (e: MouseEvent) => {
    // Let the browser handle "open in new tab" clicks.
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    onNavigate(to);
  };
  return (
    <a href={routeToPath(to)} onClick={handleClick} className={className}>
      {children}
    </a>
  );
}

export const TEXT_LINK = 'accent-text underline underline-offset-4 inline-flex items-center min-h-[44px]';

export function PageHeader({
  title,
  summary,
  crumbs,
  homeLabel = 'Home',
  navLabel = 'Breadcrumb',
  onNavigate,
  children,
}: {
  title: string;
  summary: string;
  crumbs: { label: string; to: string }[];
  homeLabel?: string;
  navLabel?: string;
  onNavigate: Navigate;
  children?: ReactNode;
}) {
  const headingRef = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
    headingRef.current?.focus();
  }, []);

  return (
    <header className="surface-card border-b border-hairline">
      <div className="page-shell pt-4 pb-8">
        <nav aria-label={navLabel}>
          <ol className="flex flex-wrap items-center gap-x-2 text-sm">
            {[{ label: homeLabel, to: '#top' }, ...crumbs].map((crumb) => (
              <li key={crumb.to} className="flex items-center gap-2">
                <InternalLink to={crumb.to} onNavigate={onNavigate} className={TEXT_LINK}>
                  {crumb.label}
                </InternalLink>
                <span aria-hidden="true" className="text-muted-ink">
                  /
                </span>
              </li>
            ))}
            <li aria-current="page" className="text-secondary-ink">
              {title}
            </li>
          </ol>
        </nav>
        <h1
          ref={headingRef}
          tabIndex={-1}
          className="mt-3 font-display text-3xl sm:text-4xl font-semibold text-primary-ink leading-tight tracking-tight focus:outline-none"
        >
          {title}
        </h1>
        <p className="mt-3 text-lg text-secondary-ink leading-relaxed max-w-[60ch]">{summary}</p>
        {children}
      </div>
    </header>
  );
}

export function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="space-y-3">
      <h2 className="font-display text-2xl font-semibold text-primary-ink">{title}</h2>
      {children}
    </section>
  );
}

function BulletList({ items }: { items: string[] }) {
  return (
    <ul className="list-disc pl-5 space-y-2">
      {items.map((item) => (
        <li key={item}>{item}</li>
      ))}
    </ul>
  );
}

function Facts({ rows }: { rows: [string, string][] }) {
  return (
    <dl className="divide-y divide-[var(--border-hairline)] border-y border-hairline">
      {rows.map(([label, value]) => (
        <div key={label} className="py-3 sm:grid sm:grid-cols-3 sm:gap-4">
          <dt className="font-semibold text-primary-ink">{label}</dt>
          <dd className="sm:col-span-2">{value}</dd>
        </div>
      ))}
    </dl>
  );
}

function LinkList({ links, onNavigate }: { links: PageLink[]; onNavigate: Navigate }) {
  return (
    <ul className="space-y-1">
      {links.map((link) => (
        <li key={link.url}>
          {link.url.startsWith('/') ? (
            <InternalLink to={`#${link.url}`} onNavigate={onNavigate} className={`${TEXT_LINK} text-sm font-semibold`}>
              {link.label}
            </InternalLink>
          ) : (
            <OfficialSourceLink href={link.url} label={link.label} />
          )}
        </li>
      ))}
    </ul>
  );
}

function BusRouteDetails({ page, onNavigate }: { page: BusRoutePage; onNavigate: Navigate }) {
  return (
    <>
      <Section title="When it runs">
        <p>{page.days}</p>
        <LinkList links={page.timetables} onNavigate={onNavigate} />
      </Section>
      <Section title="Main stops">
        <ol className="list-decimal pl-6 space-y-1.5">
          {page.stops.map((stop) => (
            <li key={stop}>{stop}</li>
          ))}
        </ol>
      </Section>
    </>
  );
}

function ParkingDetails({ page }: { page: ParkingPage }) {
  return (
    <>
      <Section title="Getting in and paying">
        <Facts
          rows={[
            ['Address', page.address],
            ['Entrances', page.entrances],
            ['Paid hours', page.paidHours],
            ['How to pay', page.payment],
            ['Height limit', page.clearance],
          ]}
        />
      </Section>
      <Section title="Spaces">
        <Facts rows={page.spaces.map((s) => [s.label, String(s.count)])} />
      </Section>
    </>
  );
}

function HomePermitDetails({ page }: { page: HomePermitPage }) {
  return (
    <Section title="Inspections">
      <p>{page.inspections}</p>
    </Section>
  );
}

function formatDate(iso: string): string {
  return new Date(`${iso}T12:00:00`).toLocaleDateString('en-US', { dateStyle: 'long' });
}

/** The shared layout for one resident task, with the parts each kind of page adds. */
export function ResidentPageView({ page, onNavigate }: { page: ResidentPage; onNavigate: Navigate }) {
  const parent = RESIDENT_COLLECTIONS.find((c) => c.kind === page.kind);
  return (
    <article className="surface-canvas">
      <PageHeader
        title={page.title}
        summary={page.summary}
        crumbs={parent ? [{ label: parent.title, to: `#${parent.path}` }] : []}
        onNavigate={onNavigate}
      >
        <a
          href={page.action.url}
          target="_blank"
          rel="noopener noreferrer"
          className="no-print mt-6 btn-civic-primary min-h-[48px] px-5 py-2.5 rounded-lg text-base font-semibold inline-flex items-center gap-2"
        >
          <span>
            {page.action.label}
            <span className="sr-only"> (opens in a new tab)</span>
          </span>
          <ExternalLink className="w-4 h-4 shrink-0" aria-hidden="true" />
        </a>
      </PageHeader>

      <div className="page-shell py-10 grid grid-cols-1 lg:grid-cols-3 gap-10 text-base text-primary-ink leading-relaxed">
        <div className="lg:col-span-2 space-y-10 max-w-[80ch]">
          {page.kind === 'bus-route' && page.notice && (
            <div className="surface-subtle border border-hairline rounded-xl p-4 flex gap-3">
              <Info className="w-5 h-5 shrink-0 mt-0.5" aria-hidden="true" />
              <div>
                <p className="font-semibold">{page.notice.text}</p>
                <OfficialSourceLink href={page.notice.link.url} label={page.notice.link.label} />
              </div>
            </div>
          )}
          <Section title={page.kind === 'home-permit' ? 'Who can apply' : 'Who can use this'}>
            <p>{page.who}</p>
          </Section>
          {page.need && (
            <Section title="What you need">
              <BulletList items={page.need} />
            </Section>
          )}
          {page.steps && (
            <Section title="How to do it">
              <ol className="list-decimal pl-6 space-y-3">
                {page.steps.map((step) => (
                  <li key={step.title}>
                    <strong className="font-semibold">{step.title}.</strong> {step.text}
                  </li>
                ))}
              </ol>
            </Section>
          )}
          {page.kind === 'bus-route' && <BusRouteDetails page={page} onNavigate={onNavigate} />}
          {page.kind === 'parking' && <ParkingDetails page={page} />}
          {page.kind === 'home-permit' && <HomePermitDetails page={page} />}
          {page.goodToKnow && (
            <Section title="Good to know">
              <BulletList items={page.goodToKnow} />
            </Section>
          )}
          {page.links && (
            <Section title="More help">
              <LinkList links={page.links} onNavigate={onNavigate} />
            </Section>
          )}
        </div>

        <aside aria-label="Cost and contact" className="space-y-6">
          <div className="surface-card border border-hairline rounded-xl p-5 space-y-4">
            <div>
              <h2 className="text-base font-semibold">Cost</h2>
              <p>{page.cost}</p>
              {page.costLink && (
                <OfficialSourceLink href={page.costLink.url} label={page.costLink.label} />
              )}
            </div>
            {page.time && (
              <div>
                <h2 className="text-base font-semibold">How long it takes</h2>
                <p>{page.time}</p>
              </div>
            )}
            <div>
              <h2 className="text-base font-semibold">Get help</h2>
              <a href={`tel:${page.phone.replace(/\D/g, '')}`} className={`${TEXT_LINK} gap-2 tabular-nums`}>
                <Phone className="w-4 h-4" aria-hidden="true" />
                {page.phone}
              </a>
              <p className="text-sm text-secondary-ink">
                TTY{' '}
                <a href={`tel:${TTY.replace(/\D/g, '')}`} className="underline underline-offset-4 tabular-nums">
                  {TTY}
                </a>
              </p>
            </div>
          </div>
          <div className="text-sm text-secondary-ink">
            <p>Checked {formatDate(page.checkedOn)}</p>
            <OfficialSourceLink href={page.sourceUrl} label="See the county page" context={page.title} />
          </div>
        </aside>
      </div>
    </article>
  );
}

/** Lists every page in a collection, with the full county list while this one is partial. */
export function ResidentCollectionView({
  collection,
  onNavigate,
}: {
  collection: ResidentCollection;
  onNavigate: Navigate;
}) {
  const pages = RESIDENT_PAGES.filter((p) => p.kind === collection.kind);
  return (
    <div className="surface-canvas">
      <PageHeader
        title={collection.title}
        summary={collection.summary}
        crumbs={[]}
        onNavigate={onNavigate}
      />
      <div className="page-shell py-10 space-y-8">
        <PageCards items={pages} onNavigate={onNavigate} />
        <div className="surface-subtle border border-hairline rounded-xl p-5 text-base text-primary-ink">
          <p>We are still adding pages here. The county site has the full list.</p>
          <OfficialSourceLink href={collection.countyList.url} label={collection.countyList.label} />
        </div>
      </div>
    </div>
  );
}

function PageCards({
  items,
  onNavigate,
}: {
  items: { path: string; title: string; summary: string }[];
  onNavigate: Navigate;
}) {
  return (
    <ul className="grid grid-cols-1 sm:grid-cols-2 gap-4">
      {items.map((item) => (
        <li key={item.path}>
          <InternalLink
            to={`#${item.path}`}
            onNavigate={onNavigate}
            className="group h-full surface-card border border-hairline hover:border-[var(--border-strong)] rounded-xl p-5 flex items-start justify-between gap-4 transition-colors"
          >
            <span>
              <span className="block text-lg font-semibold text-primary-ink group-hover:underline underline-offset-4">
                {item.title}
              </span>
              <span className="block mt-1 text-base text-secondary-ink">{item.summary}</span>
            </span>
            <ArrowRight className="w-5 h-5 mt-1 accent-text shrink-0" aria-hidden="true" />
          </InternalLink>
        </li>
      ))}
    </ul>
  );
}

/** Cards that link a hub page to its collections. */
export function ResidentCollectionLinks({
  language,
  kinds,
  onNavigate,
}: {
  language: LanguageCode;
  kinds: ResidentCollection['kind'][];
  onNavigate: Navigate;
}) {
  return (
    <PageCards
      items={RESIDENT_COLLECTIONS.filter((c) => kinds.includes(c.kind)).map((c) => ({
        ...c,
        title: translateToolText(language, c.title),
        summary: translateToolText(language, c.summary),
      }))}
      onNavigate={onNavigate}
    />
  );
}

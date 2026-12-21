import { useMemo, useRef, useState } from 'react';
import { ArrowRight, BookOpen, Bus, Phone, Recycle, Search, X } from 'lucide-react';
import { COUNTY_IMAGES } from '../data/countyData';
import { findSiteAnswers, type SiteAnswer } from '../utils/answerFinder';
import type { CountyDepartment, CountyEvent, CountyService, NewsItem } from '../types/county';
import type { CMSPageHeroOverride } from '../types/cms';
import type { TranslationPack } from '../data/translations';
import { COUNTY_MEDIA_MAP, resolveMediaImageSrc } from '../lib/countyMedia';
import { AccessibleImage } from './AccessibleImage';
import { WixHeroEditButton } from './WixHeroEditButton';

interface SearchResult {
  id: string;
  title: string;
  meta: string;
  kind: 'service' | 'department' | 'news' | 'event';
  onSelect: () => void;
}

function queryMatchesTerms(query: string, terms: string[]): boolean {
  const words = query
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length >= 2);
  if (words.length === 0) return false;
  return words.some((word) => terms.some((term) => term === word || (word.length >= 3 && term.startsWith(word))));
}

interface HeroSearchProps {
  t: TranslationPack;
  services: CountyService[];
  departments: CountyDepartment[];
  news: NewsItem[];
  events: CountyEvent[];
  heroOverride?: CMSPageHeroOverride;
  visualEditMode?: boolean;
  onEditHero?: () => void;
  onSelectService: (service: CountyService) => void;
  onSelectDepartment: (id: string) => void;
  onNavigate: (hash: string) => void;
  onOpenMC311: (topic?: string) => void;
}

export function HeroSearch({
  t,
  services,
  departments,
  news,
  events,
  heroOverride,
  visualEditMode = false,
  onEditHero,
  onSelectService,
  onSelectDepartment,
  onNavigate,
  onOpenMC311,
}: HeroSearchProps) {
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const inputRef = useRef<HTMLInputElement>(null);

  const results = useMemo<SearchResult[]>(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];

    const serviceMatches: SearchResult[] = services
      .filter(
        (s) =>
          s.title.toLowerCase().includes(q) ||
          s.shortDesc.toLowerCase().includes(q) ||
          s.departmentName.toLowerCase().includes(q) ||
          s.keywords.some((k) => k.toLowerCase().includes(q)),
      )
      .slice(0, 5)
      .map((s) => ({
        id: `svc-${s.id}`,
        title: s.title,
        meta: `Service · ${s.departmentName}`,
        kind: 'service',
        onSelect: () => onSelectService(s),
      }));

    const deptMatches: SearchResult[] = departments
      .filter(
        (d) =>
          d.name.toLowerCase().includes(q) ||
          d.abbreviation.toLowerCase().includes(q) ||
          d.mission.toLowerCase().includes(q),
      )
      .slice(0, 3)
      .map((d) => ({
        id: `dept-${d.id}`,
        title: `${d.name} (${d.abbreviation})`,
        meta: `Department · ${d.phone}`,
        kind: 'department',
        onSelect: () => onSelectDepartment(d.id),
      }));

    const newsMatches: SearchResult[] = news
      .filter((n) => n.title.toLowerCase().includes(q) || n.deck.toLowerCase().includes(q))
      .slice(0, 2)
      .map((n) => ({
        id: `news-${n.id}`,
        title: n.title,
        meta: `News · ${n.date}`,
        kind: 'news',
        onSelect: () => onNavigate(`#news-events/${encodeURIComponent(n.id)}`),
      }));

    const eventMatches: SearchResult[] = events
      .filter((e) => e.title.toLowerCase().includes(q) || e.location.toLowerCase().includes(q))
      .slice(0, 2)
      .map((e) => ({
        id: `evt-${e.id}`,
        title: e.title,
        meta: `Event · ${e.dateDisplay}`,
        kind: 'event',
        onSelect: () => onNavigate('#news-events'),
      }));

    const mc311Matches: SearchResult[] = queryMatchesTerms(q, [
      'mc311',
      '311',
      'customer',
      'support',
      'report',
      'request',
      'complaint',
      'ticket',
      'track',
    ])
      ? [
          {
            id: 'page-mc311',
            title: 'MC311 Customer Service Center',
            meta: 'Page · Dial 311 · 150+ languages · Submit & track requests',
            kind: 'service',
            onSelect: () => onOpenMC311(),
          },
        ]
      : [];

    const housingMatches: SearchResult[] = queryMatchesTerms(q, [
      'housing',
      'rent',
      'eviction',
      'landlord',
      'tenant',
      'mpdu',
      'affordable',
      'lease',
      'repairs',
      'stabilization',
      'mold',
    ])
      ? [
          {
            id: 'page-housing',
            title: 'Housing Support & Rent Calculator',
            meta: 'Page · DHCA & HHS · Eviction help, complaint finder & 5.2% cap tool',
            kind: 'service',
            onSelect: () => onNavigate('#housing'),
          },
        ]
      : [];

    const hhsMatches: SearchResult[] = queryMatchesTerms(q, [
      'medicaid',
      'snap',
      'food',
      'benefits',
      'hhs',
      'dhhs',
      'wic',
      'hours',
      'energy',
      'utility',
      'meap',
      'crisis',
      'health',
    ])
      ? [
          {
            id: 'page-hhs',
            title: 'Food, Health & Help with Bills (HHS)',
            meta: 'Page · DHHS · Benefits finder, Medicaid rules check & crisis help',
            kind: 'service',
            onSelect: () => onNavigate('#hhs'),
          },
        ]
      : [];

    const businessMatches: SearchResult[] = queryMatchesTerms(q, [
      'business',
      'businesses',
      'bid',
      'bids',
      'procurement',
      'contract',
      'contracts',
      'rfp',
      'vendor',
      'grant',
      'move',
      'worksource',
      'mcedc',
      'jobs',
      'job',
      'career',
      'careers',
    ])
      ? [
          {
            id: 'page-business',
            title: 'Businesses, Jobs & County Contracts',
            meta: 'Page · Business Center, MOVE grants, Procurement bids & Careers',
            kind: 'service',
            onSelect: () => onNavigate('#business'),
          },
        ]
      : [];

    const govMatches: SearchResult[] = queryMatchesTerms(q, [
      'government',
      'council',
      'councilmember',
      'executive',
      'jawando',
      'legislation',
      'budget',
      'datamontgomery',
      'countystat',
      'fraud',
      'oig',
      'inspector',
      'regional',
      'concejo',
    ])
      ? [
          {
            id: 'page-gov',
            title: 'Government, Council & Civic Transparency',
            meta: 'Page · Find my Councilmember, Open Budget, dataMontgomery & OIG',
            kind: 'department',
            onSelect: () => onNavigate('#government-hub'),
          },
        ]
      : [];

    const alertMatches: SearchResult[] = queryMatchesTerms(q, [
      'alert',
      'alerts',
      'emergency',
      'weather',
      'snow',
      'subscribe',
      'newsletter',
      'esubscription',
      'updates',
    ])
      ? [
          {
            id: 'page-alerts',
            title: 'Alert Montgomery & County Updates',
            meta: 'Section · Free text, email & voice emergency alerts by ZIP',
            kind: 'news',
            onSelect: () => onNavigate('#alerts'),
          },
        ]
      : [];

    const newsEventsPageMatches: SearchResult[] = queryMatchesTerms(q, [
      'news',
      'events',
      'event',
      'announcements',
      'hearing',
      'hearings',
      'calendar',
      'meetings',
    ])
      ? [
          {
            id: 'page-news-events',
            title: 'County News & Events',
            meta: 'Page · Announcements, public hearings & .ics calendar invites',
            kind: 'news',
            onSelect: () => onNavigate('#news-events'),
          },
        ]
      : [];

    return [
      ...mc311Matches,
      ...housingMatches,
      ...hhsMatches,
      ...businessMatches,
      ...govMatches,
      ...alertMatches,
      ...newsEventsPageMatches,
      ...serviceMatches,
      ...deptMatches,
      ...newsMatches,
      ...eventMatches,
    ].slice(0, 8);
  }, [query, services, departments, news, events, onSelectService, onSelectDepartment, onNavigate, onOpenMC311]);

  const quickAnswer = useMemo<SiteAnswer | null>(() => {
    const q = query.trim();
    if (q.length < 4) return null;
    const matches = findSiteAnswers(q, 1);
    return matches.length > 0 && matches[0].score >= 8 ? matches[0] : null;
  }, [query]);

  const openAnswerTarget = (ans: SiteAnswer) => {
    setOpen(false);
    if (ans.target.kind === 'service') {
      onSelectService(ans.target.service);
    } else if (ans.target.kind === 'department') {
      onSelectDepartment(ans.target.id);
    } else {
      onNavigate(ans.target.hash);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (activeIndex >= 0 && results[activeIndex]) {
      results[activeIndex].onSelect();
      setOpen(false);
      return;
    }
    if (results.length > 0) {
      results[0].onSelect();
      setOpen(false);
    } else if (query.trim()) {
      setOpen(true);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (!open && (e.key === 'ArrowDown' || e.key === 'ArrowUp')) {
      setOpen(true);
    }
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((prev) => (prev < results.length - 1 ? prev + 1 : 0));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((prev) => (prev > 0 ? prev - 1 : results.length - 1));
    } else if (e.key === 'Escape') {
      setOpen(false);
      setActiveIndex(-1);
    }
  };

  const quickTasks = [
    { label: 'Food & health (HHS)', action: () => onNavigate('#hhs') },
    { label: 'Housing help', action: () => onNavigate('#housing') },
    { label: 'County jobs', action: () => onNavigate('#business') },
    { label: 'Alert Montgomery', action: () => onNavigate('#alerts') },
    { label: 'Pay property tax', action: () => onSelectService(services[0]) },
    { label: 'Trash & recycling day', action: () => onNavigate('#schedule') },
  ];

  const operationalRibbon = [
    {
      icon: Phone,
      title: t.ribbonMc311Title,
      value: t.ribbonMc311Value,
      sub: t.ribbonMc311Sub,
      onClick: () => onOpenMC311(),
    },
    {
      icon: Recycle,
      title: t.ribbonTrashTitle,
      value: t.ribbonTrashValue,
      sub: t.ribbonTrashSub,
      onClick: () => onNavigate('#schedule'),
    },
    {
      icon: Bus,
      title: t.ribbonTransitTitle,
      value: t.ribbonTransitValue,
      sub: t.ribbonTransitSub,
      onClick: () => onSelectService(services[4]),
    },
    {
      icon: BookOpen,
      title: t.ribbonLibrariesTitle,
      value: t.ribbonLibrariesValue,
      sub: t.ribbonLibrariesSub,
      onClick: () => onSelectService(services[7]),
    },
  ];

  const heroSrc =
    heroOverride?.imageKey || heroOverride?.imageUrl
      ? resolveMediaImageSrc({
          imageKey: heroOverride?.imageKey,
          imageUrl: heroOverride?.imageUrl,
          fallbackKey: 'heroCivic',
        })
      : COUNTY_IMAGES.heroCivic;
  const heroAlt =
    heroOverride?.imageAlt?.trim() ||
    (heroOverride?.imageKey && COUNTY_MEDIA_MAP[heroOverride.imageKey]?.defaultAlt) ||
    'Sunlit modern civic plaza and public library in Montgomery County, Maryland with mature oak trees and accessible walkways used by diverse residents.';
  const heroCaption =
    heroOverride?.caption?.trim() ||
    'Accessible civic spaces and libraries across Rockville, Silver Spring, Bethesda, Wheaton, and Germantown.';

  return (
    <section
      id="top"
      className={`surface-card border-b border-hairline ${
        visualEditMode ? 'ring-2 ring-inset ring-sky-500/70' : ''
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-10 lg:pt-12 lg:pb-12">
        {visualEditMode && <WixHeroEditButton onClick={onEditHero} label="Edit Home hero" />}
        {/* Two-column editorial split with equal stretched height */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
          <div className="lg:col-span-7 flex flex-col justify-center">
            <p className="text-xs font-medium text-muted-ink mb-3 tracking-wide">
              {heroOverride?.kicker?.trim() ||
                'Montgomery County, Maryland · Official Resident Services'}
            </p>
            <h1 className="font-display text-3xl sm:text-4xl lg:text-[2.9rem] font-semibold leading-[1.12] tracking-tight text-primary-ink max-w-2xl">
              {heroOverride?.title?.trim() || t.heroTitle}
            </h1>
            <p className="mt-4 text-base sm:text-lg leading-relaxed text-secondary-ink max-w-[60ch]">
              {heroOverride?.subtitle?.trim() || t.heroSubtitle}
            </p>

            {/* Accessible instant search combobox */}
            <form onSubmit={handleSubmit} role="search" className="mt-7 relative max-w-2xl">
              <label htmlFor="county-search" className="sr-only">
                {t.searchAria}
              </label>
              <div className="flex flex-col sm:flex-row gap-2.5">
                <div className="relative flex-1">
                  <Search
                    className="w-5 h-5 text-muted-ink absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                    aria-hidden="true"
                  />
                  <input
                    ref={inputRef}
                    id="county-search"
                    type="search"
                    role="combobox"
                    aria-expanded={open && query.trim().length > 0}
                    aria-controls="county-search-results"
                    aria-autocomplete="list"
                    aria-activedescendant={
                      activeIndex >= 0 && results[activeIndex] ? results[activeIndex].id : undefined
                    }
                    value={query}
                    onChange={(e) => {
                      setQuery(e.target.value);
                      setOpen(true);
                      setActiveIndex(-1);
                    }}
                    onFocus={() => setOpen(true)}
                    onKeyDown={handleKeyDown}
                    placeholder={t.searchPlaceholder}
                    className="w-full min-h-[50px] pl-11 pr-10 py-3 rounded-lg surface-canvas border border-hairline text-primary-ink placeholder:text-muted-ink text-base"
                  />
                  {query && (
                    <button
                      type="button"
                      aria-label="Clear search"
                      onClick={() => {
                        setQuery('');
                        setOpen(false);
                        setActiveIndex(-1);
                        inputRef.current?.focus();
                      }}
                      className="absolute right-2 top-1/2 -translate-y-1/2 min-w-[36px] min-h-[36px] flex items-center justify-center rounded-md text-muted-ink hover:text-primary-ink cursor-pointer"
                    >
                      <X className="w-4 h-4" aria-hidden="true" />
                    </button>
                  )}
                </div>
                <button
                  type="submit"
                  className="btn-civic-primary min-h-[50px] px-6 py-3 rounded-lg text-sm font-semibold whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {t.searchButton}
                </button>
              </div>

              {open && query.trim().length > 0 && (
                <div
                  id="county-search-results"
                  role="listbox"
                  className="absolute left-0 right-0 mt-2 z-30 surface-card border border-hairline rounded-xl shadow-lg overflow-hidden max-h-[70vh] overflow-y-auto"
                >
                  {quickAnswer && (
                    <div className="p-4 surface-subtle border-b border-hairline space-y-1.5">
                      <p className="text-xs font-medium text-muted-ink">
                        Quick answer · {quickAnswer.sourceLabel}
                      </p>
                      <p className="text-sm font-semibold text-primary-ink">
                        {quickAnswer.question}
                      </p>
                      <p className="text-sm text-secondary-ink leading-relaxed">
                        {quickAnswer.answer}
                      </p>
                      <button
                        type="button"
                        onClick={() => openAnswerTarget(quickAnswer)}
                        className="inline-flex items-center gap-1.5 text-sm font-semibold accent-text underline underline-offset-4 pt-0.5 cursor-pointer"
                      >
                        <span>{quickAnswer.actionLabel}</span>
                        <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  )}

                  {results.length === 0 && !quickAnswer ? (
                    <div className="p-4 text-sm text-secondary-ink">
                      {t.noResults}{' '}
                      <button
                        type="button"
                        onClick={() => {
                          setOpen(false);
                          onOpenMC311(query.trim());
                        }}
                        className="underline font-semibold accent-text cursor-pointer"
                      >
                        {t.callMc311}
                      </button>
                    </div>
                  ) : (
                    <ul>
                      {results.map((item, idx) => (
                        <li
                          key={item.id}
                          id={item.id}
                          role="option"
                          aria-selected={idx === activeIndex}
                        >
                          <button
                            type="button"
                            onClick={() => {
                              item.onSelect();
                              setOpen(false);
                            }}
                            className={`w-full text-left px-4 py-3 flex items-center justify-between gap-3 border-b last:border-b-0 border-hairline transition-colors cursor-pointer ${
                              idx === activeIndex ? 'accent-soft-bg' : 'hover:bg-black/5'
                            }`}
                          >
                            <div className="min-w-0">
                              <p className="text-sm font-semibold text-primary-ink truncate">
                                {item.title}
                              </p>
                              <p className="text-xs text-muted-ink mt-0.5 truncate">{item.meta}</p>
                            </div>
                            <ArrowRight className="w-4 h-4 text-muted-ink shrink-0" aria-hidden="true" />
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                  <div className="px-4 py-2.5 surface-subtle border-t border-hairline flex items-center justify-between gap-2 text-xs">
                    <span className="text-muted-ink">Need filters by department or topic?</span>
                    <button
                      type="button"
                      onClick={() => {
                        setOpen(false);
                        onNavigate(`#search?q=${encodeURIComponent(query.trim())}`);
                      }}
                      className="font-semibold accent-text hover:underline underline-offset-4 cursor-pointer whitespace-nowrap"
                    >
                      Open full search &amp; filters →
                    </button>
                  </div>
                </div>
              )}
            </form>

            {/* Visible Instant Answer prompts */}
            <div className="mt-3.5 flex flex-wrap items-center gap-x-2 gap-y-1.5 text-xs sm:text-sm">
              <span className="text-muted-ink font-medium">Try asking:</span>
              {[
                'Is my rent increase allowed?',
                'Medicaid work rules',
                '20910 recycling',
                'Library late fees',
                'ASL interpreter',
              ].map((sample) => (
                <button
                  key={sample}
                  type="button"
                  onClick={() => {
                    setQuery(sample);
                    setOpen(true);
                    setActiveIndex(-1);
                    inputRef.current?.focus();
                  }}
                  className="surface-subtle hover:opacity-80 border border-hairline rounded-md px-2.5 py-1 text-xs font-medium text-primary-ink cursor-pointer whitespace-nowrap"
                >
                  {sample}
                </button>
              ))}
              <button
                type="button"
                onClick={() => onNavigate('#search')}
                className="text-xs font-semibold accent-text underline underline-offset-4 hover:opacity-80 cursor-pointer whitespace-nowrap ml-1"
              >
                Full search &amp; filters
              </button>
            </div>

            {/* Common tasks inline row */}
            <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm">
              <span className="text-muted-ink font-medium">{t.popularTasks}:</span>
              {quickTasks.map((task) => (
                <button
                  key={task.label}
                  type="button"
                  onClick={task.action}
                  className="text-primary-ink underline underline-offset-4 decoration-1 hover:opacity-75 font-medium cursor-pointer whitespace-nowrap py-1"
                >
                  {task.label}
                </button>
              ))}
            </div>
          </div>

          {/* Right media column */}
          <div className="lg:col-span-5 flex flex-col">
            <div className="relative flex-1 min-h-[240px] sm:min-h-[300px] lg:min-h-[340px] rounded-xl overflow-hidden border border-hairline">
              <AccessibleImage
                src={heroSrc}
                alt={heroAlt}
                className="w-full h-full object-cover"
                fallbackLabel="Montgomery County Civic Center"
              />
            </div>
            <p className="mt-2.5 text-xs text-muted-ink">{heroCaption}</p>
          </div>
        </div>

        {/* Full-width 4-column operational ribbon directly beneath hero split */}
        <div className="mt-10 pt-8 border-t border-hairline grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {operationalRibbon.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.title}
                type="button"
                onClick={item.onClick}
                className="group text-left surface-canvas hover:surface-subtle border border-hairline rounded-xl p-4 sm:p-5 flex items-start gap-3.5 transition-colors cursor-pointer min-h-[88px]"
              >
                <div className="w-10 h-10 rounded-lg accent-soft-bg flex items-center justify-center shrink-0">
                  <Icon className="w-5 h-5" aria-hidden="true" />
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-medium text-muted-ink">{item.title}</p>
                  <p className="text-base font-semibold text-primary-ink mt-0.5 tabular-nums group-hover:underline underline-offset-4">
                    {item.value}
                  </p>
                  <p className="text-xs text-secondary-ink mt-1 leading-snug">{item.sub}</p>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}

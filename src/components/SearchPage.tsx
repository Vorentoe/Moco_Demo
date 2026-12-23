import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Bookmark,
  ChevronDown,
  ExternalLink,
  FileText,
  Loader2,
  Search,
  SlidersHorizontal,
  Sparkles,
  X,
} from 'lucide-react';
import type { CMSDocument, CMSPageLayout } from '../types/cms';
import type {
  CountyAlert,
  CountyDepartment,
  CountyEvent,
  CountyService,
  NewsItem,
} from '../types/county';
import type { RagKnowledgeChunk } from '../utils/countyKnowledgeBuilder';
import { runAiSiteSearch, type AiSiteSearchResponse } from '../utils/aiSearchClient';
import { OfficialSourceLink } from './OfficialSourceLink';
import type { SiteAnswer } from '../utils/answerFinder';
import { findQuickAnswers, isBenefitAnswer } from '../utils/quickAnswers';
import {
  buildUnifiedSearchIndex,
  scoreSearchDocument,
  weakMatchCutoff,
  type SearchAudienceFilter,
  type SearchResultType,
  type UnifiedSearchDocument,
} from '../utils/portalSearchIndex';

interface SearchPageProps {
  initialQuery?: string;
  initialType?: SearchResultType | 'all';
  services: CountyService[];
  departments: CountyDepartment[];
  news: NewsItem[];
  events: CountyEvent[];
  alerts: CountyAlert[];
  documents: CMSDocument[];
  pageLayouts?: CMSPageLayout[];
  ragChunks: RagKnowledgeChunk[];
  savedServiceIds: string[];
  onToggleSaveService: (id: string) => void;
  onSelectService: (service: CountyService) => void;
  onOpenDepartment: (id: string) => void;
  onNavigate: (hash: string) => void;
  onOpenMC311: (topic?: string) => void;
  onGoHome: () => void;
}

const PAGE_SIZE = 12;

type SortMode = 'relevance' | 'title' | 'newest';

const TYPE_OPTIONS: { id: SearchResultType | 'all'; label: string }[] = [
  { id: 'all', label: 'All types' },
  { id: 'service', label: 'Services' },
  { id: 'document', label: 'Documents & PDFs' },
  { id: 'hub', label: 'Hubs & Guides' },
  { id: 'department', label: 'Departments' },
  { id: 'mc311', label: 'County 311' },
  { id: 'news', label: 'News' },
  { id: 'event', label: 'Events' },
  { id: 'alert', label: 'Alerts' },
];

export function SearchPage({
  initialQuery = '',
  initialType = 'all',
  services,
  departments,
  news,
  events,
  alerts,
  documents,
  pageLayouts,
  ragChunks,
  savedServiceIds,
  onToggleSaveService,
  onSelectService,
  onOpenDepartment,
  onNavigate,
  onOpenMC311,
  onGoHome,
}: SearchPageProps) {
  const [query, setQuery] = useState(initialQuery);
  const [typeFilter, setTypeFilter] = useState<SearchResultType | 'all'>(initialType);
  const [departmentFilter, setDepartmentFilter] = useState<string>('all');
  const [audienceFilter, setAudienceFilter] = useState<SearchAudienceFilter>('all');
  const [sortMode, setSortMode] = useState<SortMode>('relevance');
  const [visibleLimit, setVisibleLimit] = useState(PAGE_SIZE);
  const [activeDoc, setActiveDoc] = useState<CMSDocument | null>(null);

  // Grounded AI site search state
  const [aiQuery, setAiQuery] = useState('');
  const [aiResult, setAiResult] = useState<AiSiteSearchResponse | null>(null);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  const index = useMemo(
    () =>
      buildUnifiedSearchIndex({
        services,
        departments,
        news,
        events,
        alerts,
        documents,
        pageLayouts,
      }),
    [services, departments, news, events, alerts, documents, pageLayouts],
  );

  const [filtersOpen, setFiltersOpen] = useState(false);

  const triggerAiSearch = useCallback(
    async (rawQuery: string) => {
      const clean = rawQuery.trim();
      abortRef.current?.abort();

      if (clean.length < 2) {
        setAiQuery('');
        setAiResult(null);
        setAiError(null);
        setAiLoading(false);
        return;
      }

      const controller = new AbortController();
      abortRef.current = controller;
      setAiQuery(clean);
      setAiLoading(true);
      setAiError(null);
      setAiResult(null);

      try {
        const res = await runAiSiteSearch({
          query: clean,
          index,
          ragChunks,
          signal: controller.signal,
        });
        if (!controller.signal.aborted) {
          setAiResult(res);
        }
      } catch (err) {
        if (controller.signal.aborted) return;
        setAiError(
          err instanceof Error
            ? err.message
            : 'Could not reach AI search right now. Direct site matches are shown below.',
        );
      } finally {
        if (!controller.signal.aborted) {
          setAiLoading(false);
        }
      }
    },
    [index, ragChunks],
  );

  useEffect(() => {
    setQuery(initialQuery);
    setTypeFilter(initialType);
    setVisibleLimit(PAGE_SIZE);
    window.scrollTo({ top: 0, behavior: 'auto' });
    if (initialQuery.trim().length >= 2) {
      void triggerAiSearch(initialQuery);
    } else {
      abortRef.current?.abort();
      setAiQuery('');
      setAiResult(null);
      setAiError(null);
      setAiLoading(false);
    }
    return () => {
      abortRef.current?.abort();
    };
  }, [initialQuery, initialType, triggerAiSearch]);

  const isFreshAi = Boolean(aiQuery && aiQuery.toLowerCase() === query.trim().toLowerCase());

  const aiRankMap = useMemo(() => {
    const map = new Map<string, number>();
    if (isFreshAi && aiResult) {
      aiResult.matchedIds.forEach((id, idx) => map.set(id, idx));
    }
    return map;
  }, [isFreshAi, aiResult]);

  const quickAnswers = useMemo(
    () => (query.trim().length >= 2 ? findQuickAnswers(query) : []),
    [query],
  );
  const benefitAnswers = quickAnswers.filter(isBenefitAnswer);

  const renderQuickAnswer = (ans: SiteAnswer) => (
    <div key={ans.id} className="surface-subtle border border-hairline rounded-xl p-5 space-y-2">
      <p className="text-xs font-medium text-muted-ink">Quick site answer · {ans.sourceLabel}</p>
      <h2 className="text-base sm:text-lg font-semibold text-primary-ink">{ans.question}</h2>
      <p className="text-sm text-secondary-ink leading-relaxed">{ans.answer}</p>
      <OfficialSourceLink href={ans.officialLink?.url} label={ans.officialLink?.label ?? ''} />
      <button
        type="button"
        onClick={() => {
          if (ans.target.kind === 'service') {
            onSelectService(ans.target.service);
          } else if (ans.target.kind === 'department') {
            onOpenDepartment(ans.target.id);
          } else {
            onNavigate(ans.target.hash);
          }
        }}
        className="inline-flex items-center gap-1.5 min-h-[44px] text-left text-sm font-semibold accent-text hover:underline underline-offset-4 cursor-pointer"
      >
        <span>{ans.actionLabel}</span>
        <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
      </button>
    </div>
  );

  // Site matches FIRST, augmented with AI-discovered semantic matches from the site catalog
  const scoredPool = useMemo(() => {
    const q = query.trim();
    const out: { doc: UnifiedSearchDocument; score: number; aiMatched: boolean }[] = [];
    const scored = index.map((doc) => ({ doc, directScore: scoreSearchDocument(doc, q) }));
    const cutoff = weakMatchCutoff(Math.max(0, ...scored.map((entry) => entry.directScore)));
    for (const { doc, directScore } of scored) {
      const aiIdx = aiRankMap.get(doc.id);
      const aiBoost = aiIdx !== undefined ? 180 - aiIdx * 18 : 0;
      const totalScore = directScore + aiBoost;
      if (q && (totalScore <= 0 || totalScore < cutoff)) continue;
      out.push({ doc, score: totalScore, aiMatched: aiIdx !== undefined });
    }
    return out;
  }, [index, query, aiRankMap]);

  // When a county topic fits best, this site has no page for it and a quick answer would be off topic.
  const bestMatch = scoredPool.reduce<(typeof scoredPool)[number] | null>(
    (best, entry) => (!best || entry.score > best.score ? entry : best),
    null,
  );
  const otherAnswers =
    bestMatch?.doc.type === 'mc311' ? [] : quickAnswers.filter((a) => !isBenefitAnswer(a));

  const typeCounts = useMemo(() => {
    const counts: Record<string, number> = { all: 0 };
    for (const { doc } of scoredPool) {
      if (departmentFilter !== 'all' && doc.departmentId !== departmentFilter) continue;
      if (audienceFilter === 'online' && !doc.onlineAvailable) continue;
      if (
        (audienceFilter === 'residents' || audienceFilter === 'business') &&
        !doc.audiences.includes(audienceFilter)
      ) {
        continue;
      }
      counts.all = (counts.all || 0) + 1;
      counts[doc.type] = (counts[doc.type] || 0) + 1;
    }
    return counts;
  }, [scoredPool, departmentFilter, audienceFilter]);

  const departmentOptions = useMemo(() => {
    const map = new Map<string, string>();
    for (const { doc } of scoredPool) {
      if (doc.departmentId && doc.departmentName) {
        map.set(doc.departmentId, doc.departmentName);
      }
    }
    return Array.from(map.entries()).sort((a, b) => a[1].localeCompare(b[1]));
  }, [scoredPool]);

  const filteredResults = useMemo(() => {
    const matches = scoredPool.filter(({ doc }) => {
      if (typeFilter !== 'all' && doc.type !== typeFilter) return false;
      if (departmentFilter !== 'all' && doc.departmentId !== departmentFilter) return false;
      if (audienceFilter === 'online' && !doc.onlineAvailable) return false;
      if (
        (audienceFilter === 'residents' || audienceFilter === 'business') &&
        !doc.audiences.includes(audienceFilter)
      ) {
        return false;
      }
      return true;
    });

    const sorted = [...matches];
    if (sortMode === 'title') {
      sorted.sort((a, b) => a.doc.title.localeCompare(b.doc.title));
    } else if (sortMode === 'newest') {
      sorted.sort((a, b) => b.doc.sortDate - a.doc.sortDate || b.score - a.score);
    } else {
      sorted.sort((a, b) => b.score - a.score || a.doc.title.localeCompare(b.doc.title));
    }
    return sorted;
  }, [scoredPool, typeFilter, departmentFilter, audienceFilter, sortMode]);

  const visibleResults = filteredResults.slice(0, visibleLimit);
  const hasActiveFilters =
    query.trim().length > 0 ||
    typeFilter !== 'all' ||
    departmentFilter !== 'all' ||
    audienceFilter !== 'all';

  const handleOpenDoc = (doc: UnifiedSearchDocument) => {
    if (doc.target.kind === 'service') {
      onSelectService(doc.target.service);
    } else if (doc.target.kind === 'department') {
      onOpenDepartment(doc.target.departmentId);
    } else if (doc.target.kind === 'document') {
      setActiveDoc(doc.target.document);
    } else if (doc.target.kind === 'external') {
      window.open(doc.target.url, '_blank', 'noopener,noreferrer');
    } else {
      onNavigate(doc.target.hash);
    }
  };

  const resetFilters = () => {
    abortRef.current?.abort();
    setQuery('');
    setAiQuery('');
    setAiResult(null);
    setAiError(null);
    setAiLoading(false);
    setTypeFilter('all');
    setDepartmentFilter('all');
    setAudienceFilter('all');
    setSortMode('relevance');
    setVisibleLimit(PAGE_SIZE);
  };

  return (
    <div className="surface-canvas">
      <section className="surface-card border-b border-hairline">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-8 space-y-5">
          <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs sm:text-sm text-muted-ink">
            <button
              type="button"
              onClick={onGoHome}
              className="inline-flex items-center gap-1.5 hover:text-primary-ink hover:underline underline-offset-4 cursor-pointer min-h-[36px]"
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              <span>Home</span>
            </button>
            <span aria-hidden="true">/</span>
            <span className="text-primary-ink font-medium">Search &amp; Directory</span>
          </nav>

          <div className="max-w-3xl">
            <h1 className="font-display text-3xl sm:text-4xl font-semibold text-primary-ink tracking-tight">
              Search Montgomery County
            </h1>
            <p className="mt-2 text-sm sm:text-base text-secondary-ink leading-relaxed">
              Type a few words or ask a question.
            </p>
          </div>

          <form
            role="search"
            onSubmit={(e) => {
              e.preventDefault();
              setVisibleLimit(PAGE_SIZE);
              void triggerAiSearch(query);
            }}
            className="max-w-3xl flex flex-col sm:flex-row gap-2.5"
          >
            <div className="relative flex-1">
              <label htmlFor="full-portal-search" className="sr-only">
                Search all county services, departments, news, and guides
              </label>
              <Search
                className="w-5 h-5 text-muted-ink absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                id="full-portal-search"
                type="search"
                value={query}
                onChange={(e) => {
                  const val = e.target.value;
                  setQuery(val);
                  setVisibleLimit(PAGE_SIZE);
                  if (!val.trim()) {
                    abortRef.current?.abort();
                    setAiQuery('');
                    setAiResult(null);
                    setAiError(null);
                    setAiLoading(false);
                  }
                }}
                placeholder="Ask a question or search permits, Ride On, rent cap, SNAP, 20910..."
                className="w-full min-h-[48px] pl-11 pr-10 py-2.5 rounded-lg surface-canvas border border-hairline text-base text-primary-ink placeholder:text-muted-ink"
              />
              {query && (
                <button
                  type="button"
                  aria-label="Clear search query"
                  onClick={() => {
                    abortRef.current?.abort();
                    setQuery('');
                    setAiQuery('');
                    setAiResult(null);
                    setAiError(null);
                    setAiLoading(false);
                    setVisibleLimit(PAGE_SIZE);
                  }}
                  className="absolute right-2 top-1/2 -translate-y-1/2 min-w-[36px] min-h-[36px] flex items-center justify-center rounded-md text-muted-ink hover:text-primary-ink cursor-pointer"
                >
                  <X className="w-4 h-4" aria-hidden="true" />
                </button>
              )}
            </div>
            <button
              type="submit"
              className="btn-civic-primary min-h-[48px] px-6 py-2.5 rounded-lg text-sm font-semibold whitespace-nowrap shrink-0 cursor-pointer inline-flex items-center justify-center gap-2"
            >
              {aiLoading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                  <span>Searching…</span>
                </>
              ) : (
                <span>Search</span>
              )}
            </button>
          </form>

          {/* Content-type facet tabs */}
          <div
            role="tablist"
            aria-label="Filter search results by content type"
            className="flex gap-2 overflow-x-auto pb-1 -mx-4 px-4 sm:mx-0 sm:px-0 sm:flex-wrap"
          >
            {TYPE_OPTIONS.map((opt) => {
              const count = typeCounts[opt.id] || 0;
              const active = typeFilter === opt.id;
              return (
                <button
                  key={opt.id}
                  role="tab"
                  type="button"
                  aria-selected={active}
                  onClick={() => {
                    setTypeFilter(opt.id);
                    setVisibleLimit(PAGE_SIZE);
                  }}
                  className={`min-h-[38px] px-3.5 py-1.5 rounded-lg text-sm font-medium border transition-colors whitespace-nowrap shrink-0 cursor-pointer tabular-nums ${
                    active
                      ? 'btn-civic-primary border-transparent'
                      : 'surface-canvas border-hairline text-secondary-ink hover:text-primary-ink'
                  }`}
                >
                  {opt.label} ({count})
                </button>
              );
            })}
          </div>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Facet Sidebar */}
          <aside
            aria-label="Search filters"
            className="lg:col-span-3 surface-card border border-hairline rounded-xl p-2 lg:p-5"
          >
            {/* On phones the filters stay closed, so results come first */}
            <button
              type="button"
              aria-expanded={filtersOpen}
              aria-controls="search-filters"
              onClick={() => setFiltersOpen((prev) => !prev)}
              className="lg:hidden w-full min-h-[44px] px-3 flex items-center justify-between gap-2 text-base font-semibold text-primary-ink cursor-pointer"
            >
              <span className="inline-flex items-center gap-2">
                <SlidersHorizontal className="w-4 h-4 text-muted-ink" aria-hidden="true" />
                Refine results
              </span>
              <ChevronDown
                className={`w-4 h-4 transition-transform ${filtersOpen ? 'rotate-180' : ''}`}
                aria-hidden="true"
              />
            </button>
            <div
              id="search-filters"
              className={`${filtersOpen ? 'block' : 'hidden'} lg:block p-3 lg:p-0 space-y-5`}
            >
            <div className="flex items-center justify-between gap-2 pb-3 border-b border-hairline">
              <div className="hidden lg:flex items-center gap-2 text-sm font-semibold text-primary-ink">
                <SlidersHorizontal className="w-4 h-4 text-muted-ink" aria-hidden="true" />
                <span>Refine results</span>
              </div>
              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={resetFilters}
                  className="text-xs font-semibold accent-text hover:underline cursor-pointer"
                >
                  Reset all
                </button>
              )}
            </div>

            <div className="space-y-2">
              <label htmlFor="facet-dept" className="block text-xs font-semibold text-primary-ink">
                Department or office
              </label>
              <select
                id="facet-dept"
                value={departmentFilter}
                onChange={(e) => {
                  setDepartmentFilter(e.target.value);
                  setVisibleLimit(PAGE_SIZE);
                }}
                className="w-full min-h-[42px] px-3 py-2 rounded-lg surface-canvas border border-hairline text-sm text-primary-ink"
              >
                <option value="all">All departments</option>
                {departmentOptions.map(([id, name]) => (
                  <option key={id} value={id}>
                    {name}
                  </option>
                ))}
              </select>
            </div>

            <fieldset className="space-y-2">
              <legend className="text-xs font-semibold text-primary-ink">Audience &amp; access</legend>
              <div className="space-y-1.5">
                {[
                  { id: 'all', label: 'All residents & businesses' },
                  { id: 'online', label: 'Available online' },
                  { id: 'residents', label: 'Resident services' },
                  { id: 'business', label: 'Businesses & vendors' },
                ].map((opt) => (
                  <label
                    key={opt.id}
                    className="flex items-center gap-2.5 text-sm text-secondary-ink cursor-pointer py-1"
                  >
                    <input
                      type="radio"
                      name="search-audience"
                      value={opt.id}
                      checked={audienceFilter === opt.id}
                      onChange={() => {
                        setAudienceFilter(opt.id as SearchAudienceFilter);
                        setVisibleLimit(PAGE_SIZE);
                      }}
                      className="w-4 h-4 accent-[var(--accent-primary)]"
                    />
                    <span>{opt.label}</span>
                  </label>
                ))}
              </div>
            </fieldset>

            <div className="space-y-2">
              <label htmlFor="facet-sort" className="block text-xs font-semibold text-primary-ink">
                Sort order
              </label>
              <select
                id="facet-sort"
                value={sortMode}
                onChange={(e) => setSortMode(e.target.value as SortMode)}
                className="w-full min-h-[42px] px-3 py-2 rounded-lg surface-canvas border border-hairline text-sm text-primary-ink"
              >
                <option value="relevance">Best match</option>
                <option value="title">Alphabetical (A–Z)</option>
                <option value="newest">Newest updated</option>
              </select>
            </div>

            <div className="pt-3 border-t border-hairline space-y-2 text-xs text-muted-ink leading-relaxed">
              <p>
                Searching <strong className="text-primary-ink tabular-nums">{index.length}</strong>{' '}
                published county entries first, then summarizing with AI.
              </p>
              <button
                type="button"
                onClick={() => onOpenMC311(query.trim() || undefined)}
                className="text-xs font-semibold accent-text hover:underline cursor-pointer text-left"
              >
                Can&apos;t find a page? Contact MC311
              </button>
            </div>
            </div>
          </aside>

          {/* Results Column */}
          <div className="lg:col-span-9 space-y-4">
            {/* Checked benefit answers stay above any AI answer */}
            {benefitAnswers.map(renderQuickAnswer)}

            {/* AI Site Search Card */}
            {isFreshAi && aiLoading && (
              <div className="surface-card border border-hairline rounded-xl p-5 flex items-center gap-3 text-sm text-secondary-ink">
                <Loader2 className="w-4 h-4 animate-spin accent-text shrink-0" aria-hidden="true" />
                <span>
                  Searching Montgomery County content and drafting a grounded AI answer for “{aiQuery}”…
                </span>
              </div>
            )}

            {isFreshAi && aiResult && !aiLoading && (
              <div className="surface-subtle border border-hairline rounded-xl p-5 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-xs font-semibold accent-text inline-flex items-center gap-1.5">
                    <Sparkles className="w-4 h-4" aria-hidden="true" />
                    <span>AI Answer from Montgomery County Site</span>
                  </p>
                  {aiResult.confidence === 'low' && (
                    <span className="text-xs text-muted-ink">
                      Site content did not cover every detail — confirm with MC311
                    </span>
                  )}
                </div>

                {aiResult.isEmergency && (
                  <div
                    role="alert"
                    className="rounded-lg border border-hairline px-3.5 py-2.5 text-xs sm:text-sm font-semibold text-primary-ink flex items-start gap-2"
                    style={{ backgroundColor: 'var(--accent-gold-bg)' }}
                  >
                    <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                    <span>
                      For immediate danger call <strong>911</strong>. Mental health crisis support:{' '}
                      <strong>240-777-4000</strong> or <strong>988</strong>.
                    </span>
                  </div>
                )}

                <p className="text-sm sm:text-base text-primary-ink leading-relaxed whitespace-pre-line">
                  {aiResult.answer}
                </p>

                {aiResult.suggestedMc311.shouldOffer && (
                  <div className="pt-1">
                    <button
                      type="button"
                      onClick={() =>
                        onOpenMC311(aiResult.suggestedMc311.topic || query.trim())
                      }
                      className="btn-civic-secondary min-h-[40px] px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <span>How to ask the county for this</span>
                      <ArrowRight className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </div>
                )}

                {aiResult.followUpSuggestions.length > 0 && (
                  <div className="pt-2 border-t border-hairline flex flex-wrap items-center gap-2">
                    <span className="text-xs font-medium text-muted-ink">Related searches:</span>
                    {aiResult.followUpSuggestions.map((suggestion) => (
                      <button
                        key={suggestion}
                        type="button"
                        onClick={() => {
                          setQuery(suggestion);
                          setVisibleLimit(PAGE_SIZE);
                          void triggerAiSearch(suggestion);
                        }}
                        className="surface-card hover:border-[var(--border-strong)] border border-hairline rounded-md px-3 py-1 text-xs font-medium text-primary-ink cursor-pointer"
                      >
                        {suggestion}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}

            {isFreshAi && aiError && !aiLoading && (
              <div
                role="alert"
                className="surface-subtle border border-hairline rounded-xl px-4 py-3 text-xs sm:text-sm text-secondary-ink"
              >
                {aiError}
              </div>
            )}

            {/* Prompt to run AI summary if user typed a new query without submitting yet */}
            {query.trim().length >= 2 && !isFreshAi && (
              <div className="surface-subtle border border-hairline rounded-xl px-4 py-3 flex flex-wrap items-center justify-between gap-2">
                <p className="text-xs sm:text-sm text-secondary-ink">
                  Showing direct matches on this site for <strong className="text-primary-ink">“{query.trim()}”</strong>.
                </p>
                <button
                  type="button"
                  onClick={() => void triggerAiSearch(query)}
                  className="text-xs sm:text-sm font-semibold accent-text hover:underline inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Get an AI summary</span>
                </button>
              </div>
            )}

            {/* Other site answers (when AI hasn't answered this query yet) */}
            {(!isFreshAi || (!aiResult && !aiLoading)) && otherAnswers.map(renderQuickAnswer)}

            <div className="flex flex-wrap items-center justify-between gap-2">
              <p aria-live="polite" className="text-sm text-secondary-ink tabular-nums">
                Showing{' '}
                <strong className="text-primary-ink">
                  {Math.min(visibleResults.length, filteredResults.length)}
                </strong>{' '}
                of <strong className="text-primary-ink">{filteredResults.length}</strong> matching
                site result{filteredResults.length === 1 ? '' : 's'}
                {query.trim() ? ` for “${query.trim()}”` : ''}
              </p>
            </div>

            {filteredResults.length === 0 ? (
              <div className="surface-card border border-hairline rounded-xl p-10 text-center space-y-3">
                <h2 className="text-lg font-semibold text-primary-ink">No matching county pages</h2>
                <p className="text-sm text-secondary-ink max-w-md mx-auto">
                  {isFreshAi
                    ? 'Try clearing a filter, trying a related search above, or contacting MC311 for help locating a county form or service.'
                    : 'Try other words, or clear one of your filters.'}
                </p>
                <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
                  {!isFreshAi && query.trim().length >= 2 && (
                    <button
                      type="button"
                      onClick={() => void triggerAiSearch(query)}
                      className="btn-civic-primary min-h-[42px] px-4 py-2 rounded-lg text-sm font-semibold cursor-pointer inline-flex items-center gap-1.5"
                    >
                      <span>Search again</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={resetFilters}
                    className="btn-civic-secondary min-h-[42px] px-4 py-2 rounded-lg text-sm font-semibold cursor-pointer"
                  >
                    Clear filters
                  </button>
                  <button
                    type="button"
                    onClick={() => onOpenMC311(query.trim() || undefined)}
                    className="btn-civic-secondary min-h-[42px] px-4 py-2 rounded-lg text-sm font-semibold cursor-pointer"
                  >
                    Contact MC311
                  </button>
                </div>
              </div>
            ) : (
              <>
                <div className="divide-y divide-[var(--border-hairline)] surface-card border border-hairline rounded-xl overflow-hidden">
                  {visibleResults.map(({ doc, aiMatched }) => {
                    const isSaved =
                      doc.target.kind === 'service' && savedServiceIds.includes(doc.target.service.id);
                    const resultClass =
                      'flex-1 min-w-0 text-left flex items-center justify-between gap-4 group';
                    const details = (
                      <div className="min-w-0 space-y-1">
                        <p className="text-xs font-medium text-muted-ink truncate">
                          <span className="font-semibold text-primary-ink">{doc.typeLabel}</span>
                          <span aria-hidden="true"> · </span>
                          <span>{doc.departmentName}</span>
                          <span aria-hidden="true"> · </span>
                          <span>{doc.metaLine}</span>
                          {aiMatched && (
                            <>
                              <span aria-hidden="true"> · </span>
                              <span className="accent-text font-semibold">Best AI match</span>
                            </>
                          )}
                        </p>
                        <h3 className="text-base font-semibold text-primary-ink leading-snug group-hover:underline underline-offset-4">
                          {doc.title}
                        </h3>
                        <p
                          // Never cut off a phone number.
                          className={`text-sm text-secondary-ink leading-relaxed ${doc.mc311 ? '' : 'line-clamp-2'}`}
                        >
                          {doc.summary}
                        </p>
                      </div>
                    );
                    return (
                      <div
                        key={doc.id}
                        className="px-5 py-4 flex items-center justify-between gap-3 hover:bg-[var(--surface-subtle)] transition-colors"
                      >
                        {doc.target.kind === 'external' ? (
                          <a
                            href={doc.target.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className={resultClass}
                          >
                            {details}
                            <span className="sr-only">(opens in a new tab)</span>
                            <ExternalLink className="w-4 h-4 accent-text shrink-0" aria-hidden="true" />
                          </a>
                        ) : (
                          <button
                            type="button"
                            onClick={() => handleOpenDoc(doc)}
                            className={`${resultClass} cursor-pointer`}
                          >
                            {details}
                            <ArrowRight
                              className="w-4 h-4 accent-text shrink-0 transition-transform group-hover:translate-x-0.5"
                              aria-hidden="true"
                            />
                          </button>
                        )}
                        {doc.target.kind === 'service' && (
                          <button
                            type="button"
                            aria-label={isSaved ? `Remove ${doc.title} from saved` : `Save ${doc.title}`}
                            aria-pressed={isSaved}
                            onClick={() => {
                              if (doc.target.kind === 'service') {
                                onToggleSaveService(doc.target.service.id);
                              }
                            }}
                            className={`min-w-[38px] min-h-[38px] shrink-0 rounded-md flex items-center justify-center transition-colors cursor-pointer ${
                              isSaved ? 'accent-text' : 'text-muted-ink hover:text-primary-ink'
                            }`}
                          >
                            <Bookmark
                              className="w-4 h-4"
                              fill={isSaved ? 'currentColor' : 'none'}
                              aria-hidden="true"
                            />
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>

                {visibleResults.length < filteredResults.length && (
                  <div className="pt-2 flex justify-center sm:justify-start">
                    <button
                      type="button"
                      onClick={() => setVisibleLimit((prev) => prev + PAGE_SIZE)}
                      className="btn-civic-secondary min-h-[42px] px-5 py-2 rounded-lg text-sm font-semibold cursor-pointer tabular-nums"
                    >
                      Show more results ({filteredResults.length - visibleResults.length} remaining)
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </section>

      {/* Accessible Document & PDF Preview Modal */}
      {activeDoc && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-[2px] p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="doc-preview-title"
          onClick={() => setActiveDoc(null)}
        >
          <div
            className="w-full max-w-2xl max-h-[85vh] surface-card border border-hairline rounded-2xl shadow-2xl flex flex-col overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-4 border-b border-hairline flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="text-xs font-medium text-muted-ink">
                  {activeDoc.docType.toUpperCase()} · {activeDoc.departmentName}
                  {activeDoc.fileSizeLabel ? ` · ${activeDoc.fileSizeLabel}` : ''}
                </p>
                <h2
                  id="doc-preview-title"
                  className="mt-1 font-display text-lg sm:text-xl font-semibold text-primary-ink leading-snug"
                >
                  {activeDoc.title}
                </h2>
              </div>
              <button
                type="button"
                aria-label="Close document preview"
                onClick={() => setActiveDoc(null)}
                className="min-w-[40px] min-h-[40px] -mr-2 -mt-1 rounded-lg flex items-center justify-center text-secondary-ink hover:text-primary-ink cursor-pointer shrink-0"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>

            <div className="p-5 overflow-y-auto space-y-4 text-sm text-secondary-ink leading-relaxed">
              <p className="text-primary-ink font-medium">{activeDoc.summary}</p>
              {activeDoc.extractedText && (
                <div className="surface-subtle border border-hairline rounded-xl p-4 space-y-1.5">
                  <p className="text-xs font-semibold text-primary-ink inline-flex items-center gap-1.5">
                    <FileText className="w-3.5 h-3.5 accent-text" aria-hidden="true" />
                    <span>Accessible plain-text summary (indexed for Search &amp; Ask Guide)</span>
                  </p>
                  <p className="text-sm text-secondary-ink whitespace-pre-line">
                    {activeDoc.extractedText}
                  </p>
                </div>
              )}
              <p className="text-xs text-muted-ink">
                Accessibility description: {activeDoc.altText}
                {activeDoc.wcagVerified ? ' · WCAG checked' : ''}
              </p>
            </div>

            <div className="px-5 py-3.5 border-t border-hairline surface-subtle flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => {
                  const deptId = activeDoc.departmentId;
                  setActiveDoc(null);
                  onOpenDepartment(deptId);
                }}
                className="text-xs font-semibold accent-text hover:underline cursor-pointer"
              >
                View owning department →
              </button>
              <div className="flex items-center gap-2">
                {activeDoc.fileUrl && (
                  <a
                    href={activeDoc.fileUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-civic-primary min-h-[40px] px-4 py-2 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5"
                  >
                    <span>Open official file</span>
                    <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                  </a>
                )}
                <button
                  type="button"
                  onClick={() => setActiveDoc(null)}
                  className="btn-civic-secondary min-h-[40px] px-4 py-2 rounded-lg text-xs font-semibold cursor-pointer"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

import { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  Bus,
  Loader2,
  Phone,
  Recycle,
  Search,
  Sparkles,
  X,
} from 'lucide-react';
import { COUNTY_IMAGES } from '../data/countyData';
import { findSiteAnswers, type SiteAnswer } from '../utils/answerFinder';
import {
  buildUnifiedSearchIndex,
  scoreSearchDocument,
  type UnifiedSearchDocument,
} from '../utils/portalSearchIndex';
import { runAiSiteSearch, type AiSiteSearchResponse } from '../utils/aiSearchClient';
import type { RagKnowledgeChunk } from '../utils/countyKnowledgeBuilder';
import type {
  CountyAlert,
  CountyDepartment,
  CountyEvent,
  CountyService,
  NewsItem,
} from '../types/county';
import type { CMSDocument, CMSPageHeroOverride, CMSPageLayout } from '../types/cms';
import type { TranslationPack } from '../data/translations';
import type { MC311PrefillDraft } from './CountyAssistant';
import { COUNTY_MEDIA_MAP, resolveMediaImageSrc } from '../lib/countyMedia';
import { AccessibleImage } from './AccessibleImage';
import { WixHeroEditButton } from './WixHeroEditButton';

interface HeroSearchProps {
  t: TranslationPack;
  services: CountyService[];
  departments: CountyDepartment[];
  news: NewsItem[];
  events: CountyEvent[];
  alerts: CountyAlert[];
  documents: CMSDocument[];
  pageLayouts?: CMSPageLayout[];
  ragChunks: RagKnowledgeChunk[];
  heroOverride?: CMSPageHeroOverride;
  visualEditMode?: boolean;
  onEditHero?: () => void;
  onSelectService: (service: CountyService) => void;
  onSelectDepartment: (id: string) => void;
  onNavigate: (hash: string) => void;
  onOpenMC311: (topic?: string) => void;
  onPrefillMC311: (draft: MC311PrefillDraft) => void;
}

export function HeroSearch({
  t,
  services,
  departments,
  news,
  events,
  alerts,
  documents,
  pageLayouts,
  ragChunks,
  heroOverride,
  visualEditMode = false,
  onEditHero,
  onSelectService,
  onSelectDepartment,
  onNavigate,
  onOpenMC311,
  onPrefillMC311,
}: HeroSearchProps) {
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const [submittedQuery, setSubmittedQuery] = useState('');
  const [aiResult, setAiResult] = useState<AiSiteSearchResponse | null>(null);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);

  const inputRef = useRef<HTMLInputElement>(null);
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    return () => {
      abortRef.current?.abort();
    };
  }, []);

  const searchIndex = useMemo(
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

  const docById = useMemo(() => {
    const map = new Map<string, UnifiedSearchDocument>();
    for (const doc of searchIndex) {
      map.set(doc.id, doc);
    }
    return map;
  }, [searchIndex]);

  // Direct site content matches computed synchronously as the user types or submits
  const directMatches = useMemo(() => {
    const q = query.trim();
    if (!q) return [];
    return searchIndex
      .map((doc) => ({ doc, score: scoreSearchDocument(doc, q) }))
      .filter((entry) => entry.score > 0)
      .sort((a, b) => b.score - a.score || a.doc.title.localeCompare(b.doc.title))
      .slice(0, 8);
  }, [searchIndex, query]);

  // Combine direct site matches FIRST with AI semantic matches for the active submitted query
  const displayedMatches = useMemo(() => {
    const q = query.trim();
    const isFreshAi = Boolean(aiResult && submittedQuery.toLowerCase() === q.toLowerCase());
    if (!isFreshAi || !aiResult) {
      return directMatches.map((entry) => ({
        doc: entry.doc,
        aiMatched: false,
      }));
    }

    const aiRank = new Map<string, number>();
    aiResult.matchedIds.forEach((id, idx) => aiRank.set(id, idx));

    const seen = new Set<string>();
    const combined: { doc: UnifiedSearchDocument; aiMatched: boolean; sortKey: number }[] = [];

    // Direct matches that AI also confirmed get highest priority
    for (let i = 0; i < directMatches.length; i++) {
      const { doc, score } = directMatches[i];
      seen.add(doc.id);
      const aiPos = aiRank.get(doc.id);
      const sortKey = (aiPos !== undefined ? 1000 - aiPos * 40 : 400) + Math.min(score, 200) - i * 5;
      combined.push({ doc, aiMatched: aiPos !== undefined, sortKey });
    }

    // Add AI-discovered semantic matches from site catalog that keyword scoring missed
    aiResult.matchedIds.forEach((id, idx) => {
      if (seen.has(id)) return;
      const doc = docById.get(id);
      if (!doc) return;
      seen.add(id);
      combined.push({ doc, aiMatched: true, sortKey: 850 - idx * 45 });
    });

    combined.sort((a, b) => b.sortKey - a.sortKey);
    return combined.slice(0, 8).map(({ doc, aiMatched }) => ({ doc, aiMatched }));
  }, [query, submittedQuery, aiResult, directMatches, docById]);

  const quickAnswer = useMemo<SiteAnswer | null>(() => {
    const q = query.trim();
    if (q.length < 4) return null;
    const matches = findSiteAnswers(q, 1);
    return matches.length > 0 && matches[0].score >= 8 ? matches[0] : null;
  }, [query]);

  const openDocument = (doc: UnifiedSearchDocument) => {
    setOpen(false);
    if (doc.target.kind === 'service') {
      onSelectService(doc.target.service);
    } else if (doc.target.kind === 'department') {
      onSelectDepartment(doc.target.departmentId);
    } else if (doc.target.kind === 'document') {
      onNavigate(`#search?type=document&q=${encodeURIComponent(doc.title)}`);
    } else {
      onNavigate(doc.target.hash);
    }
  };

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

  const executeAiSearch = async (rawQuery: string) => {
    const clean = rawQuery.trim();
    if (clean.length < 2) return;

    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    setOpen(true);
    setSubmittedQuery(clean);
    setAiLoading(true);
    setAiError(null);
    setAiResult(null);

    try {
      const result = await runAiSiteSearch({
        query: clean,
        index: searchIndex,
        ragChunks,
        signal: controller.signal,
      });
      if (!controller.signal.aborted) {
        setAiResult(result);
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
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = query.trim();
    if (!clean) return;

    // Only navigate immediately if the user explicitly arrow-selected an item
    if (activeIndex >= 0 && displayedMatches[activeIndex]) {
      openDocument(displayedMatches[activeIndex].doc);
      return;
    }

    // Otherwise stay on page, show direct site matches first, and run AI site search inline
    setActiveIndex(-1);
    void executeAiSearch(clean);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (!open && (e.key === 'ArrowDown' || e.key === 'ArrowUp')) {
      setOpen(true);
    }
    if (e.key === 'ArrowDown' && displayedMatches.length > 0) {
      e.preventDefault();
      setActiveIndex((prev) => (prev < displayedMatches.length - 1 ? prev + 1 : 0));
    } else if (e.key === 'ArrowUp' && displayedMatches.length > 0) {
      e.preventDefault();
      setActiveIndex((prev) => (prev > 0 ? prev - 1 : displayedMatches.length - 1));
    } else if (e.key === 'Escape') {
      setOpen(false);
      setActiveIndex(-1);
    }
  };

  const isCurrentAiMatch =
    Boolean(submittedQuery) && submittedQuery.toLowerCase() === query.trim().toLowerCase();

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
      onClick: () => onNavigate('#transit'),
    },
    {
      icon: BookOpen,
      title: t.ribbonLibrariesTitle,
      value: t.ribbonLibrariesValue,
      sub: t.ribbonLibrariesSub,
      onClick: () => onNavigate('#parks-rec'),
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

            {/* Accessible AI + Site-First Search Combobox */}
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
                      activeIndex >= 0 && displayedMatches[activeIndex]
                        ? `hero-res-${displayedMatches[activeIndex].doc.id}`
                        : undefined
                    }
                    value={query}
                    onChange={(e) => {
                      const val = e.target.value;
                      setQuery(val);
                      setOpen(val.trim().length > 0);
                      setActiveIndex(-1);
                      if (!val.trim()) {
                        abortRef.current?.abort();
                        setSubmittedQuery('');
                        setAiResult(null);
                        setAiError(null);
                        setAiLoading(false);
                      }
                    }}
                    onFocus={() => {
                      if (query.trim().length > 0) setOpen(true);
                    }}
                    onKeyDown={handleKeyDown}
                    placeholder={t.searchPlaceholder}
                    className="w-full min-h-[50px] pl-11 pr-10 py-3 rounded-lg surface-canvas border border-hairline text-primary-ink placeholder:text-muted-ink text-base"
                  />
                  {query && (
                    <button
                      type="button"
                      aria-label="Clear search"
                      onClick={() => {
                        abortRef.current?.abort();
                        setQuery('');
                        setSubmittedQuery('');
                        setAiResult(null);
                        setAiError(null);
                        setAiLoading(false);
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
                  className="btn-civic-primary min-h-[50px] px-6 py-3 rounded-lg text-sm font-semibold whitespace-nowrap shrink-0 cursor-pointer inline-flex items-center justify-center gap-2"
                >
                  {aiLoading ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                      <span>Searching…</span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-4 h-4" aria-hidden="true" />
                      <span>{t.searchButton}</span>
                    </>
                  )}
                </button>
              </div>

              {open && query.trim().length > 0 && (
                <div
                  id="county-search-results"
                  role="region"
                  aria-label="Search results from Montgomery County site"
                  aria-live="polite"
                  className="mt-2.5 surface-card border border-hairline rounded-xl shadow-lg overflow-hidden"
                >
                  {/* Panel Header */}
                  <div className="px-4 py-2.5 surface-subtle border-b border-hairline flex items-center justify-between gap-2">
                    <p className="text-xs font-medium text-secondary-ink">
                      {isCurrentAiMatch
                        ? `AI + site results for “${submittedQuery}”`
                        : 'Matching content on this site — press Enter for AI summary'}
                    </p>
                    <button
                      type="button"
                      onClick={() => setOpen(false)}
                      aria-label="Close search results"
                      className="min-w-[32px] min-h-[32px] -mr-1.5 rounded-md flex items-center justify-center text-muted-ink hover:text-primary-ink cursor-pointer"
                    >
                      <X className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </div>

                  {/* AI Search Loading State */}
                  {isCurrentAiMatch && aiLoading && (
                    <div className="p-4 border-b border-hairline surface-subtle flex items-center gap-2.5 text-sm text-secondary-ink">
                      <Loader2
                        className="w-4 h-4 animate-spin accent-text shrink-0"
                        aria-hidden="true"
                      />
                      <span>
                        Reviewing matching Montgomery County pages and summarizing an answer…
                      </span>
                    </div>
                  )}

                  {/* Grounded AI Answer Block */}
                  {isCurrentAiMatch && aiResult && !aiLoading && (
                    <div className="p-4 sm:p-5 border-b border-hairline surface-subtle space-y-3">
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-xs font-semibold accent-text inline-flex items-center gap-1.5">
                          <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>AI Answer from Montgomery County Site</span>
                        </p>
                        {aiResult.confidence === 'low' && (
                          <span className="text-[11px] text-muted-ink">
                            Verify details with MC311
                          </span>
                        )}
                      </div>

                      {aiResult.isEmergency && (
                        <div
                          role="alert"
                          className="rounded-lg border border-hairline px-3 py-2 text-xs font-semibold text-primary-ink flex items-start gap-2"
                          style={{ backgroundColor: 'var(--accent-gold-bg)' }}
                        >
                          <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                          <span>
                            For immediate danger call <strong>911</strong>. Mental health crisis
                            support: <strong>240-777-4000</strong> or <strong>988</strong>.
                          </span>
                        </div>
                      )}

                      <p className="text-sm text-primary-ink leading-relaxed whitespace-pre-line">
                        {aiResult.answer}
                      </p>

                      {aiResult.suggestedMc311.shouldOffer && (
                        <div className="pt-1">
                          <button
                            type="button"
                            onClick={() => {
                              setOpen(false);
                              onPrefillMC311({
                                topic: aiResult.suggestedMc311.topic,
                                description: aiResult.suggestedMc311.description,
                              });
                            }}
                            className="btn-civic-secondary min-h-[38px] px-3.5 py-1.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                          >
                            <span>Start pre-filled MC311 request</span>
                            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                          </button>
                        </div>
                      )}

                      {aiResult.followUpSuggestions.length > 0 && (
                        <div className="pt-1 flex flex-wrap items-center gap-1.5">
                          <span className="text-[11px] font-medium text-muted-ink mr-1">
                            Related:
                          </span>
                          {aiResult.followUpSuggestions.map((suggestion) => (
                            <button
                              key={suggestion}
                              type="button"
                              onClick={() => {
                                setQuery(suggestion);
                                setActiveIndex(-1);
                                void executeAiSearch(suggestion);
                              }}
                              className="surface-card hover:border-[var(--border-strong)] border border-hairline rounded-md px-2.5 py-1 text-xs text-primary-ink cursor-pointer"
                            >
                              {suggestion}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  )}

                  {/* AI Error Notice (direct matches remain visible below) */}
                  {isCurrentAiMatch && aiError && !aiLoading && (
                    <div
                      role="alert"
                      className="px-4 py-3 border-b border-hairline surface-subtle text-xs text-secondary-ink"
                    >
                      {aiError}
                    </div>
                  )}

                  {/* Instant Site Fact Card (while typing before AI runs, or if AI errored) */}
                  {(!isCurrentAiMatch || (!aiResult && !aiLoading)) && quickAnswer && (
                    <div className="p-4 surface-subtle border-b border-hairline space-y-1.5">
                      <p className="text-xs font-medium text-muted-ink">
                        Quick site match · {quickAnswer.sourceLabel}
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

                  {/* Direct Matching Site Content List */}
                  <div className="max-h-[46vh] overflow-y-auto">
                    {displayedMatches.length === 0 ? (
                      <div className="p-4 text-sm text-secondary-ink space-y-2">
                        <p>
                          {isCurrentAiMatch && aiLoading
                            ? 'Checking all Montgomery County hubs, services, and documents…'
                            : t.noResults}
                        </p>
                        {!isCurrentAiMatch && (
                          <button
                            type="button"
                            onClick={() => void executeAiSearch(query)}
                            className="inline-flex items-center gap-1.5 text-sm font-semibold accent-text underline underline-offset-4 cursor-pointer"
                          >
                            <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>Ask AI to search the whole site for “{query.trim()}”</span>
                          </button>
                        )}
                      </div>
                    ) : (
                      <>
                        <div className="px-4 pt-3 pb-1.5 flex items-center justify-between gap-2">
                          <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-ink">
                            Matching content on this site ({displayedMatches.length})
                          </p>
                          {!isCurrentAiMatch && (
                            <button
                              type="button"
                              onClick={() => void executeAiSearch(query)}
                              className="text-xs font-semibold accent-text hover:underline inline-flex items-center gap-1 cursor-pointer"
                            >
                              <Sparkles className="w-3 h-3" aria-hidden="true" />
                              <span>Summarize with AI</span>
                            </button>
                          )}
                        </div>
                        <ul role="listbox" aria-label="Matching site pages">
                          {displayedMatches.map(({ doc, aiMatched }, idx) => (
                            <li
                              key={doc.id}
                              id={`hero-res-${doc.id}`}
                              role="option"
                              aria-selected={idx === activeIndex}
                            >
                              <button
                                type="button"
                                onClick={() => openDocument(doc)}
                                className={`w-full text-left px-4 py-3 flex items-center justify-between gap-3 border-b last:border-b-0 border-hairline transition-colors cursor-pointer ${
                                  idx === activeIndex ? 'accent-soft-bg' : 'hover:bg-black/5'
                                }`}
                              >
                                <div className="min-w-0">
                                  <p className="text-[11px] font-medium text-muted-ink truncate">
                                    <span className="font-semibold text-primary-ink">
                                      {doc.typeLabel}
                                    </span>
                                    <span aria-hidden="true"> · </span>
                                    <span>{doc.departmentName}</span>
                                    {aiMatched && (
                                      <>
                                        <span aria-hidden="true"> · </span>
                                        <span className="accent-text font-semibold">
                                          Best match
                                        </span>
                                      </>
                                    )}
                                  </p>
                                  <p className="text-sm font-semibold text-primary-ink truncate mt-0.5">
                                    {doc.title}
                                  </p>
                                  <p className="text-xs text-secondary-ink mt-0.5 line-clamp-1">
                                    {doc.summary}
                                  </p>
                                </div>
                                <ArrowRight
                                  className="w-4 h-4 text-muted-ink shrink-0"
                                  aria-hidden="true"
                                />
                              </button>
                            </li>
                          ))}
                        </ul>
                      </>
                    )}
                  </div>

                  {/* Footer Actions */}
                  <div className="px-4 py-2.5 surface-subtle border-t border-hairline flex flex-wrap items-center justify-between gap-2 text-xs">
                    <button
                      type="button"
                      onClick={() => {
                        setOpen(false);
                        onOpenMC311(query.trim());
                      }}
                      className="text-secondary-ink hover:text-primary-ink underline underline-offset-4 cursor-pointer"
                    >
                      Need help? Submit via MC311
                    </button>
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

            {/* Visible AI Search Prompts */}
            <div className="mt-3.5 flex flex-wrap items-center gap-x-2 gap-y-1.5 text-xs sm:text-sm">
              <span className="text-muted-ink font-medium">Try asking:</span>
              {[
                'Is my rent increase allowed?',
                'Free youth Ride On bus pass',
                '20910 recycling day',
                'Medicaid work rules',
                'ASL interpreter',
              ].map((sample) => (
                <button
                  key={sample}
                  type="button"
                  onClick={() => {
                    setQuery(sample);
                    setActiveIndex(-1);
                    void executeAiSearch(sample);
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

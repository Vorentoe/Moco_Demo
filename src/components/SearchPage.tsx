import { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  ExternalLink,
  FileText,
  Search,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import type { CMSDocument } from '../types/cms';
import type {
  CountyAlert,
  CountyDepartment,
  CountyEvent,
  CountyService,
  NewsItem,
} from '../types/county';
import { findSiteAnswers } from '../utils/answerFinder';
import {
  buildUnifiedSearchIndex,
  scoreSearchDocument,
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

  useEffect(() => {
    setQuery(initialQuery);
    setTypeFilter(initialType);
    setVisibleLimit(PAGE_SIZE);
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [initialQuery, initialType]);

  const index = useMemo(
    () =>
      buildUnifiedSearchIndex({
        services,
        departments,
        news,
        events,
        alerts,
        documents,
      }),
    [services, departments, news, events, alerts, documents],
  );

  const quickAnswer = useMemo(
    () => (query.trim().length >= 2 ? findSiteAnswers(query, 1)[0] || null : null),
    [query],
  );

  const scoredPool = useMemo(() => {
    const q = query.trim();
    const out: { doc: UnifiedSearchDocument; score: number }[] = [];
    for (const doc of index) {
      const score = scoreSearchDocument(doc, q);
      if (q && score <= 0) continue;
      out.push({ doc, score });
    }
    return out;
  }, [index, query]);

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
    } else {
      onNavigate(doc.target.hash);
    }
  };

  const resetFilters = () => {
    setQuery('');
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
              Filter services, departments, hubs, news, events, and public notices in one place—designed to keep large county catalogs fast and easy to scan.
            </p>
          </div>

          <form
            role="search"
            onSubmit={(e) => {
              e.preventDefault();
              setVisibleLimit(PAGE_SIZE);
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
                  setQuery(e.target.value);
                  setVisibleLimit(PAGE_SIZE);
                }}
                placeholder="Search permits, trash schedule, SNAP, libraries, tax credits..."
                className="w-full min-h-[48px] pl-11 pr-10 py-2.5 rounded-lg surface-canvas border border-hairline text-base text-primary-ink placeholder:text-muted-ink"
              />
              {query && (
                <button
                  type="button"
                  aria-label="Clear search query"
                  onClick={() => {
                    setQuery('');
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
              className="btn-civic-primary min-h-[48px] px-6 py-2.5 rounded-lg text-sm font-semibold whitespace-nowrap shrink-0 cursor-pointer"
            >
              Search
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
            className="lg:col-span-3 surface-card border border-hairline rounded-xl p-5 space-y-5"
          >
            <div className="flex items-center justify-between gap-2 pb-3 border-b border-hairline">
              <div className="flex items-center gap-2 text-sm font-semibold text-primary-ink">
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
                Indexing <strong className="text-primary-ink tabular-nums">{index.length}</strong>{' '}
                active portal entries in real time.
              </p>
              <button
                type="button"
                onClick={() => onOpenMC311(query.trim() || undefined)}
                className="text-xs font-semibold accent-text hover:underline cursor-pointer text-left"
              >
                Can&apos;t find a page? Request help via MC311
              </button>
            </div>
          </aside>

          {/* Results Column */}
          <div className="lg:col-span-9 space-y-4">
            {/* Instant Answer Card */}
            {quickAnswer && (
              <div className="surface-subtle border border-hairline rounded-xl p-5 space-y-2">
                <p className="text-xs font-medium text-muted-ink">
                  Instant answer · {quickAnswer.sourceLabel}
                </p>
                <h2 className="text-base sm:text-lg font-semibold text-primary-ink">
                  {quickAnswer.question}
                </h2>
                <p className="text-sm text-secondary-ink leading-relaxed">{quickAnswer.answer}</p>
                <div className="pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      if (quickAnswer.target.kind === 'service') {
                        onSelectService(quickAnswer.target.service);
                      } else if (quickAnswer.target.kind === 'department') {
                        onOpenDepartment(quickAnswer.target.id);
                      } else {
                        onNavigate(quickAnswer.target.hash);
                      }
                    }}
                    className="inline-flex items-center gap-1.5 text-sm font-semibold accent-text hover:underline underline-offset-4 cursor-pointer"
                  >
                    <span>{quickAnswer.actionLabel}</span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-2">
              <p aria-live="polite" className="text-sm text-secondary-ink tabular-nums">
                Showing{' '}
                <strong className="text-primary-ink">
                  {Math.min(visibleResults.length, filteredResults.length)}
                </strong>{' '}
                of <strong className="text-primary-ink">{filteredResults.length}</strong> result
                {filteredResults.length === 1 ? '' : 's'}
                {query.trim() ? ` for “${query.trim()}”` : ''}
              </p>
            </div>

            {filteredResults.length === 0 ? (
              <div className="surface-card border border-hairline rounded-xl p-10 text-center space-y-3">
                <h2 className="text-lg font-semibold text-primary-ink">No matching county pages</h2>
                <p className="text-sm text-secondary-ink max-w-md mx-auto">
                  Try clearing one of your filters, searching by a shorter keyword, or contacting MC311 for help locating a legacy county form or document.
                </p>
                <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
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
                    className="btn-civic-primary min-h-[42px] px-4 py-2 rounded-lg text-sm font-semibold cursor-pointer"
                  >
                    Ask MC311 to locate this
                  </button>
                </div>
              </div>
            ) : (
              <>
                <div className="divide-y divide-[var(--border-hairline)] surface-card border border-hairline rounded-xl overflow-hidden">
                  {visibleResults.map(({ doc }) => {
                    const isSaved =
                      doc.target.kind === 'service' && savedServiceIds.includes(doc.target.service.id);
                    return (
                      <div
                        key={doc.id}
                        className="px-5 py-4 flex items-center justify-between gap-3 hover:bg-[var(--surface-subtle)] transition-colors"
                      >
                        <button
                          type="button"
                          onClick={() => handleOpenDoc(doc)}
                          className="flex-1 min-w-0 text-left flex items-center justify-between gap-4 cursor-pointer group"
                        >
                          <div className="min-w-0 space-y-1">
                            <p className="text-xs font-medium text-muted-ink truncate">
                              <span className="font-semibold text-primary-ink">{doc.typeLabel}</span>
                              <span aria-hidden="true"> · </span>
                              <span>{doc.departmentName}</span>
                              <span aria-hidden="true"> · </span>
                              <span>{doc.metaLine}</span>
                            </p>
                            <h3 className="text-base font-semibold text-primary-ink leading-snug group-hover:underline underline-offset-4">
                              {doc.title}
                            </h3>
                            <p className="text-sm text-secondary-ink line-clamp-2 leading-relaxed">
                              {doc.summary}
                            </p>
                          </div>
                          <ArrowRight
                            className="w-4 h-4 accent-text shrink-0 transition-transform group-hover:translate-x-0.5"
                            aria-hidden="true"
                          />
                        </button>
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

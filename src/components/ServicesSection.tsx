import { useMemo, useState } from 'react';
import { ArrowRight, Bookmark, Search, type LucideIcon } from 'lucide-react';
import type { CountyService, ServiceCategory } from '../types/county';
import type { TranslationPack } from '../data/translations';

interface ServicesSectionProps {
  t: TranslationPack;
  /** Topic pages, shown above the single services. */
  topics: { icon: LucideIcon; label: string; meta: string; onClick: () => void }[];
  services: CountyService[];
  savedIds: string[];
  showSavedOnly: boolean;
  onToggleShowSavedOnly: (val: boolean) => void;
  onToggleSave: (id: string) => void;
  onSelectService: (service: CountyService) => void;
}

const FEATURED_SERVICE_IDS = [
  'property-tax',
  'trash-recycling',
  'pothole-road',
  'ride-on-transit',
  'health-assistance',
  'housing-tenant',
];
const DEFAULT_VISIBLE_COUNT = 6;

export function ServicesSection({
  t,
  topics,
  services,
  savedIds,
  showSavedOnly,
  onToggleShowSavedOnly,
  onToggleSave,
  onSelectService,
}: ServicesSectionProps) {
  const [category, setCategory] = useState<ServiceCategory>('all');
  const [filterText, setFilterText] = useState('');
  const [showAll, setShowAll] = useState(false);

  const tabs: { id: ServiceCategory; label: string }[] = [
    { id: 'all', label: t.filterAll },
    { id: 'payments', label: t.filterPayments },
    { id: 'property', label: t.filterProperty },
    { id: 'transit', label: t.filterTransit },
    { id: 'health', label: t.filterHealth },
    { id: 'parks', label: t.filterParks },
    { id: 'business', label: t.filterBusiness },
    { id: 'jobs', label: t.filterJobs },
  ];

  const isFiltering = filterText.trim().length > 0 || category !== 'all' || showSavedOnly;

  const filtered = useMemo(() => {
    const q = filterText.trim().toLowerCase();
    return services.filter((s) => {
      if (showSavedOnly && !savedIds.includes(s.id)) return false;
      if (category !== 'all' && s.category !== category) return false;
      if (!q) return true;
      return (
        s.title.toLowerCase().includes(q) ||
        s.shortDesc.toLowerCase().includes(q) ||
        s.categoryLabel.toLowerCase().includes(q) ||
        s.departmentName.toLowerCase().includes(q)
      );
    });
  }, [services, category, showSavedOnly, savedIds, filterText]);

  const orderedForDefault = useMemo(() => {
    const featured: CountyService[] = [];
    const rest: CountyService[] = [];
    for (const id of FEATURED_SERVICE_IDS) {
      const match = services.find((s) => s.id === id);
      if (match) featured.push(match);
    }
    const featuredSet = new Set(featured.map((s) => s.id));
    for (const s of services) {
      if (!featuredSet.has(s.id)) rest.push(s);
    }
    return [...featured, ...rest];
  }, [services]);

  const visibleServices = useMemo(() => {
    if (isFiltering || showAll) return filtered;
    return orderedForDefault.slice(0, DEFAULT_VISIBLE_COUNT);
  }, [isFiltering, showAll, filtered, orderedForDefault]);

  // Search and filters only help once there is a full list to narrow down.
  const showFilters = isFiltering || showAll;
  const hasMoreToShow = !isFiltering && !showAll && services.length > DEFAULT_VISIBLE_COUNT;

  return (
    <section id="services" className="py-12 lg:py-16 surface-canvas border-b border-hairline scroll-mt-20">
      <div className="page-shell">
        <div className="max-w-2xl">
          <h2 className="font-display text-2xl sm:text-3xl font-semibold text-primary-ink tracking-tight">
            {t.servicesHeading}
          </h2>
          <p className="mt-2 text-base text-secondary-ink leading-relaxed">{t.servicesSubheading}</p>
        </div>

        <h3 className="mt-6 text-lg font-semibold text-primary-ink">{t.hubsHeading}</h3>
        <ul className="mt-3 grid grid-cols-2 lg:grid-cols-4 gap-4">
          {topics.map((topic) => (
            <li key={topic.label}>
              <button
                type="button"
                onClick={topic.onClick}
                className="w-full h-full text-left surface-card border border-hairline rounded-xl p-4 sm:p-5 flex flex-col sm:flex-row items-start gap-3 sm:gap-4 cursor-pointer"
              >
                <span className="w-10 h-10 rounded-lg accent-soft-bg inline-flex items-center justify-center shrink-0">
                  <topic.icon className="w-5 h-5" aria-hidden="true" />
                </span>
                <span className="min-w-0">
                  <span className="block text-base font-semibold text-primary-ink">{topic.label}</span>
                  <span className="hidden sm:block text-sm text-secondary-ink mt-0.5">{topic.meta}</span>
                </span>
              </button>
            </li>
          ))}
        </ul>

        <div className="mt-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <h3 className="text-lg font-semibold text-primary-ink">{t.popularTasks}</h3>
          <div className="flex flex-col sm:flex-row sm:items-center gap-2.5 w-full md:w-auto">
            {showFilters && (
            <div className="relative w-full sm:w-64">
              <label htmlFor="service-filter" className="sr-only">
                Search resident services
              </label>
              <Search
                className="w-4 h-4 text-muted-ink absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                id="service-filter"
                type="search"
                value={filterText}
                onChange={(e) => setFilterText(e.target.value)}
                placeholder="Search services..."
                className="w-full min-h-[42px] pl-10 pr-4 py-2 rounded-lg surface-card border border-hairline text-sm text-primary-ink"
              />
            </div>
            )}
            {savedIds.length > 0 && (
              <button
                type="button"
                aria-pressed={showSavedOnly}
                onClick={() => onToggleShowSavedOnly(!showSavedOnly)}
                className={`inline-flex items-center justify-center gap-2 min-h-[42px] px-4 py-2 rounded-lg text-sm font-medium border transition-colors cursor-pointer whitespace-nowrap shrink-0 tabular-nums ${
                  showSavedOnly
                    ? 'btn-civic-primary border-transparent'
                    : 'surface-card border-hairline text-primary-ink hover:opacity-85'
                }`}
              >
                <Bookmark className="w-4 h-4" aria-hidden="true" />
                <span>
                  {showSavedOnly ? 'Showing saved' : t.savedServices} ({savedIds.length})
                </span>
              </button>
            )}
          </div>
        </div>

        {/* Category Filter Bar */}
        {showFilters && (
        <div
          role="tablist"
          aria-label="Filter resident services by category"
          className="mt-5 flex gap-2 overflow-x-auto pb-1 -mx-4 px-4 sm:mx-0 sm:px-0 sm:flex-wrap"
        >
          {tabs.map((tab) => {
            const active = category === tab.id && !showSavedOnly;
            return (
              <button
                key={tab.id}
                role="tab"
                type="button"
                aria-selected={active}
                onClick={() => {
                  setCategory(tab.id);
                  if (showSavedOnly) onToggleShowSavedOnly(false);
                }}
                className={`min-h-[38px] px-3.5 py-1.5 rounded-lg text-sm font-medium border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'btn-civic-primary border-transparent'
                    : 'surface-card border-hairline text-secondary-ink hover:text-primary-ink'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
        )}

        <p className="mt-3.5 text-sm text-muted-ink tabular-nums">
          {showSavedOnly
            ? `Showing ${visibleServices.length} saved service${visibleServices.length === 1 ? '' : 's'}`
            : isFiltering
              ? `Showing ${visibleServices.length} matching of ${services.length} services`
              : showAll
                ? `Showing all ${services.length} resident services`
                : `Showing ${visibleServices.length} featured of ${services.length} resident services`}
        </p>

        {/* Compact Services Grid */}
        {visibleServices.length === 0 ? (
          <div className="mt-3.5 surface-card border border-hairline rounded-xl p-8 text-center">
            <p className="text-sm text-secondary-ink">
              {showSavedOnly
                ? 'You have not saved any services yet. Bookmark frequently used services for quick access.'
                : filterText.trim()
                  ? `No services matched “${filterText}”.`
                  : 'No services match this category.'}
            </p>
            <button
              type="button"
              onClick={() => {
                setCategory('all');
                setFilterText('');
                onToggleShowSavedOnly(false);
              }}
              className="mt-4 btn-civic-secondary min-h-[42px] px-4 py-2 rounded-lg text-sm font-semibold cursor-pointer"
            >
              Show all services
            </button>
          </div>
        ) : (
          <>
            <div className="mt-3.5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {visibleServices.map((service) => {
                const saved = savedIds.includes(service.id);
                return (
                  <div
                    key={service.id}
                    className="group surface-card border border-hairline rounded-xl p-5 flex items-center justify-between gap-2"
                  >
                    <button
                      type="button"
                      onClick={() => onSelectService(service)}
                      className="flex-1 min-w-0 text-left flex items-center justify-between gap-2.5 cursor-pointer"
                    >
                      <div className="min-w-0">
                        <p className="text-sm text-muted-ink">
                          {service.categoryLabel}
                          <span aria-hidden="true"> · </span>
                          <span>{service.estimatedTime}</span>
                        </p>
                        <h3 className="mt-1 text-base font-semibold text-primary-ink leading-snug group-hover:underline underline-offset-4">
                          {service.title}
                        </h3>
                        <p className="mt-1 text-sm text-secondary-ink leading-snug">
                          {service.shortDesc}
                        </p>
                      </div>
                      <ArrowRight
                        className="w-4 h-4 accent-text shrink-0 transition-transform group-hover:translate-x-0.5"
                        aria-hidden="true"
                      />
                    </button>
                    <button
                      type="button"
                      aria-label={saved ? `Remove ${service.title} from saved` : `Save ${service.title}`}
                      aria-pressed={saved}
                      onClick={() => onToggleSave(service.id)}
                      className={`min-w-[36px] min-h-[36px] shrink-0 rounded-md flex items-center justify-center transition-colors cursor-pointer ${
                        saved ? 'accent-text' : 'text-muted-ink hover:text-primary-ink'
                      }`}
                    >
                      <Bookmark
                        className="w-4 h-4"
                        fill={saved ? 'currentColor' : 'none'}
                        aria-hidden="true"
                      />
                    </button>
                  </div>
                );
              })}
            </div>

            {!isFiltering && services.length > DEFAULT_VISIBLE_COUNT && (
              <div className="mt-5 flex items-center justify-center sm:justify-start">
                <button
                  type="button"
                  aria-expanded={showAll}
                  onClick={() => setShowAll((prev) => !prev)}
                  className="btn-civic-secondary min-h-[42px] px-5 py-2 rounded-lg text-sm font-semibold inline-flex items-center gap-2 cursor-pointer"
                >
                  <span>
                    {hasMoreToShow
                      ? `Browse all ${services.length} services`
                      : 'Show fewer services'}
                  </span>
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </section>
  );
}

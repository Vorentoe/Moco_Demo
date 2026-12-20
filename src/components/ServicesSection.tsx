import { useMemo, useState } from 'react';
import { ArrowRight, Bookmark } from 'lucide-react';
import type { CountyService, ServiceCategory } from '../types/county';
import type { TranslationPack } from '../data/translations';

interface ServicesSectionProps {
  t: TranslationPack;
  services: CountyService[];
  savedIds: string[];
  showSavedOnly: boolean;
  onToggleShowSavedOnly: (val: boolean) => void;
  onToggleSave: (id: string) => void;
  onSelectService: (service: CountyService) => void;
}

export function ServicesSection({
  t,
  services,
  savedIds,
  showSavedOnly,
  onToggleShowSavedOnly,
  onToggleSave,
  onSelectService,
}: ServicesSectionProps) {
  const [category, setCategory] = useState<ServiceCategory>('all');

  const tabs: { id: ServiceCategory; label: string }[] = [
    { id: 'all', label: t.filterAll },
    { id: 'payments', label: t.filterPayments },
    { id: 'property', label: t.filterProperty },
    { id: 'transit', label: t.filterTransit },
    { id: 'health', label: t.filterHealth },
    { id: 'parks', label: t.filterParks },
    { id: 'business', label: t.filterBusiness },
  ];

  const filtered = useMemo(() => {
    return services.filter((s) => {
      if (showSavedOnly && !savedIds.includes(s.id)) return false;
      if (category !== 'all' && s.category !== category) return false;
      return true;
    });
  }, [services, category, showSavedOnly, savedIds]);

  return (
    <section id="services" className="py-14 lg:py-20 surface-canvas border-b border-hairline scroll-mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="max-w-2xl">
            <h2 className="font-display text-2xl sm:text-3xl font-semibold text-primary-ink tracking-tight">
              {t.servicesHeading}
            </h2>
            <p className="mt-2.5 text-base text-secondary-ink leading-relaxed">
              {t.servicesSubheading}
            </p>
          </div>
          {savedIds.length > 0 && (
            <button
              type="button"
              aria-pressed={showSavedOnly}
              onClick={() => onToggleShowSavedOnly(!showSavedOnly)}
              className={`self-start md:self-auto inline-flex items-center gap-2 min-h-[42px] px-4 py-2 rounded-lg text-sm font-medium border transition-colors cursor-pointer whitespace-nowrap shrink-0 tabular-nums ${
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

        {/* Category Filter Bar */}
        <div
          role="tablist"
          aria-label="Filter resident services by category"
          className="mt-7 flex gap-2 overflow-x-auto pb-2 -mx-4 px-4 sm:mx-0 sm:px-0 sm:flex-wrap"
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
                className={`min-h-[42px] px-4 py-2 rounded-lg text-sm font-medium border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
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

        {/* Services Grid */}
        {filtered.length === 0 ? (
          <div className="mt-8 surface-card border border-hairline rounded-xl p-8 text-center">
            <p className="text-base text-secondary-ink">
              {showSavedOnly
                ? 'You have not saved any services yet. Bookmark frequently used services for quick access.'
                : 'No services match this category.'}
            </p>
            <button
              type="button"
              onClick={() => {
                setCategory('all');
                onToggleShowSavedOnly(false);
              }}
              className="mt-4 btn-civic-secondary min-h-[44px] px-5 py-2.5 rounded-lg text-sm font-semibold cursor-pointer"
            >
              Show all services
            </button>
          </div>
        ) : (
          <div className="mt-7 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filtered.map((service) => {
              const saved = savedIds.includes(service.id);
              return (
                <article
                  key={service.id}
                  className="surface-card border border-hairline rounded-xl p-6 flex flex-col justify-between transition-colors hover:border-[var(--border-strong)]"
                >
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <p className="text-xs font-medium text-muted-ink">
                        {service.categoryLabel}
                        <span aria-hidden="true"> · </span>
                        <span>{service.estimatedTime}</span>
                      </p>
                      <button
                        type="button"
                        aria-label={saved ? `Remove ${service.title} from saved` : `Save ${service.title}`}
                        aria-pressed={saved}
                        onClick={() => onToggleSave(service.id)}
                        className={`min-w-[36px] min-h-[36px] -mr-2 -mt-1.5 rounded-md flex items-center justify-center transition-colors cursor-pointer ${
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

                    <h3 className="mt-2 text-lg font-semibold text-primary-ink leading-snug">
                      <button
                        type="button"
                        onClick={() => onSelectService(service)}
                        className="text-left hover:underline underline-offset-4 cursor-pointer"
                      >
                        {service.title}
                      </button>
                    </h3>
                    <p className="mt-2 text-sm text-secondary-ink leading-relaxed">
                      {service.shortDesc}
                    </p>
                  </div>

                  <div className="mt-5 pt-4 border-t border-hairline flex items-center justify-between gap-3">
                    <span className="text-xs text-muted-ink truncate">{service.departmentName}</span>
                    <button
                      type="button"
                      onClick={() => onSelectService(service)}
                      className="inline-flex items-center gap-1.5 text-sm font-semibold accent-text hover:underline underline-offset-4 whitespace-nowrap shrink-0 min-h-[36px] cursor-pointer"
                    >
                      <span>View steps</span>
                      <ArrowRight className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}

import { useMemo, useState } from 'react';
import { ArrowRight, Search } from 'lucide-react';
import { DEPARTMENT_CATEGORIES } from '../data/departmentDetails';
import type { CountyDepartment } from '../types/county';
import type { TranslationPack } from '../data/translations';

interface DepartmentsSectionProps {
  t: TranslationPack;
  departments: CountyDepartment[];
  onSelectDepartment: (id: string) => void;
}

const FEATURED_DEPT_IDS = ['dhhs', 'dhca', 'dot', 'mcpl', 'rec', 'dps'];
const DEFAULT_VISIBLE_COUNT = 6;

export function DepartmentsSection({
  t,
  departments,
  onSelectDepartment,
}: DepartmentsSectionProps) {
  const [filterText, setFilterText] = useState('');
  const [category, setCategory] = useState<string>('All');
  const [showAll, setShowAll] = useState(false);

  const isFiltering = filterText.trim().length > 0 || category !== 'All';

  const filtered = useMemo(() => {
    const q = filterText.trim().toLowerCase();
    return departments.filter((d) => {
      if (category !== 'All' && d.category !== category) return false;
      if (!q) return true;
      return (
        d.name.toLowerCase().includes(q) ||
        d.abbreviation.toLowerCase().includes(q) ||
        d.mission.toLowerCase().includes(q) ||
        d.category.toLowerCase().includes(q) ||
        (d.divisions || []).some((div) => div.name.toLowerCase().includes(q))
      );
    });
  }, [departments, filterText, category]);

  const orderedForDefault = useMemo(() => {
    const featured: CountyDepartment[] = [];
    const rest: CountyDepartment[] = [];
    for (const id of FEATURED_DEPT_IDS) {
      const match = departments.find((d) => d.id === id);
      if (match) featured.push(match);
    }
    const featuredSet = new Set(featured.map((d) => d.id));
    for (const d of departments) {
      if (!featuredSet.has(d.id)) rest.push(d);
    }
    return [...featured, ...rest];
  }, [departments]);

  const visibleDepartments = useMemo(() => {
    if (isFiltering || showAll) return filtered;
    return orderedForDefault.slice(0, DEFAULT_VISIBLE_COUNT);
  }, [isFiltering, showAll, filtered, orderedForDefault]);

  const hasMoreToShow = !isFiltering && !showAll && departments.length > DEFAULT_VISIBLE_COUNT;

  return (
    <section
      id="departments"
      className="py-12 lg:py-16 surface-canvas border-b border-hairline scroll-mt-20"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="max-w-2xl">
            <h2 className="font-display text-2xl sm:text-3xl font-semibold text-primary-ink tracking-tight">
              {t.departmentsHeading}
            </h2>
            <p className="mt-2 text-sm sm:text-base text-secondary-ink leading-relaxed">
              {t.departmentsSubheading} Select any office for divisions, locations, and FAQs.
            </p>
          </div>
          <div className="relative w-full md:w-80">
            <label htmlFor="dept-filter" className="sr-only">
              {t.departmentsSearchPlaceholder}
            </label>
            <Search
              className="w-4 h-4 text-muted-ink absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              id="dept-filter"
              type="search"
              value={filterText}
              onChange={(e) => setFilterText(e.target.value)}
              placeholder={t.departmentsSearchPlaceholder}
              className="w-full min-h-[42px] pl-10 pr-4 py-2 rounded-lg surface-card border border-hairline text-sm text-primary-ink"
            />
          </div>
        </div>

        {/* Category Filter Tabs */}
        <div
          role="tablist"
          aria-label="Filter departments by area"
          className="mt-5 flex gap-2 overflow-x-auto pb-1 -mx-4 px-4 sm:mx-0 sm:px-0 sm:flex-wrap"
        >
          {DEPARTMENT_CATEGORIES.map((cat) => {
            const active = category === cat;
            return (
              <button
                key={cat}
                role="tab"
                type="button"
                aria-selected={active}
                onClick={() => setCategory(cat)}
                className={`min-h-[38px] px-3.5 py-1.5 rounded-lg text-sm font-medium border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'btn-civic-primary border-transparent'
                    : 'surface-card border-hairline text-secondary-ink hover:text-primary-ink'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>

        <p className="mt-3.5 text-xs text-muted-ink tabular-nums">
          {isFiltering
            ? `Showing ${visibleDepartments.length} matching of ${departments.length} departments & offices`
            : showAll
              ? `Showing all ${departments.length} county departments & offices`
              : `Showing ${visibleDepartments.length} featured of ${departments.length} departments & offices`}
        </p>

        {visibleDepartments.length === 0 ? (
          <div className="mt-3.5 surface-card border border-hairline rounded-xl p-8 text-center">
            <p className="text-sm text-secondary-ink">
              No departments matched &ldquo;{filterText}&rdquo; in {category}.
            </p>
            <button
              type="button"
              onClick={() => {
                setFilterText('');
                setCategory('All');
              }}
              className="mt-4 btn-civic-secondary min-h-[42px] px-4 py-2 rounded-lg text-sm font-semibold cursor-pointer"
            >
              Show all departments
            </button>
          </div>
        ) : (
          <>
            <div className="mt-3.5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {visibleDepartments.map((dept) => (
                <button
                  key={dept.id}
                  type="button"
                  onClick={() => onSelectDepartment(dept.id)}
                  className="group text-left surface-card border border-hairline rounded-xl px-4 py-3.5 flex items-center justify-between gap-3 transition-colors hover:border-[var(--border-strong)] cursor-pointer min-h-[82px]"
                >
                  <div className="min-w-0">
                    <p className="text-xs font-medium text-muted-ink truncate">
                      {dept.category}
                      <span aria-hidden="true"> · </span>
                      <span className="font-mono-tabular">{dept.abbreviation}</span>
                      <span aria-hidden="true"> · </span>
                      <span className="font-mono-tabular">{dept.phone}</span>
                    </p>
                    <h3 className="mt-1 text-sm sm:text-base font-semibold text-primary-ink leading-snug group-hover:underline underline-offset-4 truncate">
                      {dept.name}
                    </h3>
                    <p className="mt-0.5 text-xs text-secondary-ink truncate">{dept.mission}</p>
                  </div>
                  <ArrowRight
                    className="w-4 h-4 accent-text shrink-0 transition-transform group-hover:translate-x-0.5"
                    aria-hidden="true"
                  />
                </button>
              ))}
            </div>

            {!isFiltering && departments.length > DEFAULT_VISIBLE_COUNT && (
              <div className="mt-5 flex items-center justify-center sm:justify-start">
                <button
                  type="button"
                  aria-expanded={showAll}
                  onClick={() => setShowAll((prev) => !prev)}
                  className="btn-civic-secondary min-h-[42px] px-5 py-2 rounded-lg text-sm font-semibold inline-flex items-center gap-2 cursor-pointer"
                >
                  <span>
                    {hasMoreToShow
                      ? `Browse all ${departments.length} departments & offices`
                      : 'Show fewer departments'}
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

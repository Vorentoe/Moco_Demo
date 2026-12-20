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

export function DepartmentsSection({
  t,
  departments,
  onSelectDepartment,
}: DepartmentsSectionProps) {
  const [filterText, setFilterText] = useState('');
  const [category, setCategory] = useState<string>('All');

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

  return (
    <section
      id="departments"
      className="py-14 lg:py-20 surface-canvas border-b border-hairline scroll-mt-20"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-5">
          <div className="max-w-2xl">
            <h2 className="font-display text-2xl sm:text-3xl font-semibold text-primary-ink tracking-tight">
              {t.departmentsHeading}
            </h2>
            <p className="mt-2.5 text-base text-secondary-ink leading-relaxed">
              {t.departmentsSubheading} Select any department to open its full page with divisions,
              programs, locations, and FAQs.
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
              className="w-full min-h-[44px] pl-10 pr-4 py-2 rounded-lg surface-card border border-hairline text-sm text-primary-ink"
            />
          </div>
        </div>

        {/* Category Filter Tabs */}
        <div
          role="tablist"
          aria-label="Filter departments by area"
          className="mt-7 flex gap-2 overflow-x-auto pb-2 -mx-4 px-4 sm:mx-0 sm:px-0 sm:flex-wrap"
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
                className={`min-h-[40px] px-4 py-2 rounded-lg text-sm font-medium border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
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

        <p className="mt-4 text-xs text-muted-ink tabular-nums">
          Showing {filtered.length} of {departments.length} county departments &amp; offices
        </p>

        {filtered.length === 0 ? (
          <div className="mt-4 surface-card border border-hairline rounded-xl p-8 text-center">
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
          <div className="mt-4 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filtered.map((dept) => (
              <article
                key={dept.id}
                className="surface-card border border-hairline rounded-xl p-5 flex flex-col justify-between gap-4 transition-colors hover:border-[var(--border-strong)]"
              >
                <div>
                  <p className="text-xs font-medium text-muted-ink">
                    {dept.category}
                    <span aria-hidden="true"> · </span>
                    <span className="font-mono-tabular">{dept.abbreviation}</span>
                  </p>
                  <h3 className="mt-1.5 text-lg font-semibold text-primary-ink leading-snug">
                    <button
                      type="button"
                      onClick={() => onSelectDepartment(dept.id)}
                      className="text-left hover:underline underline-offset-4 cursor-pointer"
                    >
                      {dept.name}
                    </button>
                  </h3>
                  <p className="mt-2 text-sm text-secondary-ink leading-relaxed line-clamp-2">
                    {dept.mission}
                  </p>
                </div>

                <div className="pt-3.5 border-t border-hairline flex items-center justify-between gap-3">
                  <span className="text-xs font-mono-tabular text-muted-ink">
                    {dept.phone}
                  </span>
                  <button
                    type="button"
                    onClick={() => onSelectDepartment(dept.id)}
                    className="inline-flex items-center gap-1.5 text-sm font-semibold accent-text hover:underline underline-offset-4 whitespace-nowrap shrink-0 min-h-[36px] cursor-pointer"
                  >
                    <span>Open page</span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

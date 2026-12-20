import type { TranslationPack } from '../data/translations';

interface TopNavProps {
  t: TranslationPack;
  onOpenMC311: (topic?: string) => void;
  onNavigate: (hash: string) => void;
}

export function TopNav({ t, onOpenMC311, onNavigate }: TopNavProps) {
  const navItems = [
    { label: t.navServices, href: '#services' },
    { label: t.navDepartments, href: '#departments' },
    { label: t.navNews, href: '#news-events' },
    { label: t.navGovernment, href: '#government' },
  ];

  return (
    <header className="sticky top-0 z-40 h-14 md:h-16 surface-header border-b border-hairline">
      <div className="max-w-7xl mx-auto h-full px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-8">
        {/* Zone 1: Single-line brand wordmark */}
        <a
          href="#top"
          onClick={(e) => {
            e.preventDefault();
            onNavigate('#top');
          }}
          className="font-display text-lg sm:text-xl font-semibold tracking-tight text-primary-ink whitespace-nowrap shrink-0 min-h-[44px] flex items-center"
        >
          Montgomery County
        </a>

        {/* Zone 2: 4 concise single-line nav links */}
        <nav aria-label="Primary" className="hidden md:flex items-center gap-7">
          {navItems.map((item) => (
            <a
              key={item.href}
              href={item.href}
              onClick={(e) => {
                e.preventDefault();
                onNavigate(item.href);
              }}
              className="text-sm font-medium text-secondary-ink hover:text-primary-ink underline-offset-8 hover:underline transition-colors whitespace-nowrap shrink-0 py-2"
            >
              {item.label}
            </a>
          ))}
        </nav>

        {/* Zone 3: 1 primary action */}
        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={() => onOpenMC311()}
            className="btn-civic-primary min-h-[40px] md:min-h-[42px] px-4 py-2 text-sm font-semibold rounded-lg whitespace-nowrap shrink-0 cursor-pointer"
          >
            {t.callMc311}
          </button>
        </div>
      </div>
    </header>
  );
}

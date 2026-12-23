import { Menu, Search, X } from 'lucide-react';
import mocoOfficialSeal from '../assets/images/moco-official-apple-icon.png';
import type { TranslationPack } from '../data/translations';
import { routeToPath } from '../lib/routes';

export type ActiveNavKey =
  | 'home'
  | 'services'
  | 'business'
  | 'departments'
  | 'news-events'
  | 'government'
  | 'mc311'
  | 'housing'
  | 'hhs'
  | 'transit'
  | 'parks-rec'
  | 'voting'
  | 'alerts'
  | 'search';

interface TopNavProps {
  t: TranslationPack;
  activeRoute?: ActiveNavKey;
  mobileMenuOpen?: boolean;
  onToggleMobileMenu?: () => void;
  onOpenMC311: (topic?: string) => void;
  onNavigate: (hash: string) => void;
}

export function TopNav({
  t,
  activeRoute = 'home',
  mobileMenuOpen = false,
  onToggleMobileMenu,
  onOpenMC311,
  onNavigate,
}: TopNavProps) {
  const navItems: { key: ActiveNavKey; label: string; href: string }[] = [
    { key: 'services', label: t.navServices, href: '#services' },
    { key: 'business', label: t.navBusinesses, href: '#business' },
    { key: 'departments', label: t.navDepartments, href: '#departments' },
    { key: 'news-events', label: t.navNews, href: '#news-events' },
    { key: 'government', label: t.navGovernment, href: '#government-hub' },
  ];

  return (
    <header className="sticky top-0 z-40 h-14 md:h-16 surface-header border-b border-hairline">
      <div className="max-w-7xl mx-auto h-full px-3 sm:px-6 lg:px-8 flex items-center justify-between gap-2 sm:gap-4 md:gap-6">
        {/* Zone 1: County shield logo + crisp responsive brand wordmark */}
        <a
          href={routeToPath('#top')}
          onClick={(e) => {
            if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
            e.preventDefault();
            onNavigate('#top');
          }}
          className="font-display font-semibold tracking-tight text-primary-ink min-h-[44px] min-w-0 flex items-center gap-2 sm:gap-2.5 shrink"
        >
          <span className="w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-white overflow-hidden shrink-0 inline-flex items-center justify-center">
            <img
              src={mocoOfficialSeal}
              alt=""
              aria-hidden="true"
              className="w-full h-full object-contain scale-[1.18]"
            />
          </span>
          <span className="flex flex-col leading-none min-w-0">
            <span className="font-display text-[15px] sm:text-lg font-semibold tracking-tight text-primary-ink truncate">
              Montgomery County
            </span>
            <span className="text-[10px] sm:text-[11px] font-medium text-secondary-ink tracking-wide mt-0.5 truncate">
              Maryland · Concept
            </span>
          </span>
        </a>

        {/* Zone 2: 5 concise single-line nav links on md+ */}
        <nav aria-label="Primary" className="hidden md:flex items-center gap-5 lg:gap-7">
          {navItems.map((item) => {
            const isActive = activeRoute === item.key;
            return (
              <a
                key={item.href}
                href={routeToPath(item.href)}
                aria-current={isActive ? 'page' : undefined}
                onClick={(e) => {
                  if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
                  e.preventDefault();
                  onNavigate(item.href);
                }}
                className={`text-sm underline-offset-8 transition-colors whitespace-nowrap shrink-0 py-2 ${
                  isActive
                    ? 'font-semibold text-primary-ink underline decoration-2'
                    : 'font-medium text-secondary-ink hover:text-primary-ink hover:underline'
                }`}
              >
                {item.label}
              </a>
            );
          })}
        </nav>

        {/* Zone 3: Quick Search + Primary MC311 Action + Mobile Menu Trigger */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <button
            type="button"
            aria-label={t.navSearch}
            aria-current={activeRoute === 'search' ? 'page' : undefined}
            onClick={() => onNavigate('#search')}
            className={`min-w-[44px] min-h-[44px] md:min-h-[42px] px-2.5 lg:px-3.5 py-2 rounded-lg text-sm font-semibold inline-flex items-center justify-center gap-1.5 border transition-colors cursor-pointer whitespace-nowrap ${
              activeRoute === 'search'
                ? 'surface-subtle border-[var(--border-strong)] text-primary-ink'
                : 'surface-canvas border-hairline text-secondary-ink hover:text-primary-ink hover:border-[var(--border-strong)]'
            }`}
          >
            <Search className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span className="hidden lg:inline">{t.navSearch}</span>
          </button>

          <button
            type="button"
            aria-current={activeRoute === 'mc311' ? 'page' : undefined}
            onClick={() => onOpenMC311()}
            className="btn-civic-primary min-h-[44px] md:min-h-[42px] px-3 sm:px-4 py-2 text-xs sm:text-sm font-semibold rounded-lg whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span className="sm:hidden">MC311</span>
            <span className="hidden sm:inline">{t.callMc311}</span>
          </button>

          {onToggleMobileMenu && (
            <button
              type="button"
              onClick={onToggleMobileMenu}
              aria-expanded={mobileMenuOpen}
              aria-controls="mobile-nav-sheet"
              aria-label={mobileMenuOpen ? t.menuClose : t.menuOpen}
              className={`md:hidden min-w-[44px] min-h-[44px] rounded-lg inline-flex items-center justify-center border transition-colors cursor-pointer ${
                mobileMenuOpen
                  ? 'btn-civic-primary border-transparent'
                  : 'surface-canvas border-hairline text-primary-ink hover:border-[var(--border-strong)]'
              }`}
            >
              {mobileMenuOpen ? (
                <X className="w-5 h-5" aria-hidden="true" />
              ) : (
                <Menu className="w-5 h-5" aria-hidden="true" />
              )}
            </button>
          )}
        </div>
      </div>
    </header>
  );
}

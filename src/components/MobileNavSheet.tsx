import { useEffect, useRef, useState } from 'react';
import {
  Bookmark,
  ChevronRight,
  Contrast,
  Phone,
  Search,
  Settings2,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import mocoOfficialSeal from '../assets/images/moco-official-apple-icon.png';
import type { AccessibilityPrefs, FontScale, LanguageCode } from '../types/county';
import type { TranslationPack } from '../data/translations';
import type { ActiveNavKey } from './TopNav';

interface MobileNavSheetProps {
  open: boolean;
  t: TranslationPack;
  activeRoute: ActiveNavKey;
  prefs: AccessibilityPrefs;
  savedCount: number;
  onClose: () => void;
  onNavigate: (hash: string) => void;
  onOpenMC311: () => void;
  onOpenSaved: () => void;
  onUpdatePrefs: (patch: Partial<AccessibilityPrefs>) => void;
}

const LANGUAGES: { code: LanguageCode; label: string }[] = [
  { code: 'en', label: 'English' },
  { code: 'es', label: 'Español' },
  { code: 'fr', label: 'Français' },
  { code: 'zh', label: '中文' },
];

const SCALES: { value: FontScale; label: string; aria: string }[] = [
  { value: 'normal', label: 'A', aria: 'Default text size' },
  { value: 'large', label: 'A+', aria: 'Large text size' },
  { value: 'xlarge', label: 'A++', aria: 'Extra large text size' },
];

export function MobileNavSheet({
  open,
  t,
  activeRoute,
  prefs,
  savedCount,
  onClose,
  onNavigate,
  onOpenMC311,
  onOpenSaved,
  onUpdatePrefs,
}: MobileNavSheetProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const closeBtnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    const timer = window.setTimeout(() => closeBtnRef.current?.focus(), 40);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
      window.clearTimeout(timer);
    };
  }, [open, onClose]);

  if (!open) return null;

  const handleGo = (hash: string) => {
    onClose();
    onNavigate(hash);
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchTerm.trim();
    setSearchTerm('');
    onClose();
    onNavigate(q ? `#search?q=${encodeURIComponent(q)}` : '#search');
  };

  const countyHubs: { key: ActiveNavKey; label: string; meta: string; href: string }[] = [
    { key: 'hhs', label: t.hubHhsTitle, meta: 'Food, Medicaid, bills', href: '#hhs' },
    { key: 'housing', label: t.hubHousingTitle, meta: 'Rent cap, repairs, aid', href: '#housing' },
    { key: 'transit', label: 'Transit & Roads', meta: 'Ride On, parking, potholes', href: '#transit' },
    { key: 'parks-rec', label: 'Libraries & Parks', meta: '21 branches, pools, rec', href: '#parks-rec' },
    { key: 'business', label: t.hubBusinessTitle, meta: 'Licenses, bids, careers', href: '#business' },
    { key: 'alerts', label: 'Status & Alerts', meta: 'Operating status, weather', href: '#alerts' },
    { key: 'voting', label: 'Elections & Voting', meta: 'Register, ballots, boxes', href: '#voting' },
    { key: 'government', label: t.navGovernment, meta: 'Council, budget, open data', href: '#government-hub' },
  ];

  const portalLinks: { key?: ActiveNavKey; label: string; href: string }[] = [
    { key: 'services', label: t.navServices, href: '#services' },
    { key: 'departments', label: `${t.navDepartments} (28)`, href: '#departments' },
    { key: 'news-events', label: t.navNews, href: '#news-events' },
    { label: t.footerDocuments, href: '#search?type=document' },
    { label: t.footerTrashSchedule, href: '#schedule' },
    { key: 'search', label: t.footerFullSearch, href: '#search' },
  ];

  return (
    <div
      id="mobile-nav-sheet"
      className="no-print md:hidden fixed inset-0 z-50 flex items-end bg-black/55 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="mobile-nav-title"
      onClick={onClose}
    >
      <div
        className="sheet-enter w-full max-h-[90vh] flex flex-col surface-card border-t border-hairline rounded-t-3xl shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Centered drag handle affordance */}
        <div className="pt-2.5 pb-1 flex justify-center shrink-0" aria-hidden="true">
          <div className="w-10 h-1.5 rounded-full bg-[var(--border-strong)]/60" />
        </div>

        {/* Sticky Sheet Header */}
        <div className="px-5 pt-1 pb-3.5 border-b border-hairline flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="w-8 h-8 rounded-full bg-white overflow-hidden shrink-0 inline-flex items-center justify-center">
              <img
                src={mocoOfficialSeal}
                alt=""
                aria-hidden="true"
                className="w-full h-full object-contain scale-[1.18]"
              />
            </span>
            <div className="min-w-0">
              <h2
                id="mobile-nav-title"
                className="font-display text-lg font-semibold text-primary-ink leading-tight truncate"
              >
                Montgomery County
              </h2>
              <p className="text-xs text-muted-ink truncate">Resident Portal Navigation</p>
            </div>
          </div>

          <button
            ref={closeBtnRef}
            type="button"
            aria-label="Close navigation menu"
            onClick={onClose}
            className="min-w-[44px] min-h-[44px] -mr-2 rounded-xl flex items-center justify-center text-secondary-ink hover:text-primary-ink surface-subtle cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        {/* Scrollable Sheet Body */}
        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-6 pb-8">
          {/* Quick Portal Search */}
          <form onSubmit={handleSearchSubmit} role="search">
            <label htmlFor="mobile-drawer-search" className="sr-only">
              Search Montgomery County services, departments, and documents
            </label>
            <div className="relative flex items-center gap-2">
              <Search
                className="w-4 h-4 text-muted-ink absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                id="mobile-drawer-search"
                type="search"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search services, permits, forms..."
                className="w-full min-h-[46px] pl-10 pr-4 py-2 rounded-xl surface-canvas border border-hairline text-sm text-primary-ink"
              />
              <button
                type="submit"
                className="btn-civic-primary min-h-[46px] px-4 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer"
              >
                Go
              </button>
            </div>
          </form>

          {/* Direct Support Quick Actions */}
          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenMC311();
              }}
              className="btn-civic-primary min-h-[48px] px-3.5 py-2.5 rounded-xl text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <span>Request via MC311</span>
            </button>
            <a
              href="tel:311"
              className="btn-civic-secondary min-h-[48px] px-3.5 py-2.5 rounded-xl text-xs font-semibold inline-flex items-center justify-center gap-1.5 tabular-nums"
            >
              <Phone className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>Call 311</span>
            </a>
          </div>

          {/* 8 County Hubs (2-column touch grid) */}
          <section aria-labelledby="mobile-hubs-heading" className="space-y-2.5">
            <h3
              id="mobile-hubs-heading"
              className="text-xs font-semibold text-muted-ink tracking-wide"
            >
              {t.footerPopularHubs}
            </h3>
            <div className="grid grid-cols-2 gap-2">
              {countyHubs.map((hub) => {
                const isActive = activeRoute === hub.key;
                return (
                  <button
                    key={hub.href}
                    type="button"
                    aria-current={isActive ? 'page' : undefined}
                    onClick={() => handleGo(hub.href)}
                    className={`text-left min-h-[60px] p-3 rounded-xl border transition-colors cursor-pointer ${
                      isActive
                        ? 'accent-soft-bg border-[var(--accent-primary)]'
                        : 'surface-canvas border-hairline hover:border-[var(--border-strong)]'
                    }`}
                  >
                    <p className="text-xs font-semibold text-primary-ink leading-snug">
                      {hub.label}
                    </p>
                    <p className="text-[11px] text-muted-ink mt-0.5 leading-snug">{hub.meta}</p>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Explore Portal Links */}
          <section aria-labelledby="mobile-explore-heading" className="space-y-2">
            <h3
              id="mobile-explore-heading"
              className="text-xs font-semibold text-muted-ink tracking-wide"
            >
              Explore Portal
            </h3>
            <nav
              aria-label="Portal sections"
              className="rounded-xl border border-hairline surface-canvas divide-y divide-[var(--border-hairline)] overflow-hidden"
            >
              {savedCount > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenSaved();
                  }}
                  className="w-full min-h-[50px] px-4 py-3 flex items-center justify-between gap-3 text-left cursor-pointer hover:surface-subtle"
                >
                  <span className="inline-flex items-center gap-2 text-sm font-semibold accent-text tabular-nums">
                    <Bookmark className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>
                      {t.savedServices} ({savedCount})
                    </span>
                  </span>
                  <ChevronRight className="w-4 h-4 text-muted-ink shrink-0" aria-hidden="true" />
                </button>
              )}
              {portalLinks.map((link) => {
                const isActive = link.key ? activeRoute === link.key : false;
                return (
                  <button
                    key={link.href}
                    type="button"
                    aria-current={isActive ? 'page' : undefined}
                    onClick={() => handleGo(link.href)}
                    className={`w-full min-h-[50px] px-4 py-3 flex items-center justify-between gap-3 text-left cursor-pointer ${
                      isActive ? 'accent-soft-bg font-semibold' : 'hover:surface-subtle'
                    }`}
                  >
                    <span className="text-sm font-medium text-primary-ink">{link.label}</span>
                    <ChevronRight className="w-4 h-4 text-muted-ink shrink-0" aria-hidden="true" />
                  </button>
                );
              })}
            </nav>
          </section>

          {/* Display & Accessibility Controls */}
          <section
            aria-labelledby="mobile-a11y-heading"
            className="pt-2 border-t border-hairline space-y-3"
          >
            <h3
              id="mobile-a11y-heading"
              className="text-xs font-semibold text-muted-ink tracking-wide"
            >
              {t.a11yLabel}
            </h3>

            <div className="grid grid-cols-1 gap-2.5">
              <div className="flex items-center justify-between gap-3">
                <label htmlFor="mobile-drawer-lang" className="text-xs font-medium text-secondary-ink">
                  {t.languageLabel}
                </label>
                <select
                  id="mobile-drawer-lang"
                  value={prefs.language}
                  onChange={(e) => onUpdatePrefs({ language: e.target.value as LanguageCode })}
                  className="surface-canvas border border-hairline rounded-lg text-xs font-medium text-primary-ink px-3 py-2 min-h-[42px] cursor-pointer"
                >
                  {LANGUAGES.map((lang) => (
                    <option key={lang.code} value={lang.code}>
                      {lang.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex items-center justify-between gap-3">
                <span className="text-xs font-medium text-secondary-ink">{t.textSizeLabel}</span>
                <div
                  role="group"
                  aria-label={t.textSizeLabel}
                  className="inline-flex items-center rounded-lg border border-hairline surface-canvas overflow-hidden"
                >
                  {SCALES.map((scale) => {
                    const active = prefs.fontScale === scale.value;
                    return (
                      <button
                        key={scale.value}
                        type="button"
                        aria-label={scale.aria}
                        aria-pressed={active}
                        onClick={() => onUpdatePrefs({ fontScale: scale.value })}
                        className={`px-3.5 py-2 min-h-[42px] min-w-[44px] text-xs font-semibold transition-colors cursor-pointer ${
                          active ? 'btn-civic-primary' : 'text-secondary-ink'
                        }`}
                      >
                        {scale.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  aria-pressed={prefs.highContrast}
                  onClick={() => onUpdatePrefs({ highContrast: !prefs.highContrast })}
                  className={`inline-flex items-center justify-center gap-1.5 px-3 py-2 min-h-[44px] rounded-lg border text-xs font-semibold cursor-pointer ${
                    prefs.highContrast
                      ? 'btn-civic-primary border-transparent'
                      : 'surface-canvas border-hairline text-primary-ink'
                  }`}
                >
                  <Contrast className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span className="truncate">{t.highContrast}</span>
                </button>
                <button
                  type="button"
                  aria-pressed={prefs.readableSpacing}
                  onClick={() => onUpdatePrefs({ readableSpacing: !prefs.readableSpacing })}
                  className={`inline-flex items-center justify-center gap-1.5 px-3 py-2 min-h-[44px] rounded-lg border text-xs font-semibold cursor-pointer ${
                    prefs.readableSpacing
                      ? 'btn-civic-primary border-transparent'
                      : 'surface-canvas border-hairline text-primary-ink'
                  }`}
                >
                  <SlidersHorizontal className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span className="truncate">{t.readableSpacing}</span>
                </button>
              </div>

              <label className="flex items-center justify-between px-3 py-2 min-h-[44px] rounded-lg surface-canvas border border-hairline text-xs font-medium text-primary-ink cursor-pointer">
                <span>{t.reducedMotion}</span>
                <input
                  type="checkbox"
                  checked={prefs.reducedMotion}
                  onChange={(e) => onUpdatePrefs({ reducedMotion: e.target.checked })}
                  className="w-5 h-5 accent-[var(--accent-primary)]"
                />
              </label>
            </div>
          </section>

          {/* Staff CMS & TTY Quick Footer */}
          <div className="pt-3 border-t border-hairline flex items-center justify-between gap-3 text-xs text-muted-ink">
            <button
              type="button"
              onClick={() => handleGo('#staff-cms')}
              className="inline-flex items-center gap-1.5 font-medium text-secondary-ink hover:text-primary-ink min-h-[40px] cursor-pointer"
            >
              <Settings2 className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{t.footerStaffCms}</span>
            </button>
            <a href="tel:3012514850" className="tabular-nums underline underline-offset-4">
              TTY 301-251-4850
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}

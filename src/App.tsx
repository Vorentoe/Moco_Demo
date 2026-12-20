import { useCallback, useEffect, useState } from 'react';
import { Info, X } from 'lucide-react';
import {
  COUNTY_ALERTS,
  COUNTY_EVENTS,
  COUNTY_SERVICES,
  NEWS_ITEMS,
} from './data/countyData';
import { ALL_DEPARTMENTS } from './data/departmentDetails';
import { TRANSLATIONS } from './data/translations';
import type { AccessibilityPrefs, CountyService, MC311Request } from './types/county';
import { TopNav } from './components/TopNav';
import { AccessibilityStrip } from './components/AccessibilityStrip';
import { HeroSearch } from './components/HeroSearch';
import { ServicesSection } from './components/ServicesSection';
import { ScheduleLookup } from './components/ScheduleLookup';
import { DepartmentsSection } from './components/DepartmentsSection';
import { DepartmentPage } from './components/DepartmentPage';
import { NewsAndEvents } from './components/NewsAndEvents';
import { GovernmentAndAccessibility } from './components/GovernmentAndAccessibility';
import { ServiceDetailSheet } from './components/ServiceDetailSheet';
import { MC311Page } from './components/MC311Page';
import { HousingSupportPage } from './components/HousingSupportPage';
import { HHSPage } from './components/HHSPage';
import { NewsEventsPage } from './components/NewsEventsPage';
import { MobileBottomNav } from './components/MobileBottomNav';
import { Footer } from './components/Footer';

const DEFAULT_PREFS: AccessibilityPrefs = {
  language: 'en',
  fontScale: 'normal',
  highContrast: false,
  readableSpacing: false,
  reducedMotion: false,
};

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export default function App() {
  const [prefs, setPrefs] = useState<AccessibilityPrefs>(() =>
    readStorage('moco_prefs_v1', DEFAULT_PREFS),
  );
  const [savedServiceIds, setSavedServiceIds] = useState<string[]>(() =>
    readStorage('moco_saved_services_v1', []),
  );
  const [reminderZip, setReminderZip] = useState<string | null>(() =>
    readStorage('moco_reminder_zip_v1', null),
  );
  const [mc311Requests, setMc311Requests] = useState<MC311Request[]>(() =>
    readStorage('moco_mc311_requests_v1', []),
  );

  const [dismissedAlertIds, setDismissedAlertIds] = useState<string[]>([]);
  const [selectedService, setSelectedService] = useState<CountyService | null>(null);
  const [mc311Topic, setMc311Topic] = useState<string | undefined>(undefined);
  const [showSavedOnly, setShowSavedOnly] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeMobileTab, setActiveMobileTab] = useState('home');
  const [mc311PageActive, setMc311PageActive] = useState<boolean>(
    () => window.location.hash === '#mc311',
  );
  const [housingPageActive, setHousingPageActive] = useState<boolean>(
    () => window.location.hash === '#housing',
  );
  const [hhsPageActive, setHhsPageActive] = useState<boolean>(
    () => window.location.hash === '#hhs',
  );
  const [newsEventsPageActive, setNewsEventsPageActive] = useState<boolean>(
    () => window.location.hash === '#news-events',
  );
  const [newsEventsInitialTab, setNewsEventsInitialTab] = useState<'all' | 'news' | 'events'>('all');
  const [activeDepartmentId, setActiveDepartmentId] = useState<string | null>(() => {
    const match = window.location.hash.match(/^#department\/([a-z0-9-]+)$/i);
    if (match && ALL_DEPARTMENTS.some((d) => d.id === match[1])) {
      return match[1];
    }
    return null;
  });

  const t = TRANSLATIONS[prefs.language];

  // Sync department, MC311, housing, HHS, and news/events routes with browser back/forward
  useEffect(() => {
    const onHashChange = () => {
      if (window.location.hash === '#mc311') {
        setMc311PageActive(true);
        setHousingPageActive(false);
        setHhsPageActive(false);
        setNewsEventsPageActive(false);
        setActiveDepartmentId(null);
        setActiveMobileTab('mc311');
        return;
      }
      if (window.location.hash === '#housing') {
        setHousingPageActive(true);
        setMc311PageActive(false);
        setHhsPageActive(false);
        setNewsEventsPageActive(false);
        setActiveDepartmentId(null);
        setActiveMobileTab('home');
        return;
      }
      if (window.location.hash === '#hhs') {
        setHhsPageActive(true);
        setMc311PageActive(false);
        setHousingPageActive(false);
        setNewsEventsPageActive(false);
        setActiveDepartmentId(null);
        setActiveMobileTab('home');
        return;
      }
      if (window.location.hash === '#news-events') {
        setNewsEventsPageActive(true);
        setMc311PageActive(false);
        setHousingPageActive(false);
        setHhsPageActive(false);
        setActiveDepartmentId(null);
        setActiveMobileTab('home');
        return;
      }
      setMc311PageActive(false);
      setHousingPageActive(false);
      setHhsPageActive(false);
      setNewsEventsPageActive(false);
      const match = window.location.hash.match(/^#department\/([a-z0-9-]+)$/i);
      if (match && ALL_DEPARTMENTS.some((d) => d.id === match[1])) {
        setActiveDepartmentId(match[1]);
      } else {
        setActiveDepartmentId(null);
      }
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  // Apply accessibility preferences to documentElement
  useEffect(() => {
    const root = document.documentElement;
    root.lang = prefs.language;
    root.classList.toggle('high-contrast', prefs.highContrast);
    root.classList.toggle('font-large', prefs.fontScale === 'large');
    root.classList.toggle('font-xlarge', prefs.fontScale === 'xlarge');
    root.classList.toggle('readable-spacing', prefs.readableSpacing);
    root.classList.toggle('reduced-motion', prefs.reducedMotion);
    try {
      window.localStorage.setItem('moco_prefs_v1', JSON.stringify(prefs));
    } catch {
      // Ignore storage quota errors
    }
  }, [prefs]);

  useEffect(() => {
    try {
      window.localStorage.setItem('moco_saved_services_v1', JSON.stringify(savedServiceIds));
    } catch {
      // Ignore storage quota errors
    }
  }, [savedServiceIds]);

  useEffect(() => {
    try {
      window.localStorage.setItem('moco_reminder_zip_v1', JSON.stringify(reminderZip));
    } catch {
      // Ignore storage quota errors
    }
  }, [reminderZip]);

  useEffect(() => {
    try {
      window.localStorage.setItem('moco_mc311_requests_v1', JSON.stringify(mc311Requests));
    } catch {
      // Ignore storage quota errors
    }
  }, [mc311Requests]);

  const handleUpdatePrefs = useCallback((patch: Partial<AccessibilityPrefs>) => {
    setPrefs((prev) => ({ ...prev, ...patch }));
  }, []);

  const handleSelectDepartment = useCallback((id: string) => {
    setMobileMenuOpen(false);
    setSelectedService(null);
    setMc311PageActive(false);
    setHousingPageActive(false);
    setHhsPageActive(false);
    setNewsEventsPageActive(false);
    setActiveDepartmentId(id);
    setActiveMobileTab('home');
    window.history.pushState(null, '', `#department/${id}`);
  }, []);

  const handleOpenHousing = useCallback(() => {
    setMobileMenuOpen(false);
    setSelectedService(null);
    setMc311PageActive(false);
    setHhsPageActive(false);
    setNewsEventsPageActive(false);
    setActiveDepartmentId(null);
    setHousingPageActive(true);
    setActiveMobileTab('home');
    window.history.pushState(null, '', '#housing');
  }, []);

  const handleOpenHHS = useCallback(() => {
    setMobileMenuOpen(false);
    setSelectedService(null);
    setMc311PageActive(false);
    setHousingPageActive(false);
    setNewsEventsPageActive(false);
    setActiveDepartmentId(null);
    setHhsPageActive(true);
    setActiveMobileTab('home');
    window.history.pushState(null, '', '#hhs');
  }, []);

  const handleOpenNewsEvents = useCallback((tab: 'all' | 'news' | 'events' = 'all') => {
    setMobileMenuOpen(false);
    setSelectedService(null);
    setMc311PageActive(false);
    setHousingPageActive(false);
    setHhsPageActive(false);
    setActiveDepartmentId(null);
    setNewsEventsInitialTab(tab);
    setNewsEventsPageActive(true);
    setActiveMobileTab('home');
    window.history.pushState(null, '', '#news-events');
  }, []);

  const handleNavigate = useCallback(
    (hash: string) => {
      setMobileMenuOpen(false);
      if (hash === '#mc311') {
        setSelectedService(null);
        setActiveDepartmentId(null);
        setHousingPageActive(false);
        setHhsPageActive(false);
        setNewsEventsPageActive(false);
        setMc311PageActive(true);
        setActiveMobileTab('mc311');
        window.history.pushState(null, '', '#mc311');
        return;
      }
      if (hash === '#housing') {
        handleOpenHousing();
        return;
      }
      if (hash === '#hhs') {
        handleOpenHHS();
        return;
      }
      if (hash === '#news-events') {
        handleOpenNewsEvents('all');
        return;
      }

      const id = hash.replace('#', '');
      const wasSubpage =
        activeDepartmentId !== null ||
        mc311PageActive ||
        housingPageActive ||
        hhsPageActive ||
        newsEventsPageActive;
      if (wasSubpage) {
        setActiveDepartmentId(null);
        setMc311PageActive(false);
        setHousingPageActive(false);
        setHhsPageActive(false);
        setNewsEventsPageActive(false);
        window.history.pushState(null, '', hash === '#top' ? '#' : hash);
      }

      if (id === 'services') setActiveMobileTab('services');
      else if (id === 'schedule') setActiveMobileTab('schedule');
      else setActiveMobileTab('home');

      const scrollTarget = () => {
        if (id === 'top') {
          window.scrollTo({ top: 0, behavior: prefs.reducedMotion ? 'auto' : 'smooth' });
          return;
        }
        const el = document.getElementById(id);
        if (el) {
          el.scrollIntoView({ behavior: prefs.reducedMotion ? 'auto' : 'smooth', block: 'start' });
        }
      };

      if (wasSubpage) {
        window.requestAnimationFrame(() => window.setTimeout(scrollTarget, 40));
      } else {
        scrollTarget();
      }
    },
    [
      prefs.reducedMotion,
      activeDepartmentId,
      mc311PageActive,
      housingPageActive,
      hhsPageActive,
      newsEventsPageActive,
      handleOpenHousing,
      handleOpenHHS,
      handleOpenNewsEvents,
    ],
  );

  const handleOpenMC311 = useCallback((topic?: string) => {
    setMobileMenuOpen(false);
    setSelectedService(null);
    setActiveDepartmentId(null);
    setHousingPageActive(false);
    setHhsPageActive(false);
    setNewsEventsPageActive(false);
    setMc311Topic(topic);
    setMc311PageActive(true);
    setActiveMobileTab('mc311');
    window.history.pushState(null, '', '#mc311');
  }, []);

  const handleToggleSaveService = useCallback((id: string) => {
    setSavedServiceIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  }, []);

  const handleToggleReminderZip = useCallback((zip: string) => {
    setReminderZip((prev) => (prev === zip ? null : zip));
  }, []);

  const handleSubmitMC311 = useCallback((req: MC311Request) => {
    setMc311Requests((prev) => [req, ...prev]);
  }, []);

  const handleDeleteMC311 = useCallback((id: string) => {
    setMc311Requests((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const activeAlerts = COUNTY_ALERTS.filter((a) => !dismissedAlertIds.includes(a.id));

  return (
    <div className="min-h-screen surface-canvas text-primary-ink flex flex-col">
      {/* Skip to main content for keyboard and screen reader users */}
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[60] btn-civic-primary px-4 py-2.5 rounded-lg text-sm font-semibold shadow-lg"
      >
        {t.skipToContent}
      </a>

      <TopNav t={t} onOpenMC311={handleOpenMC311} onNavigate={handleNavigate} />

      <AccessibilityStrip
        t={t}
        prefs={prefs}
        savedCount={savedServiceIds.length}
        onUpdatePrefs={handleUpdatePrefs}
        onOpenSaved={() => {
          setShowSavedOnly(true);
          handleNavigate('#services');
        }}
      />

      {/* Official Notice Banner (dismissible, explicit text label, non-sticky) */}
      {activeAlerts.map((alert) => (
        <div
          key={alert.id}
          role="region"
          aria-label="County service notice"
          className="border-b border-hairline"
          style={{
            backgroundColor: 'var(--accent-gold-bg)',
            color: 'var(--accent-gold)',
          }}
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2.5 flex items-start sm:items-center justify-between gap-3">
            <div className="flex items-start sm:items-center gap-2.5 text-sm min-w-0">
              <Info className="w-4 h-4 shrink-0 mt-0.5 sm:mt-0" aria-hidden="true" />
              <p className="leading-snug text-primary-ink">
                <strong className="font-semibold">{alert.level}:</strong> {alert.title}
                <span className="hidden md:inline text-secondary-ink"> — {alert.detail}</span>{' '}
                <button
                  type="button"
                  onClick={() => handleNavigate(alert.targetSection)}
                  className="underline font-semibold cursor-pointer whitespace-nowrap"
                >
                  {alert.actionText}
                </button>
              </p>
            </div>
            <button
              type="button"
              aria-label="Dismiss county notice"
              onClick={() => setDismissedAlertIds((prev) => [...prev, alert.id])}
              className="min-w-[36px] min-h-[36px] -mr-2 rounded-md flex items-center justify-center text-primary-ink hover:bg-black/10 cursor-pointer shrink-0"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      ))}

      <main id="main-content" tabIndex={-1} className="flex-1 focus:outline-none">
        {hhsPageActive ? (
          <HHSPage
            onGoHome={() => handleNavigate('#top')}
            onOpenMC311={handleOpenMC311}
            onOpenDepartment={handleSelectDepartment}
            onOpenHousing={handleOpenHousing}
          />
        ) : newsEventsPageActive ? (
          <NewsEventsPage
            news={NEWS_ITEMS}
            events={COUNTY_EVENTS}
            initialTab={newsEventsInitialTab}
            onGoHome={() => handleNavigate('#top')}
          />
        ) : housingPageActive ? (
          <HousingSupportPage
            onGoHome={() => handleNavigate('#top')}
            onOpenMC311={handleOpenMC311}
            onOpenDepartment={handleSelectDepartment}
          />
        ) : mc311PageActive ? (
          <MC311Page
            initialTopic={mc311Topic}
            requests={mc311Requests}
            onSubmitRequest={handleSubmitMC311}
            onDeleteRequest={handleDeleteMC311}
            onGoHome={() => handleNavigate('#top')}
            onOpenDepartment={handleSelectDepartment}
            onSelectService={setSelectedService}
            onNavigate={handleNavigate}
          />
        ) : activeDepartmentId ? (
          (() => {
            const dept = ALL_DEPARTMENTS.find((d) => d.id === activeDepartmentId);
            if (!dept) return null;
            return (
              <DepartmentPage
                department={dept}
                allDepartments={ALL_DEPARTMENTS}
                services={COUNTY_SERVICES}
                onBackToDirectory={() => handleNavigate('#departments')}
                onGoHome={() => handleNavigate('#top')}
                onSelectDepartment={handleSelectDepartment}
                onSelectService={setSelectedService}
                onOpenMC311={handleOpenMC311}
                onOpenHousing={handleOpenHousing}
                onOpenHHS={handleOpenHHS}
              />
            );
          })()
        ) : (
          <>
            <HeroSearch
              t={t}
              services={COUNTY_SERVICES}
              departments={ALL_DEPARTMENTS}
              news={NEWS_ITEMS}
              events={COUNTY_EVENTS}
              onSelectService={setSelectedService}
              onSelectDepartment={handleSelectDepartment}
              onNavigate={handleNavigate}
              onOpenMC311={handleOpenMC311}
            />

            <ServicesSection
              t={t}
              services={COUNTY_SERVICES}
              savedIds={savedServiceIds}
              showSavedOnly={showSavedOnly}
              onToggleShowSavedOnly={setShowSavedOnly}
              onToggleSave={handleToggleSaveService}
              onSelectService={setSelectedService}
            />

            <ScheduleLookup
              t={t}
              savedReminderZip={reminderZip}
              onToggleReminder={handleToggleReminderZip}
              onOpenMC311={handleOpenMC311}
            />

            <DepartmentsSection
              t={t}
              departments={ALL_DEPARTMENTS}
              onSelectDepartment={handleSelectDepartment}
            />

            <NewsAndEvents
              t={t}
              news={NEWS_ITEMS}
              events={COUNTY_EVENTS}
              onViewAll={handleOpenNewsEvents}
            />

            <GovernmentAndAccessibility t={t} onOpenMC311={handleOpenMC311} />
          </>
        )}
      </main>

      <Footer t={t} onNavigate={handleNavigate} onOpenMC311={handleOpenMC311} />

      <MobileBottomNav
        t={t}
        activeTab={activeMobileTab}
        onNavigate={handleNavigate}
        onOpenMC311={() => handleOpenMC311()}
        onOpenMenu={() => setMobileMenuOpen(true)}
      />

      {/* Mobile More Menu Bottom Sheet */}
      {mobileMenuOpen && (
        <div
          className="md:hidden fixed inset-0 z-50 flex items-end bg-black/55 backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
          aria-label="More county sections and display settings"
          onClick={() => setMobileMenuOpen(false)}
        >
          <div
            className="sheet-enter w-full surface-card border-t border-hairline rounded-t-2xl p-5 pb-8 space-y-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-hairline pb-3">
              <h2 className="font-display text-xl font-semibold text-primary-ink">
                Montgomery County
              </h2>
              <button
                type="button"
                aria-label="Close menu"
                onClick={() => setMobileMenuOpen(false)}
                className="min-w-[44px] min-h-[44px] -mr-2 rounded-lg flex items-center justify-center text-secondary-ink"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>

            <nav className="grid grid-cols-1 divide-y divide-[var(--border-hairline)]">
              {[
                { label: 'Food, Health & Bills (HHS)', href: '#hhs' },
                { label: 'Housing Support', href: '#housing' },
                { label: t.navDepartments, href: '#departments' },
                { label: t.navNews, href: '#news-events' },
                { label: t.navGovernment, href: '#government' },
              ].map((link) => (
                <button
                  key={link.href}
                  type="button"
                  onClick={() => handleNavigate(link.href)}
                  className="text-left py-3.5 text-base font-medium text-primary-ink min-h-[48px]"
                >
                  {link.label}
                </button>
              ))}
            </nav>

            <div className="pt-2 border-t border-hairline space-y-2.5">
              <p className="text-xs font-medium text-muted-ink">{t.a11yLabel}</p>
              <label className="flex items-center justify-between py-2 text-sm text-primary-ink">
                <span>{t.reducedMotion}</span>
                <input
                  type="checkbox"
                  checked={prefs.reducedMotion}
                  onChange={(e) => handleUpdatePrefs({ reducedMotion: e.target.checked })}
                  className="w-5 h-5 accent-[var(--accent-primary)]"
                />
              </label>
              <label className="flex items-center justify-between py-2 text-sm text-primary-ink">
                <span>{t.readableSpacing}</span>
                <input
                  type="checkbox"
                  checked={prefs.readableSpacing}
                  onChange={(e) => handleUpdatePrefs({ readableSpacing: e.target.checked })}
                  className="w-5 h-5 accent-[var(--accent-primary)]"
                />
              </label>
            </div>
          </div>
        </div>
      )}

      <ServiceDetailSheet
        service={selectedService}
        isSaved={selectedService ? savedServiceIds.includes(selectedService.id) : false}
        onClose={() => setSelectedService(null)}
        onToggleSave={handleToggleSaveService}
        onStartMC311={(topic) => handleOpenMC311(topic)}
        onOpenDepartment={handleSelectDepartment}
      />
    </div>
  );
}

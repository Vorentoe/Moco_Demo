import { useCallback, useEffect, useMemo, useState } from 'react';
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
import {
  buildDefaultCMSStore,
  DEFAULT_LEGACY_REDIRECTS,
  isPublished,
  type CMSContentStore,
  type CMSRedirectRecord,
} from './types/cms';
import { useFirebase } from './components/FirebaseProvider';
import { loadPortalCMSContent, loadPublicActiveRedirects } from './services/cmsFirestore';
import { getReadableErrorMessage } from './lib/firebase';
import { TopNav, type ActiveNavKey } from './components/TopNav';
import { AccessibilityStrip } from './components/AccessibilityStrip';
import { HeroSearch } from './components/HeroSearch';
import { ServicesSection } from './components/ServicesSection';
import { ScheduleLookup } from './components/ScheduleLookup';
import { DepartmentsSection } from './components/DepartmentsSection';
import { DepartmentPage } from './components/DepartmentPage';
import { NewsAndEvents } from './components/NewsAndEvents';
import { ServiceDetailSheet } from './components/ServiceDetailSheet';
import { MC311Page } from './components/MC311Page';
import { HousingSupportPage } from './components/HousingSupportPage';
import { HHSPage } from './components/HHSPage';
import { NewsEventsPage } from './components/NewsEventsPage';
import { BusinessPage } from './components/BusinessPage';
import { GovernmentPage } from './components/GovernmentPage';
import { AlertsStatusPage } from './components/AlertsStatusPage';
import { TransitHubPage } from './components/TransitHubPage';
import { ParksLibrariesPage } from './components/ParksLibrariesPage';
import { VotingHubPage } from './components/VotingHubPage';
import { StaffCMSPage } from './components/StaffCMSPage';
import { MobileBottomNav } from './components/MobileBottomNav';
import { Footer } from './components/Footer';
import { CountyAssistant, type MC311PrefillDraft } from './components/CountyAssistant';
import { SearchPage } from './components/SearchPage';
import { CivicPolicyModal, type CivicPolicyType } from './components/CivicPolicyModal';
import { PageFeedbackBar } from './components/PageFeedbackBar';
import { buildCountyRagChunks } from './utils/countyKnowledgeBuilder';
import type { SearchResultType } from './utils/portalSearchIndex';

const VALID_SEARCH_TYPES = new Set<SearchResultType | 'all'>([
  'all',
  'service',
  'document',
  'hub',
  'department',
  'news',
  'event',
  'alert',
]);

function parseSearchHashParams(hash: string): {
  query: string;
  type: SearchResultType | 'all';
} {
  const idx = hash.indexOf('?');
  if (idx === -1) return { query: '', type: 'all' };
  const params = new URLSearchParams(hash.slice(idx + 1));
  const query = params.get('q') ?? '';
  const rawType = (params.get('type') ?? 'all') as SearchResultType | 'all';
  const type = VALID_SEARCH_TYPES.has(rawType) ? rawType : 'all';
  return { query, type };
}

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

const DEFAULT_CMS_STORE: CMSContentStore = buildDefaultCMSStore({
  alerts: COUNTY_ALERTS,
  news: NEWS_ITEMS,
  events: COUNTY_EVENTS,
  services: COUNTY_SERVICES,
  departments: ALL_DEPARTMENTS,
});

const EMPTY_PERSISTED_IDS = {
  alerts: new Set<string>(),
  news: new Set<string>(),
  events: new Set<string>(),
  services: new Set<string>(),
  departments: new Set<string>(),
  documents: new Set<string>(),
};

export default function App() {
  const { authReady, isStaff, staffLoading } = useFirebase();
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
  const [mc311Draft, setMc311Draft] = useState<MC311PrefillDraft | undefined>(undefined);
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
    () => window.location.hash === '#news-events' || window.location.hash.startsWith('#news-events/'),
  );
  const [activeNewsArticleId, setActiveNewsArticleId] = useState<string | null>(() => {
    const match = window.location.hash.match(/^#news-events\/(.+)$/);
    return match ? decodeURIComponent(match[1]) : null;
  });
  const [businessPageActive, setBusinessPageActive] = useState<boolean>(
    () => window.location.hash === '#business',
  );
  const [governmentPageActive, setGovernmentPageActive] = useState<boolean>(
    () => window.location.hash === '#government-hub',
  );
  const [alertsPageActive, setAlertsPageActive] = useState<boolean>(
    () => window.location.hash === '#alerts',
  );
  const [transitPageActive, setTransitPageActive] = useState<boolean>(
    () => window.location.hash === '#transit',
  );
  const [parksRecPageActive, setParksRecPageActive] = useState<boolean>(
    () => window.location.hash === '#parks-rec',
  );
  const [votingPageActive, setVotingPageActive] = useState<boolean>(
    () => window.location.hash === '#voting',
  );
  const [staffCmsActive, setStaffCmsActive] = useState<boolean>(
    () => window.location.hash === '#staff-cms',
  );
  const [searchPageActive, setSearchPageActive] = useState<boolean>(() =>
    window.location.hash.startsWith('#search'),
  );
  const [searchInitialQuery, setSearchInitialQuery] = useState<string>(
    () => parseSearchHashParams(window.location.hash).query,
  );
  const [searchInitialType, setSearchInitialType] = useState<SearchResultType | 'all'>(
    () => parseSearchHashParams(window.location.hash).type,
  );
  const [activePolicy, setActivePolicy] = useState<CivicPolicyType | null>(null);
  const [previewDrafts, setPreviewDrafts] = useState<boolean>(false);
  const [cmsStore, setCmsStore] = useState<CMSContentStore>(DEFAULT_CMS_STORE);
  const [activeRedirects, setActiveRedirects] = useState<CMSRedirectRecord[]>(
    DEFAULT_LEGACY_REDIRECTS,
  );
  const [redirectNotice, setRedirectNotice] = useState<{
    fromPath: string;
    toRoute: string;
    note?: string;
  } | null>(null);
  const [persistedCount, setPersistedCount] = useState<number>(0);
  const [persistedIds, setPersistedIds] = useState(EMPTY_PERSISTED_IDS);
  const [cmsSyncing, setCmsSyncing] = useState<boolean>(false);
  const [cmsSyncError, setCmsSyncError] = useState<string | null>(null);
  const [newsEventsInitialTab, setNewsEventsInitialTab] = useState<'all' | 'news' | 'events'>('all');
  const [activeDepartmentId, setActiveDepartmentId] = useState<string | null>(() => {
    const match = window.location.hash.match(/^#department\/([a-z0-9-]+)$/i);
    if (match && ALL_DEPARTMENTS.some((d) => d.id === match[1])) {
      return match[1];
    }
    return null;
  });

  const t = TRANSLATIONS[prefs.language];

  // Sync all page routes with browser back/forward
  useEffect(() => {
    const clearPages = () => {
      setMc311PageActive(false);
      setHousingPageActive(false);
      setHhsPageActive(false);
      setNewsEventsPageActive(false);
      setActiveNewsArticleId(null);
      setBusinessPageActive(false);
      setGovernmentPageActive(false);
      setAlertsPageActive(false);
      setTransitPageActive(false);
      setParksRecPageActive(false);
      setVotingPageActive(false);
      setStaffCmsActive(false);
      setSearchPageActive(false);
      setActiveDepartmentId(null);
    };
    const onHashChange = () => {
      const h = window.location.hash;
      if (h === '#search' || h.startsWith('#search?')) {
        clearPages();
        const parsed = parseSearchHashParams(h);
        setSearchInitialQuery(parsed.query);
        setSearchInitialType(parsed.type);
        setSearchPageActive(true);
        setActiveMobileTab('home');
        return;
      }
      if (h === '#staff-cms') {
        clearPages();
        setStaffCmsActive(true);
        setActiveMobileTab('home');
        return;
      }
      if (h === '#mc311') {
        clearPages();
        setMc311PageActive(true);
        setActiveMobileTab('mc311');
        return;
      }
      if (h === '#housing') {
        clearPages();
        setHousingPageActive(true);
        setActiveMobileTab('home');
        return;
      }
      if (h === '#hhs') {
        clearPages();
        setHhsPageActive(true);
        setActiveMobileTab('home');
        return;
      }
      if (h === '#news-events' || h.startsWith('#news-events/')) {
        clearPages();
        const articleMatch = h.match(/^#news-events\/(.+)$/);
        setActiveNewsArticleId(articleMatch ? decodeURIComponent(articleMatch[1]) : null);
        setNewsEventsPageActive(true);
        setActiveMobileTab('home');
        return;
      }
      if (h === '#business') {
        clearPages();
        setBusinessPageActive(true);
        setActiveMobileTab('home');
        return;
      }
      if (h === '#government-hub') {
        clearPages();
        setGovernmentPageActive(true);
        setActiveMobileTab('home');
        return;
      }
      if (h === '#alerts') {
        clearPages();
        setAlertsPageActive(true);
        setActiveMobileTab('home');
        return;
      }
      if (h === '#transit') {
        clearPages();
        setTransitPageActive(true);
        setActiveMobileTab('home');
        return;
      }
      if (h === '#parks-rec') {
        clearPages();
        setParksRecPageActive(true);
        setActiveMobileTab('home');
        return;
      }
      if (h === '#voting') {
        clearPages();
        setVotingPageActive(true);
        setActiveMobileTab('home');
        return;
      }
      clearPages();
      const match = h.match(/^#department\/([a-z0-9-]+)$/i);
      if (match && ALL_DEPARTMENTS.some((d) => d.id === match[1])) {
        setActiveDepartmentId(match[1]);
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

  const refreshCMSFromCloud = useCallback(async () => {
    setCmsSyncing(true);
    setCmsSyncError(null);
    try {
      const [result, remoteRedirects] = await Promise.all([
        loadPortalCMSContent(DEFAULT_CMS_STORE, isStaff),
        loadPublicActiveRedirects(),
      ]);
      setCmsStore(result.store);
      setPersistedCount(result.persistedCount);
      setPersistedIds(result.persistedIds);

      // Merge remote 301 rules with default legacy Drupal redirects (remote overrides same path)
      const byPath = new Map<string, CMSRedirectRecord>();
      for (const r of DEFAULT_LEGACY_REDIRECTS) {
        byPath.set(r.legacyPath.toLowerCase(), r);
      }
      for (const r of remoteRedirects) {
        byPath.set(r.legacyPath.toLowerCase(), r);
      }
      setActiveRedirects(Array.from(byPath.values()));
    } catch (err) {
      setCmsSyncError(getReadableErrorMessage(err));
    } finally {
      setCmsSyncing(false);
    }
  }, [isStaff]);

  useEffect(() => {
    if (!authReady || staffLoading) return;
    void refreshCMSFromCloud();
  }, [authReady, staffLoading, refreshCMSFromCloud]);

  useEffect(() => {
    if (!isStaff && previewDrafts) {
      setPreviewDrafts(false);
    }
  }, [isStaff, previewDrafts]);

  const handleUpdatePrefs = useCallback((patch: Partial<AccessibilityPrefs>) => {
    setPrefs((prev) => ({ ...prev, ...patch }));
  }, []);

  const resetSubpages = useCallback(() => {
    setMobileMenuOpen(false);
    setSelectedService(null);
    setMc311PageActive(false);
    setHousingPageActive(false);
    setHhsPageActive(false);
    setNewsEventsPageActive(false);
    setActiveNewsArticleId(null);
    setBusinessPageActive(false);
    setGovernmentPageActive(false);
    setAlertsPageActive(false);
    setTransitPageActive(false);
    setParksRecPageActive(false);
    setVotingPageActive(false);
    setStaffCmsActive(false);
    setSearchPageActive(false);
    setActiveDepartmentId(null);
  }, []);

  const handleSelectDepartment = useCallback(
    (id: string) => {
      resetSubpages();
      setActiveDepartmentId(id);
      setActiveMobileTab('home');
      window.history.pushState(null, '', `#department/${id}`);
    },
    [resetSubpages],
  );

  const handleOpenHousing = useCallback(() => {
    resetSubpages();
    setHousingPageActive(true);
    setActiveMobileTab('home');
    window.history.pushState(null, '', '#housing');
  }, [resetSubpages]);

  const handleOpenHHS = useCallback(() => {
    resetSubpages();
    setHhsPageActive(true);
    setActiveMobileTab('home');
    window.history.pushState(null, '', '#hhs');
  }, [resetSubpages]);

  const handleOpenBusiness = useCallback(() => {
    resetSubpages();
    setBusinessPageActive(true);
    setActiveMobileTab('home');
    window.history.pushState(null, '', '#business');
  }, [resetSubpages]);

  const handleOpenGovernment = useCallback(() => {
    resetSubpages();
    setGovernmentPageActive(true);
    setActiveMobileTab('home');
    window.history.pushState(null, '', '#government-hub');
  }, [resetSubpages]);

  const handleOpenAlerts = useCallback(() => {
    resetSubpages();
    setAlertsPageActive(true);
    setActiveMobileTab('home');
    window.history.pushState(null, '', '#alerts');
  }, [resetSubpages]);

  const handleOpenTransit = useCallback(() => {
    resetSubpages();
    setTransitPageActive(true);
    setActiveMobileTab('home');
    window.history.pushState(null, '', '#transit');
  }, [resetSubpages]);

  const handleOpenParksRec = useCallback(() => {
    resetSubpages();
    setParksRecPageActive(true);
    setActiveMobileTab('home');
    window.history.pushState(null, '', '#parks-rec');
  }, [resetSubpages]);

  const handleOpenVoting = useCallback(() => {
    resetSubpages();
    setVotingPageActive(true);
    setActiveMobileTab('home');
    window.history.pushState(null, '', '#voting');
  }, [resetSubpages]);

  const handleOpenNewsEvents = useCallback(
    (tab: 'all' | 'news' | 'events' = 'all') => {
      resetSubpages();
      setNewsEventsInitialTab(tab);
      setActiveNewsArticleId(null);
      setNewsEventsPageActive(true);
      setActiveMobileTab('home');
      window.history.pushState(null, '', '#news-events');
    },
    [resetSubpages],
  );

  const handleOpenNewsArticle = useCallback(
    (articleId: string | null) => {
      resetSubpages();
      setNewsEventsInitialTab('news');
      setActiveNewsArticleId(articleId);
      setNewsEventsPageActive(true);
      setActiveMobileTab('home');
      const nextHash = articleId
        ? `#news-events/${encodeURIComponent(articleId)}`
        : '#news-events';
      window.history.pushState(null, '', nextHash);
    },
    [resetSubpages],
  );

  const handleSelectService = useCallback((service: CountyService | null) => {
    setSelectedService(service);
    if (service) {
      window.history.pushState(null, '', `#service/${encodeURIComponent(service.id)}`);
    } else if (window.location.hash.startsWith('#service/')) {
      window.history.replaceState(null, '', '#services');
    }
  }, []);

  const handleNavigate = useCallback(
    (hash: string) => {
      setMobileMenuOpen(false);
      if (hash.startsWith('#service/')) {
        const svcMatch = hash.match(/^#service\/(.+)$/);
        if (svcMatch) {
          const svcId = decodeURIComponent(svcMatch[1]);
          const found = cmsStore.services.find((s) => s.id === svcId);
          if (found) {
            handleSelectService(found);
            return;
          }
        }
      }
      if (hash === '#search' || hash.startsWith('#search?')) {
        resetSubpages();
        const parsed = parseSearchHashParams(hash);
        setSearchInitialQuery(parsed.query);
        setSearchInitialType(parsed.type);
        setSearchPageActive(true);
        setActiveMobileTab('home');
        window.history.pushState(null, '', hash);
        return;
      }
      if (hash === '#staff-cms') {
        resetSubpages();
        setStaffCmsActive(true);
        setActiveMobileTab('home');
        window.history.pushState(null, '', '#staff-cms');
        return;
      }
      if (hash === '#mc311') {
        resetSubpages();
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
      if (hash === '#business') {
        handleOpenBusiness();
        return;
      }
      if (hash === '#government-hub') {
        handleOpenGovernment();
        return;
      }
      if (hash === '#alerts') {
        handleOpenAlerts();
        return;
      }
      if (hash === '#transit') {
        handleOpenTransit();
        return;
      }
      if (hash === '#parks-rec') {
        handleOpenParksRec();
        return;
      }
      if (hash === '#voting') {
        handleOpenVoting();
        return;
      }
      if (hash === '#news-events') {
        handleOpenNewsEvents('all');
        return;
      }
      if (hash.startsWith('#news-events/')) {
        const articleMatch = hash.match(/^#news-events\/(.+)$/);
        handleOpenNewsArticle(articleMatch ? decodeURIComponent(articleMatch[1]) : null);
        return;
      }

      const id = hash.replace('#', '');
      const wasSubpage =
        activeDepartmentId !== null ||
        mc311PageActive ||
        housingPageActive ||
        hhsPageActive ||
        newsEventsPageActive ||
        businessPageActive ||
        governmentPageActive ||
        alertsPageActive ||
        transitPageActive ||
        parksRecPageActive ||
        votingPageActive ||
        staffCmsActive ||
        searchPageActive;
      if (wasSubpage) {
        resetSubpages();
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
      cmsStore.services,
      prefs.reducedMotion,
      activeDepartmentId,
      mc311PageActive,
      housingPageActive,
      hhsPageActive,
      newsEventsPageActive,
      businessPageActive,
      governmentPageActive,
      alertsPageActive,
      transitPageActive,
      parksRecPageActive,
      votingPageActive,
      staffCmsActive,
      searchPageActive,
      resetSubpages,
      handleSelectService,
      handleOpenHousing,
      handleOpenHHS,
      handleOpenBusiness,
      handleOpenGovernment,
      handleOpenAlerts,
      handleOpenTransit,
      handleOpenParksRec,
      handleOpenVoting,
      handleOpenNewsEvents,
      handleOpenNewsArticle,
    ],
  );

  const handleOpenMC311 = useCallback(
    (topic?: string) => {
      resetSubpages();
      setMc311Topic(topic);
      setMc311Draft(undefined);
      setMc311PageActive(true);
      setActiveMobileTab('mc311');
      window.history.pushState(null, '', '#mc311');
    },
    [resetSubpages],
  );

  const handlePrefillMC311 = useCallback(
    (draft: MC311PrefillDraft) => {
      resetSubpages();
      setMc311Topic(draft.topic);
      setMc311Draft(draft);
      setMc311PageActive(true);
      setActiveMobileTab('mc311');
      window.history.pushState(null, '', '#mc311');
    },
    [resetSubpages],
  );

  const handleResolveLegacyPath = useCallback(
    (rawPath: string) => {
      const normalized = (rawPath.startsWith('/') ? rawPath : `/${rawPath}`)
        .replace(/\/+$/, '')
        .toLowerCase();
      const match = activeRedirects.find(
        (r) => r.legacyPath.replace(/\/+$/, '').toLowerCase() === normalized,
      );
      if (match) {
        setRedirectNotice({
          fromPath: match.legacyPath,
          toRoute: match.targetRoute,
          note: match.note,
        });
        handleNavigate(match.targetRoute);
      } else {
        const keyword = normalized.split('/').filter(Boolean).pop()?.replace(/[-_]+/g, ' ') || '';
        setRedirectNotice({
          fromPath: normalized,
          toRoute: keyword ? `#search?q=${encodeURIComponent(keyword)}` : '#search',
          note: 'No exact 301 rule found — showing matching county pages in Full Search.',
        });
        handleNavigate(keyword ? `#search?q=${encodeURIComponent(keyword)}` : '#search');
      }
    },
    [activeRedirects, handleNavigate],
  );

  // Auto-resolve incoming legacy Drupal pathnames or #legacy/<path> links on load
  useEffect(() => {
    const hash = window.location.hash;
    if (hash.startsWith('#legacy/')) {
      const legacyPath = `/${hash.slice('#legacy/'.length)}`;
      handleResolveLegacyPath(legacyPath);
      return;
    }
    const pathname = window.location.pathname;
    if (pathname && pathname !== '/' && !pathname.startsWith('/api/')) {
      const normalized = pathname.replace(/\/+$/, '').toLowerCase();
      const match = activeRedirects.find(
        (r) => r.legacyPath.replace(/\/+$/, '').toLowerCase() === normalized,
      );
      if (match) {
        window.history.replaceState(null, '', `/${match.targetRoute}`);
        setRedirectNotice({
          fromPath: match.legacyPath,
          toRoute: match.targetRoute,
          note: match.note,
        });
        handleNavigate(match.targetRoute);
      }
    }
  }, [activeRedirects, handleNavigate, handleResolveLegacyPath]);

  const activeRoute: ActiveNavKey = mc311PageActive
    ? 'mc311'
    : searchPageActive
      ? 'search'
      : businessPageActive
        ? 'business'
        : governmentPageActive
          ? 'government'
          : newsEventsPageActive
            ? 'news-events'
            : activeDepartmentId
              ? 'departments'
              : housingPageActive
                ? 'housing'
                : hhsPageActive
                  ? 'hhs'
                  : 'home';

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

  const visibleAlerts = cmsStore.alerts.filter((a) => previewDrafts || isPublished(a));
  const visibleNews = cmsStore.news.filter((n) => previewDrafts || isPublished(n));
  const visibleEvents = cmsStore.events.filter((e) => previewDrafts || isPublished(e));
  const visibleServices = cmsStore.services.filter((s) => previewDrafts || isPublished(s));
  const visibleDocuments = cmsStore.documents.filter((d) => previewDrafts || isPublished(d));
  const visibleDepartments = cmsStore.departments;

  // Open direct shareable #service/<id> links on initial load or hash navigation
  useEffect(() => {
    const syncServiceFromHash = () => {
      const match = window.location.hash.match(/^#service\/(.+)$/);
      if (!match) return;
      const svcId = decodeURIComponent(match[1]);
      const found = visibleServices.find((s) => s.id === svcId);
      if (found) {
        setSelectedService(found);
      }
    };
    syncServiceFromHash();
    window.addEventListener('hashchange', syncServiceFromHash);
    return () => window.removeEventListener('hashchange', syncServiceFromHash);
  }, [visibleServices]);

  const currentPageMeta = useMemo(() => {
    if (staffCmsActive) {
      return { key: 'staff-cms', label: 'Staff Content Studio', title: 'Staff Content Studio | Montgomery County, MD' };
    }
    if (searchPageActive) {
      const label = searchInitialType === 'document' ? 'Documents & PDFs' : 'Search & Directory';
      return { key: `search:${searchInitialType}`, label, title: `${label} | Montgomery County, MD` };
    }
    if (alertsPageActive) {
      return { key: 'alerts', label: 'County Status & Emergency Alerts', title: 'County Status & Emergency Alerts | Montgomery County, MD' };
    }
    if (transitPageActive) {
      return { key: 'transit', label: 'Transit, Ride On & Roads', title: 'Transit, Ride On & Roads | Montgomery County, MD' };
    }
    if (parksRecPageActive) {
      return { key: 'parks-rec', label: 'Libraries, Parks & Recreation', title: 'Libraries, Parks & Recreation | Montgomery County, MD' };
    }
    if (votingPageActive) {
      return { key: 'voting', label: 'Elections & Voting', title: 'Elections & Voting | Montgomery County, MD' };
    }
    if (mc311PageActive) {
      return { key: 'mc311', label: 'MC311 Customer Service Center', title: 'MC311 Service Center | Montgomery County, MD' };
    }
    if (housingPageActive) {
      return { key: 'housing', label: 'Housing & Rent Support', title: 'Housing & Rent Support | Montgomery County, MD' };
    }
    if (hhsPageActive) {
      return { key: 'hhs', label: 'Health & Human Services', title: 'Food, Health & Bills (HHS) | Montgomery County, MD' };
    }
    if (businessPageActive) {
      return { key: 'business', label: 'Businesses, Jobs & Bids', title: 'Businesses, Jobs & Bids | Montgomery County, MD' };
    }
    if (governmentPageActive) {
      return { key: 'government', label: 'Government & Council', title: 'Government & Transparency | Montgomery County, MD' };
    }
    if (newsEventsPageActive) {
      const article = activeNewsArticleId
        ? visibleNews.find((item) => item.id === activeNewsArticleId)
        : null;
      if (article) {
        return {
          key: `news:${article.id}`,
          label: article.title,
          title: `${article.title} | News & Events | Montgomery County, MD`,
        };
      }
      return { key: 'news-events', label: 'News & Events', title: 'News & Events | Montgomery County, MD' };
    }
    if (activeDepartmentId) {
      const dept = visibleDepartments.find((d) => d.id === activeDepartmentId);
      if (dept) {
        return {
          key: `dept:${dept.id}`,
          label: dept.name,
          title: `${dept.name} | Montgomery County, MD`,
        };
      }
    }
    return {
      key: 'home',
      label: 'Resident Portal Home',
      title: 'Montgomery County, Maryland — Resident Portal',
    };
  }, [
    staffCmsActive,
    searchPageActive,
    searchInitialType,
    alertsPageActive,
    transitPageActive,
    parksRecPageActive,
    votingPageActive,
    mc311PageActive,
    housingPageActive,
    hhsPageActive,
    businessPageActive,
    governmentPageActive,
    newsEventsPageActive,
    activeNewsArticleId,
    activeDepartmentId,
    visibleNews,
    visibleDepartments,
  ]);

  useEffect(() => {
    document.title = currentPageMeta.title;
  }, [currentPageMeta.title]);

  const ragChunks = useMemo(
    () =>
      buildCountyRagChunks({
        alerts: cmsStore.alerts.filter((a) => isPublished(a)),
        services: cmsStore.services.filter((s) => isPublished(s)),
        departments: cmsStore.departments,
        news: cmsStore.news.filter((n) => isPublished(n)),
        events: cmsStore.events.filter((e) => isPublished(e)),
        documents: cmsStore.documents.filter((d) => isPublished(d)),
      }),
    [cmsStore],
  );

  const activeAlerts = visibleAlerts.filter((a) => !dismissedAlertIds.includes(a.id));

  return (
    <div className="min-h-screen surface-canvas text-primary-ink flex flex-col">
      {/* Skip to main content for keyboard and screen reader users */}
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[60] btn-civic-primary px-4 py-2.5 rounded-lg text-sm font-semibold shadow-lg"
      >
        {t.skipToContent}
      </a>

      <TopNav
        t={t}
        activeRoute={activeRoute}
        onOpenMC311={handleOpenMC311}
        onNavigate={handleNavigate}
      />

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

      {/* Draft Preview Mode Bar (shown only when enabled from Staff Content Studio) */}
      {previewDrafts && !staffCmsActive && (
        <div
          role="region"
          aria-label="Draft preview notice"
          className="surface-subtle border-b border-hairline"
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2 flex flex-wrap items-center justify-between gap-2 text-xs font-medium text-primary-ink">
            <span>Staging preview active: showing unpublished drafts alongside published content.</span>
            <button
              type="button"
              onClick={() => handleNavigate('#staff-cms')}
              className="underline font-semibold accent-text cursor-pointer"
            >
              Return to Staff Content Studio
            </button>
          </div>
        </div>
      )}

      {/* Legacy 301 Redirect Confirmation Banner */}
      {redirectNotice && !staffCmsActive && (
        <div
          role="status"
          aria-live="polite"
          className="surface-subtle border-b border-hairline"
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2 flex items-center justify-between gap-3 text-xs text-primary-ink">
            <p className="leading-snug">
              <strong>Redirected (301):</strong> Legacy link{' '}
              <code className="font-mono">{redirectNotice.fromPath}</code> moved here
              {redirectNotice.note ? ` — ${redirectNotice.note}` : ''}.
            </p>
            <button
              type="button"
              aria-label="Dismiss redirect notice"
              onClick={() => setRedirectNotice(null)}
              className="min-w-[32px] min-h-[32px] rounded-md flex items-center justify-center text-muted-ink hover:text-primary-ink cursor-pointer shrink-0"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      )}

      <main id="main-content" tabIndex={-1} className="flex-1 focus:outline-none">
        {staffCmsActive ? (
          <StaffCMSPage
            store={cmsStore}
            defaults={DEFAULT_CMS_STORE}
            persistedCount={persistedCount}
            persistedIds={persistedIds}
            activeRedirects={activeRedirects}
            previewDrafts={previewDrafts}
            isSyncing={cmsSyncing}
            syncError={cmsSyncError}
            onTogglePreviewDrafts={setPreviewDrafts}
            onRefreshFromCloud={refreshCMSFromCloud}
            onTestLegacyPath={handleResolveLegacyPath}
            onGoHome={() => handleNavigate('#top')}
          />
        ) : searchPageActive ? (
          <SearchPage
            key={`${searchInitialQuery}::${searchInitialType}`}
            initialQuery={searchInitialQuery}
            initialType={searchInitialType}
            services={visibleServices}
            departments={visibleDepartments}
            news={visibleNews}
            events={visibleEvents}
            alerts={visibleAlerts}
            documents={visibleDocuments}
            savedServiceIds={savedServiceIds}
            onToggleSaveService={handleToggleSaveService}
            onSelectService={handleSelectService}
            onOpenDepartment={handleSelectDepartment}
            onNavigate={handleNavigate}
            onOpenMC311={handleOpenMC311}
            onGoHome={() => handleNavigate('#top')}
          />
        ) : businessPageActive ? (
          <BusinessPage
            services={visibleServices}
            onGoHome={() => handleNavigate('#top')}
            onSelectService={handleSelectService}
            onOpenDepartment={handleSelectDepartment}
            onOpenMC311={handleOpenMC311}
          />
        ) : governmentPageActive ? (
          <GovernmentPage
            onGoHome={() => handleNavigate('#top')}
            onOpenDepartment={handleSelectDepartment}
            onOpenMC311={handleOpenMC311}
            onOpenNewsEvents={handleOpenNewsEvents}
          />
        ) : hhsPageActive ? (
          <HHSPage
            onGoHome={() => handleNavigate('#top')}
            onOpenMC311={handleOpenMC311}
            onOpenDepartment={handleSelectDepartment}
            onOpenHousing={handleOpenHousing}
          />
        ) : newsEventsPageActive ? (
          <NewsEventsPage
            news={visibleNews}
            events={visibleEvents}
            initialTab={newsEventsInitialTab}
            activeArticleId={activeNewsArticleId}
            onSelectArticle={handleOpenNewsArticle}
            onGoHome={() => handleNavigate('#top')}
          />
        ) : alertsPageActive ? (
          <AlertsStatusPage
            alerts={visibleAlerts}
            onGoHome={() => handleNavigate('#top')}
            onNavigate={handleNavigate}
            onOpenDepartment={handleSelectDepartment}
            onOpenMC311={handleOpenMC311}
          />
        ) : transitPageActive ? (
          <TransitHubPage
            services={visibleServices}
            onGoHome={() => handleNavigate('#top')}
            onSelectService={handleSelectService}
            onOpenDepartment={handleSelectDepartment}
            onOpenMC311={handleOpenMC311}
          />
        ) : parksRecPageActive ? (
          <ParksLibrariesPage
            services={visibleServices}
            events={visibleEvents}
            onGoHome={() => handleNavigate('#top')}
            onSelectService={handleSelectService}
            onOpenDepartment={handleSelectDepartment}
            onOpenMC311={handleOpenMC311}
            onOpenNewsEvents={handleOpenNewsEvents}
          />
        ) : votingPageActive ? (
          <VotingHubPage
            onGoHome={() => handleNavigate('#top')}
            onOpenDepartment={handleSelectDepartment}
            onOpenMC311={handleOpenMC311}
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
            initialDraft={mc311Draft}
            requests={mc311Requests}
            onSubmitRequest={handleSubmitMC311}
            onDeleteRequest={handleDeleteMC311}
            onGoHome={() => handleNavigate('#top')}
            onOpenDepartment={handleSelectDepartment}
            onSelectService={handleSelectService}
            onNavigate={handleNavigate}
          />
        ) : activeDepartmentId ? (
          (() => {
            const dept = visibleDepartments.find((d) => d.id === activeDepartmentId);
            if (!dept) return null;
            return (
              <DepartmentPage
                department={dept}
                allDepartments={visibleDepartments}
                services={visibleServices}
                onBackToDirectory={() => handleNavigate('#departments')}
                onGoHome={() => handleNavigate('#top')}
                onSelectDepartment={handleSelectDepartment}
                onSelectService={handleSelectService}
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
              services={visibleServices}
              departments={visibleDepartments}
              news={visibleNews}
              events={visibleEvents}
              onSelectService={handleSelectService}
              onSelectDepartment={handleSelectDepartment}
              onNavigate={handleNavigate}
              onOpenMC311={handleOpenMC311}
            />

            {/* Consolidated 8-Hub Quick Access Strip (Single Source of Truth to Dedicated Hubs) */}
            <section
              aria-label="Key county hubs"
              className="surface-subtle border-b border-hairline py-6"
            >
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                {[
                  {
                    label: t.hubHhsTitle,
                    meta: t.hubHhsMeta,
                    onClick: handleOpenHHS,
                  },
                  {
                    label: t.hubHousingTitle,
                    meta: t.hubHousingMeta,
                    onClick: handleOpenHousing,
                  },
                  {
                    label: 'Transit, Ride On & Roads',
                    meta: 'Bus fares · Parking · Potholes',
                    onClick: handleOpenTransit,
                  },
                  {
                    label: 'Libraries, Parks & Rec',
                    meta: '21 branches · Pools · Permits',
                    onClick: handleOpenParksRec,
                  },
                  {
                    label: t.hubBusinessTitle,
                    meta: t.hubBusinessMeta,
                    onClick: handleOpenBusiness,
                  },
                  {
                    label: 'County Status & Alerts',
                    meta: 'Operating status · Alert Montgomery',
                    onClick: handleOpenAlerts,
                  },
                  {
                    label: 'Elections & Voting',
                    meta: 'Register · Mail-in · Drop boxes',
                    onClick: handleOpenVoting,
                  },
                  {
                    label: t.hubGovTitle,
                    meta: t.hubGovMeta,
                    onClick: handleOpenGovernment,
                  },
                ].map((hub) => (
                  <button
                    key={hub.label}
                    type="button"
                    onClick={hub.onClick}
                    className="text-left surface-card hover:border-[var(--border-strong)] border border-hairline rounded-xl px-4 py-3.5 transition-colors cursor-pointer"
                  >
                    <p className="text-sm font-semibold text-primary-ink">{hub.label}</p>
                    <p className="text-xs text-muted-ink mt-0.5">{hub.meta}</p>
                  </button>
                ))}
              </div>
            </section>

            <ServicesSection
              t={t}
              services={visibleServices}
              savedIds={savedServiceIds}
              showSavedOnly={showSavedOnly}
              onToggleShowSavedOnly={setShowSavedOnly}
              onToggleSave={handleToggleSaveService}
              onSelectService={handleSelectService}
            />

            <ScheduleLookup
              t={t}
              savedReminderZip={reminderZip}
              onToggleReminder={handleToggleReminderZip}
              onOpenMC311={handleOpenMC311}
            />

            <DepartmentsSection
              t={t}
              departments={visibleDepartments}
              onSelectDepartment={handleSelectDepartment}
            />

            <NewsAndEvents
              t={t}
              news={visibleNews}
              events={visibleEvents}
              onViewAll={handleOpenNewsEvents}
              onOpenArticle={handleOpenNewsArticle}
            />
          </>
        )}
      </main>

      {!staffCmsActive && (
        <PageFeedbackBar
          pageKey={currentPageMeta.key}
          pageLabel={currentPageMeta.label}
          t={t}
          onOpenMC311={handleOpenMC311}
        />
      )}

      <Footer
        t={t}
        onNavigate={handleNavigate}
        onOpenMC311={handleOpenMC311}
        onOpenDepartment={handleSelectDepartment}
        onOpenPolicy={setActivePolicy}
      />

      <CivicPolicyModal
        policy={activePolicy}
        onClose={() => setActivePolicy(null)}
        onOpenMC311={handleOpenMC311}
        onNavigate={handleNavigate}
      />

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
          className="no-print md:hidden fixed inset-0 z-50 flex items-end bg-black/55 backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
          aria-label="More county sections and display settings"
          onClick={() => setMobileMenuOpen(false)}
        >
          <div
            className="sheet-enter w-full max-h-[88vh] overflow-y-auto surface-card border-t border-hairline rounded-t-2xl p-5 pb-8 space-y-5"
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
                { label: t.footerFullSearch, href: '#search' },
                { label: t.footerDocuments, href: '#search?type=document' },
                { label: t.hubHhsTitle, href: '#hhs' },
                { label: t.hubHousingTitle, href: '#housing' },
                { label: 'Transit, Ride On & Roads', href: '#transit' },
                { label: 'Libraries, Parks & Recreation', href: '#parks-rec' },
                { label: t.hubBusinessTitle, href: '#business' },
                { label: 'County Status & Emergency Alerts', href: '#alerts' },
                { label: 'Elections & Voting', href: '#voting' },
                { label: t.navDepartments, href: '#departments' },
                { label: t.navNews, href: '#news-events' },
                { label: t.navGovernment, href: '#government-hub' },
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
        onClose={() => handleSelectService(null)}
        onToggleSave={handleToggleSaveService}
        onStartMC311={(topic) => handleOpenMC311(topic)}
        onOpenDepartment={handleSelectDepartment}
      />

      {!staffCmsActive && (
        <CountyAssistant
          ragChunks={ragChunks}
          onNavigate={handleNavigate}
          onPrefillMC311={handlePrefillMC311}
        />
      )}
    </div>
  );
}

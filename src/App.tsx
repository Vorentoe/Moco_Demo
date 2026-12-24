import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Bell,
  Briefcase,
  Bus,
  HeartHandshake,
  House,
  Info,
  Landmark,
  Trees,
  Vote,
  X,
} from 'lucide-react';
import {
  COUNTY_ALERTS,
  COUNTY_EVENTS,
  COUNTY_SERVICES,
  NEWS_ITEMS,
} from './data/countyData';
import { isUpcomingEvent } from './utils/upcomingEvents';
import { ALL_DEPARTMENTS } from './data/departmentDetails';
import { TRANSLATIONS } from './data/translations';
import type { AccessibilityPrefs, CountyAlert, CountyService } from './types/county';
import {
  buildDefaultCMSStore,
  createStarterPageBlock,
  DEFAULT_LEGACY_REDIRECTS,
  isPublished,
  type CMSContentStore,
  type CMSHubMedia,
  type CMSPageBlock,
  type CMSPageBlockSlot,
  type CMSPageBlockType,
  type CMSPageHeroOverride,
  type CMSPageLayout,
  type CMSRedirectRecord,
  type WorkflowStatus,
} from './types/cms';
import { useFirebase } from './components/FirebaseProvider';
import {
  deletePageLayoutFromDatabase,
  loadPortalCMSContent,
  loadPublicActiveRedirects,
  savePageLayoutToDatabase,
} from './services/cmsData';
import { getReadableErrorMessage } from './lib/firebase';
import { parseSectionRoute, type PageSection } from './lib/useLandOnSection';
import {
  HOME_ROUTE,
  isPagePath,
  locationToRoute,
  NOT_FOUND_ROUTE,
  routeToPath,
  toRoute,
} from './lib/routes';
import { HOLIDAY_PAGE, REPORT_PAGE, RESIDENT_COLLECTIONS, RESIDENT_PAGES } from './data/residentPages';
import { buildAllEditablePages, type EditablePortalPage } from './lib/portalPages';
import { WixPageEditorBar, type WixViewportMode } from './components/WixPageEditorBar';
import { WixInspectorPanel, type WixInspectorTab } from './components/WixInspectorPanel';
import { CMSPageBlocksRenderer } from './components/CMSPageBlocksRenderer';
import { TopNav, type ActiveNavKey } from './components/TopNav';
import { AccessibilityStrip } from './components/AccessibilityStrip';
import { HeroSearch } from './components/HeroSearch';
import { ResidentTools } from './components/ResidentTools';
import { ServicesSection } from './components/ServicesSection';
import { ScheduleLookup } from './components/ScheduleLookup';
import { WeatherAlertBanner } from './components/WeatherAlertBanner';
import { useWeatherAlerts } from './services/useWeatherAlerts';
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
import { MobileNavSheet } from './components/MobileNavSheet';
import { Footer } from './components/Footer';
import { CountyAssistant } from './components/CountyAssistant';
import { SearchPage } from './components/SearchPage';
import { translateToolText } from './data/toolTranslations';
import { HolidaysPage } from './components/HolidaysPage';
import { ReportProblemPage } from './components/ReportProblemPage';
import { ResidentCollectionView, ResidentPageView } from './components/ResidentPageView';
import { NotFoundPage } from './components/NotFoundPage';
import { CivicPolicyModal, type CivicPolicyType } from './components/CivicPolicyModal';
import { PageHelpBar } from './components/PageHelpBar';
import { PICKUP_NOTICE_ID, pickupNotice } from './utils/pickupNotice';
import { buildCountyRagChunks } from './utils/countyKnowledgeBuilder';
import type { SearchResultType } from './utils/portalSearchIndex';
import { oldSiteUrl } from './data/oldSiteLinks';

function isUnknownDepartment(route: string): boolean {
  return (
    route.startsWith('#department/') &&
    !ALL_DEPARTMENTS.some((d) => d.id === route.slice('#department/'.length))
  );
}

const VALID_SEARCH_TYPES = new Set<SearchResultType | 'all'>([
  'all',
  'service',
  'document',
  'hub',
  'department',
  'news',
  'event',
  'alert',
  'mc311',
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
  hubMedia: new Set<string>(),
  pageLayouts: new Set<string>(),
};

export default function App() {
  const { authReady, user, staffProfile, isAdmin, isStaff, staffLoading } = useFirebase();
  const [initialRoute] = useState(() => locationToRoute(window.location));
  /** The route on screen, so repeated events for the same address do nothing. */
  const routeRef = useRef(initialRoute);
  const [prefs, setPrefs] = useState<AccessibilityPrefs>(() =>
    readStorage('moco_prefs_v1', DEFAULT_PREFS),
  );
  const [savedServiceIds, setSavedServiceIds] = useState<string[]>(() =>
    readStorage('moco_saved_services_v1', []),
  );

  const [dismissedAlertIds, setDismissedAlertIds] = useState<string[]>([]);
  const weather = useWeatherAlerts();
  const [selectedService, setSelectedService] = useState<CountyService | null>(null);
  const [mc311Topic, setMc311Topic] = useState<string | undefined>(undefined);
  const [mc311DepartmentId, setMc311DepartmentId] = useState<string | undefined>(undefined);
  const [showSavedOnly, setShowSavedOnly] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [guideOpen, setGuideOpen] = useState(false);
  const [activeMobileTab, setActiveMobileTab] = useState('home');
  const [mc311PageActive, setMc311PageActive] = useState<boolean>(
    () => initialRoute === '#mc311',
  );
  const [housingPageActive, setHousingPageActive] = useState<boolean>(
    () =>
      initialRoute === '#housing' ||
      parseSectionRoute(initialRoute)?.page === 'housing',
  );
  const [hhsPageActive, setHhsPageActive] = useState<boolean>(
    () =>
      initialRoute === '#hhs' || parseSectionRoute(initialRoute)?.page === 'hhs',
  );
  const [pageSection, setPageSection] = useState<PageSection | null>(
    () => parseSectionRoute(initialRoute)?.section ?? null,
  );
  const [newsEventsPageActive, setNewsEventsPageActive] = useState<boolean>(
    () => initialRoute === '#news-events' || initialRoute.startsWith('#news-events/'),
  );
  const [activeNewsArticleId, setActiveNewsArticleId] = useState<string | null>(() => {
    const match = initialRoute.match(/^#news-events\/(.+)$/);
    return match ? decodeURIComponent(match[1]) : null;
  });
  const [businessPageActive, setBusinessPageActive] = useState<boolean>(
    () => initialRoute === '#business',
  );
  const [governmentPageActive, setGovernmentPageActive] = useState<boolean>(
    () => initialRoute === '#government-hub',
  );
  const [alertsPageActive, setAlertsPageActive] = useState<boolean>(
    () => initialRoute === '#alerts',
  );
  const [transitPageActive, setTransitPageActive] = useState<boolean>(
    () => initialRoute === '#transit',
  );
  const [parksRecPageActive, setParksRecPageActive] = useState<boolean>(
    () => initialRoute === '#parks-rec',
  );
  const [votingPageActive, setVotingPageActive] = useState<boolean>(
    () => initialRoute === '#voting',
  );
  const [staffCmsActive, setStaffCmsActive] = useState<boolean>(
    () => initialRoute === '#staff-cms',
  );
  const [searchPageActive, setSearchPageActive] = useState<boolean>(() =>
    initialRoute.startsWith('#search'),
  );
  const [searchInitialQuery, setSearchInitialQuery] = useState<string>(
    () => parseSearchHashParams(initialRoute).query,
  );
  const [searchInitialType, setSearchInitialType] = useState<SearchResultType | 'all'>(
    () => parseSearchHashParams(initialRoute).type,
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
  /** Address of the resident page on screen, such as `/ride-on/routes/1`. */
  const [residentPath, setResidentPath] = useState<string | null>(() =>
    initialRoute.startsWith('#/') ? initialRoute.slice(1) : null,
  );
  const [notFound, setNotFound] = useState<boolean>(
    () => initialRoute === NOT_FOUND_ROUTE || isUnknownDepartment(initialRoute),
  );
  const [activeDepartmentId, setActiveDepartmentId] = useState<string | null>(() => {
    const match = initialRoute.match(/^#department\/([a-z0-9-]+)$/i);
    if (match && ALL_DEPARTMENTS.some((d) => d.id === match[1])) {
      return match[1];
    }
    return null;
  });

  // Universal Wix-like Live Page Builder state (all 39 pages)
  const [wixEditMode, setWixEditMode] = useState<boolean>(false);
  const [wixViewport, setWixViewport] = useState<WixViewportMode>('desktop');
  const [wixDraft, setWixDraft] = useState<CMSPageLayout | null>(null);
  const [wixDirty, setWixDirty] = useState<boolean>(false);
  const [wixSelectedBlockId, setWixSelectedBlockId] = useState<string | null>(null);
  const [wixInspectorTab, setWixInspectorTab] = useState<WixInspectorTab>('hero');
  const [wixAddModalSlot, setWixAddModalSlot] = useState<CMSPageBlockSlot | null>(null);
  const [wixBusy, setWixBusy] = useState<boolean>(false);
  const [wixStatusMsg, setWixStatusMsg] = useState<string | null>(null);
  const [wixErrorMsg, setWixErrorMsg] = useState<string | null>(null);

  const t = TRANSLATIONS[prefs.language];

  // Sync all page routes with browser back/forward
  useEffect(() => {
    const clearPages = () => {
      setMc311PageActive(false);
      setHousingPageActive(false);
      setHhsPageActive(false);
      setPageSection(null);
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
      setResidentPath(null);
      setNotFound(false);
      setSelectedService(null);
    };
    // Swaps an old `/#housing` address for `/housing` without adding a history step.
    const showAddress = (route: string) => {
      const { pathname, search, hash } = window.location;
      if (route !== NOT_FOUND_ROUTE && routeToPath(route) !== pathname + search + hash) {
        window.history.replaceState(null, '', routeToPath(route));
      }
    };
    showAddress(routeRef.current);
    const onAddressChange = () => {
      const h = locationToRoute(window.location);
      showAddress(h);
      // In-page links, such as "skip to content", also land here. Leave the page alone.
      if (h === routeRef.current) return;
      routeRef.current = h;
      if (h.startsWith('#/')) {
        clearPages();
        setResidentPath(h.slice(1));
        setActiveMobileTab('home');
        return;
      }
      if (h === NOT_FOUND_ROUTE || isUnknownDepartment(h)) {
        clearPages();
        setNotFound(true);
        setActiveMobileTab('home');
        return;
      }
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
        setMc311Topic(undefined);
        setMc311DepartmentId(undefined);
        setMc311PageActive(true);
        setActiveMobileTab('mc311');
        return;
      }
      const sectionRoute = parseSectionRoute(h);
      if (sectionRoute) {
        clearPages();
        if (sectionRoute.page === 'housing') setHousingPageActive(true);
        else setHhsPageActive(true);
        setPageSection(sectionRoute.section);
        setActiveMobileTab('home');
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
    // Fires for back, forward and links to a hash.
    window.addEventListener('popstate', onAddressChange);
    return () => window.removeEventListener('popstate', onAddressChange);
  }, []);

  // A direct link to a home page section, such as `/#schedule`, scrolls there once it is on screen.
  useEffect(() => {
    if (window.location.pathname !== '/' || initialRoute === HOME_ROUTE) return;
    const target = document.getElementById(initialRoute.slice(1));
    if (!target) return;
    const timer = window.setTimeout(() => target.scrollIntoView({ block: 'start' }), 100);
    return () => window.clearTimeout(timer);
  }, [initialRoute]);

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
      // An earlier version saved practice requests, with addresses, contact details and photos.
      window.localStorage.removeItem('moco_mc311_requests_v1');
      // Page feedback notes were also kept here and never reached anyone.
      window.localStorage.removeItem('moco_page_feedback_v1');
    } catch {
      // Storage may be blocked
    }
  }, []);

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
    if (!isStaff && wixEditMode) {
      setWixEditMode(false);
    }
  }, [isStaff, previewDrafts, wixEditMode]);

  const handleUpdatePrefs = useCallback((patch: Partial<AccessibilityPrefs>) => {
    setPrefs((prev) => ({ ...prev, ...patch }));
  }, []);

  const resetSubpages = useCallback(() => {
    setMobileMenuOpen(false);
    setSelectedService(null);
    setMc311PageActive(false);
    setHousingPageActive(false);
    setHhsPageActive(false);
    setPageSection(null);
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
    setResidentPath(null);
    setNotFound(false);
  }, []);

  const pushRoute = useCallback((route: string) => {
    routeRef.current = route;
    window.history.pushState(null, '', routeToPath(route));
  }, []);

  const replaceRoute = useCallback((route: string) => {
    routeRef.current = route;
    window.history.replaceState(null, '', routeToPath(route));
  }, []);

  const handleSelectDepartment = useCallback(
    (id: string) => {
      resetSubpages();
      setActiveDepartmentId(id);
      setActiveMobileTab('home');
      pushRoute(`#department/${id}`);
    },
    [resetSubpages, pushRoute],
  );

  const handleOpenHousing = useCallback(() => {
    resetSubpages();
    setHousingPageActive(true);
    setActiveMobileTab('home');
    pushRoute('#housing');
  }, [resetSubpages, pushRoute]);

  const handleOpenHHS = useCallback(() => {
    resetSubpages();
    setHhsPageActive(true);
    setActiveMobileTab('home');
    pushRoute('#hhs');
  }, [resetSubpages, pushRoute]);

  const handleOpenBusiness = useCallback(() => {
    resetSubpages();
    setBusinessPageActive(true);
    setActiveMobileTab('home');
    pushRoute('#business');
  }, [resetSubpages, pushRoute]);

  const handleOpenGovernment = useCallback(() => {
    resetSubpages();
    setGovernmentPageActive(true);
    setActiveMobileTab('home');
    pushRoute('#government-hub');
  }, [resetSubpages, pushRoute]);

  const handleOpenAlerts = useCallback(() => {
    resetSubpages();
    setAlertsPageActive(true);
    setActiveMobileTab('home');
    pushRoute('#alerts');
  }, [resetSubpages, pushRoute]);

  const handleOpenTransit = useCallback(() => {
    resetSubpages();
    setTransitPageActive(true);
    setActiveMobileTab('home');
    pushRoute('#transit');
  }, [resetSubpages, pushRoute]);

  const handleOpenParksRec = useCallback(() => {
    resetSubpages();
    setParksRecPageActive(true);
    setActiveMobileTab('home');
    pushRoute('#parks-rec');
  }, [resetSubpages, pushRoute]);

  const handleOpenVoting = useCallback(() => {
    resetSubpages();
    setVotingPageActive(true);
    setActiveMobileTab('home');
    pushRoute('#voting');
  }, [resetSubpages, pushRoute]);

  const handleOpenNewsEvents = useCallback(
    (tab: 'all' | 'news' | 'events' = 'all') => {
      resetSubpages();
      setNewsEventsInitialTab(tab);
      setActiveNewsArticleId(null);
      setNewsEventsPageActive(true);
      setActiveMobileTab('home');
      pushRoute('#news-events');
    },
    [resetSubpages, pushRoute],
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
      pushRoute(nextHash);
    },
    [resetSubpages, pushRoute],
  );

  /** The page behind an open service sheet, to return to when it closes. */
  const routeBehindServiceRef = useRef('#services');
  const handleSelectService = useCallback(
    (service: CountyService | null) => {
      setSelectedService(service);
      const onService = routeRef.current.startsWith('#service/');
      if (service) {
        if (!onService) routeBehindServiceRef.current = routeRef.current;
        pushRoute(`#service/${encodeURIComponent(service.id)}`);
      } else if (onService) {
        replaceRoute(routeBehindServiceRef.current);
      }
    },
    [pushRoute, replaceRoute],
  );

  const handleNavigate = useCallback(
    (target: string) => {
      const hash = toRoute(target);
      setMobileMenuOpen(false);
      if (hash.startsWith('#/') || hash === NOT_FOUND_ROUTE) {
        resetSubpages();
        setResidentPath(hash === NOT_FOUND_ROUTE ? null : hash.slice(1));
        setNotFound(hash === NOT_FOUND_ROUTE);
        setActiveMobileTab('home');
        if (hash === NOT_FOUND_ROUTE) {
          routeRef.current = hash;
          window.history.pushState(null, '', target);
        } else {
          pushRoute(hash);
        }
        return;
      }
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
        pushRoute(hash);
        return;
      }
      if (hash === '#staff-cms') {
        resetSubpages();
        setStaffCmsActive(true);
        setActiveMobileTab('home');
        pushRoute('#staff-cms');
        return;
      }
      if (hash === '#mc311') {
        resetSubpages();
        setMc311Topic(undefined);
        setMc311DepartmentId(undefined);
        setMc311PageActive(true);
        setActiveMobileTab('mc311');
        pushRoute('#mc311');
        return;
      }
      const sectionRoute = parseSectionRoute(hash);
      if (sectionRoute) {
        if (sectionRoute.page === 'housing') handleOpenHousing();
        else handleOpenHHS();
        setPageSection(sectionRoute.section);
        replaceRoute(hash);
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
      if (hash.startsWith('#department/')) {
        const deptMatch = hash.match(/^#department\/([a-z0-9-]+)$/i);
        if (deptMatch) {
          handleSelectDepartment(deptMatch[1]);
          return;
        }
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
        searchPageActive ||
        residentPath !== null ||
        notFound;
      if (wasSubpage) {
        resetSubpages();
      }
      if (hash !== routeRef.current) pushRoute(hash);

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
      residentPath,
      notFound,
      pushRoute,
      replaceRoute,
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
      handleSelectDepartment,
    ],
  );

  const handleOpenMC311 = useCallback(
    (topic?: string, departmentId?: string) => {
      resetSubpages();
      setMc311Topic(topic);
      setMc311DepartmentId(departmentId);
      setMc311PageActive(true);
      setActiveMobileTab('mc311');
      pushRoute('#mc311');
    },
    [resetSubpages, pushRoute],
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
    // The server normally redirects these; this covers rules it has not loaded yet.
    if (!isPagePath(pathname)) {
      const normalized = pathname.replace(/\/+$/, '').toLowerCase();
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
                  : transitPageActive
                    ? 'transit'
                    : parksRecPageActive
                      ? 'parks-rec'
                      : votingPageActive
                        ? 'voting'
                        : alertsPageActive
                          ? 'alerts'
                          : 'home';

  const effectiveMobileTab =
    mc311PageActive
      ? 'mc311'
      : searchPageActive
        ? 'search'
        : businessPageActive ||
            governmentPageActive ||
            newsEventsPageActive ||
            activeDepartmentId ||
            housingPageActive ||
            hhsPageActive ||
            transitPageActive ||
            parksRecPageActive ||
            votingPageActive ||
            alertsPageActive ||
            staffCmsActive ||
            residentPath !== null ||
            notFound
          ? 'more'
          : activeMobileTab;

  const handleToggleSaveService = useCallback((id: string) => {
    setSavedServiceIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  }, []);

  // The built-in pickup notice gets this week's dates, and goes away when no change is coming up.
  // Wording that staff have edited is left alone.
  const isBuiltInPickupNotice = (a: CountyAlert) =>
    a.id === PICKUP_NOTICE_ID && COUNTY_ALERTS.some((b) => b.id === a.id && b.detail === a.detail);
  const currentAlerts = useMemo(() => {
    const notice = pickupNotice(TRANSLATIONS.en, 'en');
    return cmsStore.alerts.flatMap((a) => {
      if (!isBuiltInPickupNotice(a)) return [a];
      return notice ? [{ ...a, title: notice.title, detail: notice.detail, actionText: notice.action }] : [];
    });
  }, [cmsStore.alerts]);
  const hasDatedPickupNotice = cmsStore.alerts.some(isBuiltInPickupNotice);
  const visibleAlerts = currentAlerts.filter((a) => previewDrafts || isPublished(a));
  const visibleNews = cmsStore.news.filter((n) => previewDrafts || isPublished(n));
  const visibleEvents = cmsStore.events.filter(
    (e) => previewDrafts || (isPublished(e) && isUpcomingEvent(e)),
  );
  const visibleServices = cmsStore.services.filter((s) => previewDrafts || isPublished(s));
  const visibleDocuments = cmsStore.documents.filter((d) => previewDrafts || isPublished(d));
  const visibleDepartments = cmsStore.departments;
  const visibleHubMediaById = useMemo(
    () =>
      new Map(
        cmsStore.hubMedia
          .filter((h) => previewDrafts || isPublished(h))
          .map((h) => [h.id, h]),
      ),
    [cmsStore.hubMedia, previewDrafts],
  );

  // Universal Wix-like page catalog and active page layout
  const allEditablePages = useMemo(
    () => buildAllEditablePages(visibleDepartments),
    [visibleDepartments],
  );

  const currentEditablePageId = useMemo<string | null>(() => {
    if (staffCmsActive || searchPageActive || residentPath || notFound) return null;
    if (transitPageActive) return 'transit';
    if (parksRecPageActive) return 'parks-rec';
    if (housingPageActive) return 'housing';
    if (hhsPageActive) return 'hhs';
    if (businessPageActive) return 'business';
    if (votingPageActive) return 'voting';
    if (alertsPageActive) return 'alerts';
    if (governmentPageActive) return 'government-hub';
    if (newsEventsPageActive) return 'news-events';
    if (mc311PageActive) return 'mc311';
    if (activeDepartmentId) return `dept-${activeDepartmentId}`;
    return 'home';
  }, [
    staffCmsActive,
    searchPageActive,
    residentPath,
    notFound,
    transitPageActive,
    parksRecPageActive,
    housingPageActive,
    hhsPageActive,
    businessPageActive,
    votingPageActive,
    alertsPageActive,
    governmentPageActive,
    newsEventsPageActive,
    mc311PageActive,
    activeDepartmentId,
  ]);

  const currentEditablePage = useMemo<EditablePortalPage | null>(
    () =>
      currentEditablePageId
        ? allEditablePages.find((p) => p.id === currentEditablePageId) ?? null
        : null,
    [allEditablePages, currentEditablePageId],
  );

  const canEditCurrentPage = useMemo(() => {
    if (!isStaff || !currentEditablePage) return false;
    if (isAdmin) return true;
    return (
      staffProfile?.role === 'editor' &&
      (staffProfile.departmentId === 'ALL' ||
        staffProfile.departmentId === currentEditablePage.departmentId)
    );
  }, [isStaff, isAdmin, staffProfile, currentEditablePage]);

  const buildLayoutShell = useCallback(
    (page: EditablePortalPage): CMSPageLayout => {
      const stored = cmsStore.pageLayouts.find((l) => l.id === page.id);
      if (stored) {
        return {
          ...stored,
          blocks: stored.blocks.map((b) => ({
            ...b,
            bullets: b.bullets ? [...b.bullets] : undefined,
            stats: b.stats ? b.stats.map((s) => ({ ...s })) : undefined,
            links: b.links ? b.links.map((lk) => ({ ...lk })) : undefined,
            faqs: b.faqs ? b.faqs.map((fq) => ({ ...fq })) : undefined,
          })),
        };
      }
      return {
        id: page.id,
        pageTitle: page.label,
        departmentId: page.departmentId,
        heroKicker: '',
        heroTitle: '',
        heroSubtitle: '',
        heroImageKey: '',
        heroImageUrl: '',
        heroImageAlt: '',
        heroCaption: '',
        blocks: [],
      };
    },
    [cmsStore.pageLayouts],
  );

  // Sync live Wix draft when navigating to a different page
  useEffect(() => {
    if (!currentEditablePage) {
      setWixDraft(null);
      setWixDirty(false);
      setWixSelectedBlockId(null);
      setWixAddModalSlot(null);
      return;
    }
    setWixDraft(buildLayoutShell(currentEditablePage));
    setWixDirty(false);
    setWixSelectedBlockId(null);
    setWixAddModalSlot(null);
    setWixErrorMsg(null);
  }, [currentEditablePage?.id]);

  // Refresh clean draft when cloud data refreshes and there are no unsaved edits
  useEffect(() => {
    if (!currentEditablePage || wixDirty) return;
    setWixDraft(buildLayoutShell(currentEditablePage));
  }, [cmsStore.pageLayouts, currentEditablePage, wixDirty, buildLayoutShell]);

  const activePageLayout = useMemo<CMSPageLayout | null>(() => {
    if (!currentEditablePage) return null;
    if (wixEditMode && wixDraft && wixDraft.id === currentEditablePage.id) {
      return wixDraft;
    }
    const stored = cmsStore.pageLayouts.find((l) => l.id === currentEditablePage.id);
    if (!stored) return null;
    if (previewDrafts || isPublished(stored)) return stored;
    return null;
  }, [currentEditablePage, wixEditMode, wixDraft, cmsStore.pageLayouts, previewDrafts]);

  const activeHeroOverride = useMemo<CMSPageHeroOverride | undefined>(() => {
    if (!activePageLayout) return undefined;
    const hasAny = Boolean(
      activePageLayout.heroKicker?.trim() ||
        activePageLayout.heroTitle?.trim() ||
        activePageLayout.heroSubtitle?.trim() ||
        activePageLayout.heroImageKey?.trim() ||
        activePageLayout.heroImageUrl?.trim() ||
        activePageLayout.heroImageAlt?.trim() ||
        activePageLayout.heroCaption?.trim(),
    );
    if (!hasAny) return undefined;
    return {
      kicker: activePageLayout.heroKicker,
      title: activePageLayout.heroTitle,
      subtitle: activePageLayout.heroSubtitle,
      imageKey: activePageLayout.heroImageKey,
      imageUrl: activePageLayout.heroImageUrl,
      imageAlt: activePageLayout.heroImageAlt,
      caption: activePageLayout.heroCaption,
    };
  }, [activePageLayout]);

  const getMergedHubMedia = useCallback(
    (hubId: string): CMSHubMedia | undefined => {
      const base = visibleHubMediaById.get(hubId);
      if (!activePageLayout || activePageLayout.id !== hubId) return base;
      const hasCustomPhoto = Boolean(
        activePageLayout.heroImageKey?.trim() ||
          activePageLayout.heroImageUrl?.trim() ||
          activePageLayout.heroImageAlt?.trim() ||
          activePageLayout.heroCaption?.trim(),
      );
      if (!hasCustomPhoto) return base;
      return {
        id: hubId,
        hubLabel: base?.hubLabel || activePageLayout.pageTitle,
        departmentId: base?.departmentId || activePageLayout.departmentId,
        imageKey:
          activePageLayout.heroImageKey?.trim() ||
          (activePageLayout.heroImageUrl?.trim() ? '' : base?.imageKey || ''),
        imageUrl: activePageLayout.heroImageUrl?.trim() || base?.imageUrl || '',
        imageAlt: activePageLayout.heroImageAlt?.trim() || base?.imageAlt || '',
        caption: activePageLayout.heroCaption?.trim() || base?.caption || '',
        meta: base?.meta,
      };
    },
    [visibleHubMediaById, activePageLayout],
  );

  const wixActor = useMemo(
    () => ({
      uid: user?.uid || 'unknown',
      displayName:
        staffProfile?.displayName ||
        user?.displayName ||
        user?.email?.split('@')[0] ||
        'County Staff',
    }),
    [staffProfile, user],
  );

  const flashWixStatus = useCallback((msg: string) => {
    setWixErrorMsg(null);
    setWixStatusMsg(msg);
    window.setTimeout(() => {
      setWixStatusMsg((curr) => (curr === msg ? null : curr));
    }, 4000);
  }, []);

  const handleUpdateWixDraft = useCallback(
    (updater: (prev: CMSPageLayout) => CMSPageLayout) => {
      setWixDraft((prev) => {
        if (!prev) return prev;
        return updater(prev);
      });
      setWixDirty(true);
      setWixErrorMsg(null);
    },
    [],
  );

  const handleInsertWixBlock = useCallback(
    (type: CMSPageBlockType, slot: CMSPageBlockSlot) => {
      if (!canEditCurrentPage) return;
      const fresh = createStarterPageBlock(type, slot);
      setWixDraft((prev) => {
        if (!prev) return prev;
        if (prev.blocks.length >= 12) {
          setWixErrorMsg('Each page supports up to 12 custom sections.');
          return prev;
        }
        return { ...prev, blocks: [...prev.blocks, fresh] };
      });
      setWixSelectedBlockId(fresh.id);
      setWixInspectorTab('section');
      setWixAddModalSlot(null);
      setWixDirty(true);
    },
    [canEditCurrentPage],
  );

  const handleMoveWixBlock = useCallback(
    (blockId: string, dir: 'up' | 'down') => {
      if (!canEditCurrentPage) return;
      handleUpdateWixDraft((prev) => {
        const target = prev.blocks.find((b) => b.id === blockId);
        if (!target) return prev;
        const sameSlotIndices = prev.blocks
          .map((b, idx) => (b.slot === target.slot ? idx : -1))
          .filter((idx) => idx >= 0);
        const pos = sameSlotIndices.indexOf(prev.blocks.findIndex((b) => b.id === blockId));
        if (pos === -1) return prev;
        const swapPos = dir === 'up' ? pos - 1 : pos + 1;
        if (swapPos < 0 || swapPos >= sameSlotIndices.length) return prev;
        const nextBlocks = [...prev.blocks];
        const idxA = sameSlotIndices[pos];
        const idxB = sameSlotIndices[swapPos];
        const temp = nextBlocks[idxA];
        nextBlocks[idxA] = nextBlocks[idxB];
        nextBlocks[idxB] = temp;
        return { ...prev, blocks: nextBlocks };
      });
    },
    [canEditCurrentPage, handleUpdateWixDraft],
  );

  const handleDuplicateWixBlock = useCallback(
    (blockId: string) => {
      if (!canEditCurrentPage) return;
      let createdId: string | null = null;
      handleUpdateWixDraft((prev) => {
        if (prev.blocks.length >= 12) {
          setWixErrorMsg('Each page supports up to 12 custom sections.');
          return prev;
        }
        const idx = prev.blocks.findIndex((b) => b.id === blockId);
        if (idx === -1) return prev;
        const orig = prev.blocks[idx];
        const copyId = `blk-${orig.type}-${Date.now().toString(36)}-${Math.floor(Math.random() * 900 + 100)}`;
        createdId = copyId;
        const cloned: CMSPageBlock = {
          ...orig,
          id: copyId,
          title: `${orig.title} (Copy)`.slice(0, 140),
          bullets: orig.bullets ? [...orig.bullets] : undefined,
          stats: orig.stats ? orig.stats.map((s) => ({ ...s })) : undefined,
          links: orig.links ? orig.links.map((lk) => ({ ...lk })) : undefined,
          faqs: orig.faqs ? orig.faqs.map((fq) => ({ ...fq })) : undefined,
        };
        const nextBlocks = [...prev.blocks];
        nextBlocks.splice(idx + 1, 0, cloned);
        return { ...prev, blocks: nextBlocks };
      });
      if (createdId) {
        setWixSelectedBlockId(createdId);
        setWixInspectorTab('section');
      }
    },
    [canEditCurrentPage, handleUpdateWixDraft],
  );

  const handleToggleWixBlockVisibility = useCallback(
    (blockId: string) => {
      if (!canEditCurrentPage) return;
      handleUpdateWixDraft((prev) => ({
        ...prev,
        blocks: prev.blocks.map((b) => (b.id === blockId ? { ...b, visible: !b.visible } : b)),
      }));
    },
    [canEditCurrentPage, handleUpdateWixDraft],
  );

  const handleDeleteWixBlock = useCallback(
    (blockId: string) => {
      if (!canEditCurrentPage) return;
      handleUpdateWixDraft((prev) => ({
        ...prev,
        blocks: prev.blocks.filter((b) => b.id !== blockId),
      }));
      setWixSelectedBlockId((curr) => (curr === blockId ? null : curr));
    },
    [canEditCurrentPage, handleUpdateWixDraft],
  );

  const handleDiscardWixDraft = useCallback(() => {
    if (!currentEditablePage) return;
    setWixDraft(buildLayoutShell(currentEditablePage));
    setWixDirty(false);
    setWixSelectedBlockId(null);
    setWixErrorMsg(null);
    flashWixStatus('Reverted unsaved changes.');
  }, [currentEditablePage, buildLayoutShell, flashWixStatus]);

  const handleSaveWixLayout = useCallback(
    async (status: WorkflowStatus) => {
      if (!wixDraft || !currentEditablePage) return;
      // Enforce WCAG 2.2 AA alt text on custom photos before saving
      if ((wixDraft.heroImageKey?.trim() || wixDraft.heroImageUrl?.trim()) && !wixDraft.heroImageAlt?.trim()) {
        setWixErrorMsg('Add descriptive alt text for your custom hero photograph before saving.');
        setWixInspectorTab('hero');
        return;
      }
      const missingBlockAlt = wixDraft.blocks.find(
        (b) =>
          b.type === 'photo-story' &&
          (b.imageKey?.trim() || b.imageUrl?.trim()) &&
          !b.imageAlt?.trim(),
      );
      if (missingBlockAlt) {
        setWixErrorMsg(
          `Add descriptive alt text for "${missingBlockAlt.title}" before saving (WCAG 2.2 AA).`,
        );
        setWixSelectedBlockId(missingBlockAlt.id);
        setWixInspectorTab('section');
        return;
      }
      setWixBusy(true);
      setWixErrorMsg(null);
      try {
        await savePageLayoutToDatabase(
          wixDraft,
          status,
          wixActor,
          persistedIds.pageLayouts.has(wixDraft.id),
        );
        await refreshCMSFromCloud();
        setWixDirty(false);
        flashWixStatus(
          status === 'published'
            ? `Published live changes to ${currentEditablePage.shortLabel}.`
            : `Saved ${status} for ${currentEditablePage.shortLabel}.`,
        );
      } catch (err) {
        setWixErrorMsg(getReadableErrorMessage(err));
      } finally {
        setWixBusy(false);
      }
    },
    [
      wixDraft,
      currentEditablePage,
      wixActor,
      persistedIds.pageLayouts,
      refreshCMSFromCloud,
      flashWixStatus,
    ],
  );

  const handleResetWixPage = useCallback(async () => {
    if (!currentEditablePage || !isAdmin) return;
    setWixBusy(true);
    setWixErrorMsg(null);
    try {
      if (persistedIds.pageLayouts.has(currentEditablePage.id)) {
        await deletePageLayoutFromDatabase(
          currentEditablePage.id,
          currentEditablePage.label,
          wixActor,
        );
        await refreshCMSFromCloud();
      }
      setWixDraft({
        id: currentEditablePage.id,
        pageTitle: currentEditablePage.label,
        departmentId: currentEditablePage.departmentId,
        blocks: [],
      });
      setWixDirty(false);
      setWixSelectedBlockId(null);
      flashWixStatus(`Reset ${currentEditablePage.shortLabel} to county default.`);
    } catch (err) {
      setWixErrorMsg(getReadableErrorMessage(err));
    } finally {
      setWixBusy(false);
    }
  }, [
    currentEditablePage,
    isAdmin,
    persistedIds.pageLayouts,
    wixActor,
    refreshCMSFromCloud,
    flashWixStatus,
  ]);

  const handleOpenVisualEditorForPage = useCallback(
    (routeHash: string) => {
      handleNavigate(routeHash);
      setWixEditMode(true);
      setWixInspectorTab('hero');
      setWixSelectedBlockId(null);
      setWixErrorMsg(null);
    },
    [handleNavigate],
  );

  const handleFocusHeroInspector = useCallback(() => {
    setWixSelectedBlockId(null);
    setWixInspectorTab('hero');
  }, []);

  const handleSelectCanvasBlock = useCallback((blockId: string) => {
    setWixSelectedBlockId(blockId);
    setWixInspectorTab('section');
  }, []);

  // Open direct shareable /services/<id> links on initial load, back and forward
  useEffect(() => {
    const syncServiceFromHash = () => {
      const match = locationToRoute(window.location).match(/^#service\/(.+)$/);
      if (!match) return;
      const svcId = decodeURIComponent(match[1]);
      const found = visibleServices.find((s) => s.id === svcId);
      if (found) {
        setSelectedService(found);
      }
    };
    syncServiceFromHash();
    window.addEventListener('popstate', syncServiceFromHash);
    return () => window.removeEventListener('popstate', syncServiceFromHash);
  }, [visibleServices]);

  const residentCollection = RESIDENT_COLLECTIONS.find((c) => c.path === residentPath);
  const residentPage = RESIDENT_PAGES.find((p) => p.path === residentPath);

  const holidayPageActive = residentPath === HOLIDAY_PAGE.path;
  const reportPageActive = residentPath === REPORT_PAGE.path;

  const currentPageMeta = useMemo(() => {
    if (holidayPageActive || reportPageActive) {
      const page = holidayPageActive ? HOLIDAY_PAGE : REPORT_PAGE;
      const title = translateToolText(prefs.language, page.title);
      return { key: `page:${page.path}`, label: title, title: `${title} | Montgomery County, MD` };
    }
    const resident = residentPage ?? residentCollection;
    if (resident) {
      const title = resident.kind === 'guide' ? translateToolText(prefs.language, resident.title) : resident.title;
      return { key: `page:${resident.path}`, label: title, title: `${title} | Montgomery County, MD` };
    }
    if (notFound) {
      return { key: 'not-found', label: 'Page not found', title: 'Page not found | Montgomery County, MD' };
    }
    if (staffCmsActive) {
      return { key: 'staff-cms', label: 'Staff Content Studio', title: 'Staff Content Studio | Montgomery County, MD' };
    }
    if (searchPageActive) {
      const label = searchInitialType === 'document' ? 'Documents & PDFs' : 'Search & Directory';
      return { key: `search:${searchInitialType}`, label, title: `${label} | Montgomery County, MD` };
    }
    if (alertsPageActive) {
      return { key: 'alerts', label: 'County Status & Emergency Alerts', title: `${t.alertsTitle} | Montgomery County, MD` };
    }
    if (transitPageActive) {
      return { key: 'transit', label: 'Transit, Ride On & Roads', title: `${t.hubTransitTitle} | Montgomery County, MD` };
    }
    if (parksRecPageActive) {
      return { key: 'parks-rec', label: 'Libraries, Parks & Recreation', title: `${t.hubParksTitle} | Montgomery County, MD` };
    }
    if (votingPageActive) {
      return { key: 'voting', label: 'Elections & Voting', title: `${t.hubVotingTitle} | Montgomery County, MD` };
    }
    if (mc311PageActive) {
      return { key: 'mc311', label: 'MC311 Customer Service Center', title: 'MC311 Service Center | Montgomery County, MD' };
    }
    if (housingPageActive) {
      return { key: 'housing', label: 'Housing & Rent Support', title: `${t.hubHousingTitle} | Montgomery County, MD` };
    }
    if (hhsPageActive) {
      return { key: 'hhs', label: 'Health & Human Services', title: `${t.hubHhsTitle} | Montgomery County, MD` };
    }
    if (businessPageActive) {
      return { key: 'business', label: 'Businesses, Jobs & Bids', title: `${t.hubBusinessTitle} | Montgomery County, MD` };
    }
    if (governmentPageActive) {
      return { key: 'government', label: 'Government & Council', title: `${t.hubGovTitle} | Montgomery County, MD` };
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
    holidayPageActive,
    prefs.language,
    residentPage,
    residentCollection,
    notFound,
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
    t,
  ]);

  useEffect(() => {
    document.title = `${currentPageMeta.title} (Concept)`;
  }, [currentPageMeta.title]);

  const visiblePageLayouts = useMemo(
    () => cmsStore.pageLayouts.filter((l) => previewDrafts || isPublished(l)),
    [cmsStore.pageLayouts, previewDrafts],
  );

  const ragChunks = useMemo(
    () =>
      buildCountyRagChunks({
        alerts: currentAlerts.filter((a) => isPublished(a)),
        services: cmsStore.services.filter((s) => isPublished(s)),
        departments: cmsStore.departments,
        news: cmsStore.news.filter((n) => isPublished(n)),
        events: cmsStore.events.filter((e) => isPublished(e) && isUpcomingEvent(e)),
        documents: cmsStore.documents.filter((d) => isPublished(d)),
        pageLayouts: cmsStore.pageLayouts.filter((l) => isPublished(l)),
      }),
    [cmsStore, currentAlerts],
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

      {/* Unofficial Concept Prototype Notice (non-sticky, always visible at top) */}
      <div
        role="region"
        aria-label={t.conceptRegion}
        className="no-print border-b border-hairline bg-[var(--accent-primary)] text-[var(--accent-primary-fg)]"
      >
        <div className="page-shell py-2 flex flex-wrap items-center justify-between gap-x-4 gap-y-1 text-xs leading-snug">
          <p className="font-medium">
            <strong className="font-semibold uppercase tracking-wide mr-1.5">
              {t.conceptLabel}
            </strong>
            <span>
              {t.conceptNotice}
            </span>
          </p>
          <a
            href={oldSiteUrl('home')}
            target="_blank"
            rel="noopener noreferrer"
            className="font-semibold underline underline-offset-4 hover:opacity-85 min-[360px]:whitespace-nowrap text-current"
          >
            {t.conceptVisitOfficial} ↗
          </a>
        </div>
      </div>

      <TopNav
        t={t}
        activeRoute={activeRoute}
        mobileMenuOpen={mobileMenuOpen}
        onToggleMobileMenu={() => setMobileMenuOpen((prev) => !prev)}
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

      {/* Live weather alerts; the alerts page lists them in full instead */}
      {!alertsPageActive && (
        <WeatherAlertBanner
          t={t}
          language={prefs.language}
          alerts={weather.alerts}
          onOpenAlerts={() => handleNavigate('#alerts')}
        />
      )}

      {/* Official Notice Banner (dismissible, explicit text label, non-sticky) */}
      {activeAlerts.map((alert) => {
        const dated =
          hasDatedPickupNotice && alert.id === PICKUP_NOTICE_ID ? pickupNotice(t, prefs.language) : null;
        const noticeLang = dated ? undefined : 'en';
        return (
        <div
          key={alert.id}
          role="region"
          aria-label={t.alertsNoticeRegion}
          className="border-b border-hairline"
          style={{
            backgroundColor: 'var(--accent-gold-bg)',
            color: 'var(--accent-gold)',
          }}
        >
          <div className="page-shell py-2.5 flex items-start sm:items-center justify-between gap-3">
            <div className="flex items-start sm:items-center gap-2.5 text-sm min-w-0">
              <Info className="w-4 h-4 shrink-0 mt-0.5 sm:mt-0" aria-hidden="true" />
              <p className="leading-snug text-primary-ink">
                <strong className="font-semibold">
                  {alert.level === 'Advisory' ? t.alertsLevelAdvisory : t.alertsLevelNotice}:
                </strong>{' '}
                {/* On phones the dates matter more than the title, so the title makes room for them. */}
                <span lang={noticeLang} className={dated ? 'hidden md:inline' : undefined}>
                  {dated?.title ?? alert.title}
                </span>
                <span lang={noticeLang} className={dated ? undefined : 'hidden md:inline text-secondary-ink'}>
                  <span className={dated ? 'hidden md:inline' : undefined}> — </span>
                  {dated?.detail ?? alert.detail}
                </span>{' '}
                <button
                  type="button"
                  lang={noticeLang}
                  onClick={() => handleNavigate(alert.targetSection)}
                  className="underline font-semibold cursor-pointer whitespace-nowrap"
                >
                  {dated?.action ?? alert.actionText}
                </button>
              </p>
            </div>
            <button
              type="button"
              aria-label={t.alertsNoticeDismiss}
              onClick={() => setDismissedAlertIds((prev) => [...prev, alert.id])}
              className="min-w-[36px] min-h-[36px] -mr-2 rounded-md flex items-center justify-center text-primary-ink hover:bg-black/10 cursor-pointer shrink-0"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>
        );
      })}

      {/* Draft Preview Mode Bar (shown only when enabled from Staff Content Studio) */}
      {previewDrafts && !staffCmsActive && (
        <div
          role="region"
          aria-label="Draft preview notice"
          className="surface-subtle border-b border-hairline"
        >
          <div className="page-shell py-2 flex flex-wrap items-center justify-between gap-2 text-xs font-medium text-primary-ink">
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
          <div className="page-shell py-2 flex items-center justify-between gap-3 text-xs text-primary-ink">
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

      {/* Universal Wix-like Staff Live Page Editor Bar (appears on all 39 pages for signed-in staff) */}
      {isStaff && currentEditablePage && !staffCmsActive && !searchPageActive && (
        <WixPageEditorBar
          active={wixEditMode}
          currentPage={currentEditablePage}
          allPages={allEditablePages}
          persistedPageIds={persistedIds.pageLayouts}
          viewport={wixViewport}
          canEdit={canEditCurrentPage}
          isDirty={wixDirty}
          busy={wixBusy}
          blockCount={activePageLayout?.blocks.length || 0}
          statusMessage={wixStatusMsg}
          errorMessage={wixErrorMsg}
          addModalSlot={wixAddModalSlot}
          onEnterEditMode={() => {
            setWixEditMode(true);
            setWixInspectorTab('hero');
          }}
          onExitEditMode={() => {
            setWixEditMode(false);
            setWixAddModalSlot(null);
            setWixViewport('desktop');
          }}
          onSelectPage={(page) => {
            handleNavigate(page.routeHash);
            setWixInspectorTab('hero');
            setWixSelectedBlockId(null);
          }}
          onChangeViewport={setWixViewport}
          onOpenAddModal={(slot) => setWixAddModalSlot(slot)}
          onCloseAddModal={() => setWixAddModalSlot(null)}
          onInsertBlock={handleInsertWixBlock}
          onDiscard={handleDiscardWixDraft}
          onSaveStatus={(status) => void handleSaveWixLayout(status)}
          onOpenStudio={() => {
            setWixEditMode(false);
            handleNavigate('#staff-cms');
          }}
        />
      )}

      {(() => {
        const isLiveWixStage = Boolean(
          wixEditMode && currentEditablePage && wixDraft && !staffCmsActive && !searchPageActive,
        );
        const pageBlocks = activePageLayout?.blocks || [];
        const renderBlocksSlot = (slot: CMSPageBlockSlot) =>
          currentEditablePage && !staffCmsActive && !searchPageActive ? (
            <CMSPageBlocksRenderer
              blocks={pageBlocks}
              slot={slot}
              editMode={isLiveWixStage}
              canEdit={canEditCurrentPage}
              selectedBlockId={wixSelectedBlockId}
              onSelectBlock={handleSelectCanvasBlock}
              onMoveBlock={handleMoveWixBlock}
              onDuplicateBlock={handleDuplicateWixBlock}
              onToggleVisibility={handleToggleWixBlockVisibility}
              onDeleteBlock={handleDeleteWixBlock}
              onOpenAddSection={(targetSlot) => setWixAddModalSlot(targetSlot)}
              onNavigate={handleNavigate}
              onOpenMC311={handleOpenMC311}
            />
          ) : null;

        const isHomePage =
          !staffCmsActive &&
          !searchPageActive &&
          !businessPageActive &&
          !governmentPageActive &&
          !hhsPageActive &&
          !newsEventsPageActive &&
          !alertsPageActive &&
          !transitPageActive &&
          !parksRecPageActive &&
          !votingPageActive &&
          !housingPageActive &&
          !mc311PageActive &&
          !activeDepartmentId &&
          !residentPath &&
          !notFound;

        // The other pages, such as the 311 and department pages, are still in English.
        const isTranslatedPage =
          isHomePage ||
          alertsPageActive ||
          housingPageActive ||
          holidayPageActive ||
          reportPageActive ||
          hhsPageActive ||
          businessPageActive ||
          governmentPageActive ||
          transitPageActive ||
          parksRecPageActive ||
          votingPageActive ||
          residentPage?.kind === 'guide';
        const isEnglishOnlyPage = !isTranslatedPage;

        const stageWidthClass = isLiveWixStage
          ? wixViewport === 'mobile'
            ? 'max-w-[390px] mx-auto my-5 rounded-2xl border border-hairline shadow-md overflow-hidden surface-canvas'
            : wixViewport === 'tablet'
              ? 'max-w-[768px] mx-auto my-5 rounded-2xl border border-hairline shadow-md overflow-hidden surface-canvas'
              : ''
          : '';

        const mainEl = (
          <main
            id="main-content"
            tabIndex={-1}
            lang={isEnglishOnlyPage ? 'en' : undefined}
            className="flex-1 focus:outline-none"
          >
            {isEnglishOnlyPage && !staffCmsActive && prefs.language !== 'en' && (
              <p
                lang={prefs.language}
                className="surface-subtle border-b border-hairline px-4 py-3 text-center text-base font-semibold text-primary-ink"
              >
                {t.pageInEnglish}
              </p>
            )}
            <div className={stageWidthClass}>
              {!isHomePage && renderBlocksSlot('top')}
              {staffCmsActive ? (
                <StaffCMSPage
                  store={cmsStore}
                  persistedCount={persistedCount}
                  persistedIds={persistedIds}
                  activeRedirects={activeRedirects}
                  previewDrafts={previewDrafts}
                  isSyncing={cmsSyncing}
                  syncError={cmsSyncError}
                  onTogglePreviewDrafts={setPreviewDrafts}
                  onRefreshFromCloud={refreshCMSFromCloud}
                  onTestLegacyPath={handleResolveLegacyPath}
                  onOpenVisualEditorForPage={handleOpenVisualEditorForPage}
                  onGoHome={() => handleNavigate('#top')}
                />
              ) : holidayPageActive ? (
                <HolidaysPage t={t} language={prefs.language} onNavigate={handleNavigate} />
              ) : reportPageActive ? (
                <ReportProblemPage t={t} language={prefs.language} onNavigate={handleNavigate} />
              ) : residentPage ? (
                <ResidentPageView
                  key={residentPage.path}
                  page={residentPage}
                  t={t}
                  language={prefs.language}
                  onNavigate={handleNavigate}
                />
              ) : residentCollection ? (
                <ResidentCollectionView
                  key={residentCollection.path}
                  collection={residentCollection}
                  onNavigate={handleNavigate}
                />
              ) : notFound ? (
                <NotFoundPage onNavigate={handleNavigate} />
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
                  pageLayouts={visiblePageLayouts}
                  ragChunks={ragChunks}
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
                  language={prefs.language}
                  services={visibleServices}
                  hubMedia={getMergedHubMedia('business')}
                  heroOverride={activeHeroOverride}
                  visualEditMode={isLiveWixStage}
                  onEditHero={handleFocusHeroInspector}
                  onGoHome={() => handleNavigate('#top')}
                  onSelectService={handleSelectService}
                  onOpenDepartment={handleSelectDepartment}
                  onOpenMC311={handleOpenMC311}
                />
              ) : governmentPageActive ? (
                <GovernmentPage
                  language={prefs.language}
                  hubMedia={getMergedHubMedia('government-hub')}
                  heroOverride={activeHeroOverride}
                  visualEditMode={isLiveWixStage}
                  onEditHero={handleFocusHeroInspector}
                  onGoHome={() => handleNavigate('#top')}
                  onOpenDepartment={handleSelectDepartment}
                  onOpenMC311={handleOpenMC311}
                  onOpenNewsEvents={handleOpenNewsEvents}
                />
              ) : hhsPageActive ? (
                <HHSPage
                  language={prefs.language}
                  section={pageSection}
                  hubMedia={getMergedHubMedia('hhs')}
                  heroOverride={activeHeroOverride}
                  visualEditMode={isLiveWixStage}
                  onEditHero={handleFocusHeroInspector}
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
                  heroOverride={activeHeroOverride}
                  visualEditMode={isLiveWixStage}
                  onEditHero={handleFocusHeroInspector}
                  onSelectArticle={handleOpenNewsArticle}
                  onGoHome={() => handleNavigate('#top')}
                />
              ) : alertsPageActive ? (
                <AlertsStatusPage
                  t={t}
                  language={prefs.language}
                  alerts={visibleAlerts}
                  weather={weather}
                  hubMedia={getMergedHubMedia('alerts')}
                  heroOverride={activeHeroOverride}
                  visualEditMode={isLiveWixStage}
                  onEditHero={handleFocusHeroInspector}
                  onGoHome={() => handleNavigate('#top')}
                  onNavigate={handleNavigate}
                  onOpenDepartment={handleSelectDepartment}
                  onOpenMC311={handleOpenMC311}
                />
              ) : transitPageActive ? (
                <TransitHubPage
                  language={prefs.language}
                  onNavigate={handleNavigate}
                  services={visibleServices}
                  hubMedia={getMergedHubMedia('transit')}
                  heroOverride={activeHeroOverride}
                  visualEditMode={isLiveWixStage}
                  onEditHero={handleFocusHeroInspector}
                  onGoHome={() => handleNavigate('#top')}
                  onSelectService={handleSelectService}
                  onOpenDepartment={handleSelectDepartment}
                  onOpenMC311={handleOpenMC311}
                />
              ) : parksRecPageActive ? (
                <ParksLibrariesPage
                  language={prefs.language}
                  services={visibleServices}
                  events={visibleEvents}
                  hubMedia={getMergedHubMedia('parks-rec')}
                  heroOverride={activeHeroOverride}
                  visualEditMode={isLiveWixStage}
                  onEditHero={handleFocusHeroInspector}
                  onGoHome={() => handleNavigate('#top')}
                  onSelectService={handleSelectService}
                  onOpenDepartment={handleSelectDepartment}
                  onOpenMC311={handleOpenMC311}
                  onOpenNewsEvents={handleOpenNewsEvents}
                />
              ) : votingPageActive ? (
                <VotingHubPage
                  language={prefs.language}
                  hubMedia={getMergedHubMedia('voting')}
                  heroOverride={activeHeroOverride}
                  visualEditMode={isLiveWixStage}
                  onEditHero={handleFocusHeroInspector}
                  onGoHome={() => handleNavigate('#top')}
                  onOpenDepartment={handleSelectDepartment}
                  onOpenMC311={handleOpenMC311}
                />
              ) : housingPageActive ? (
                <HousingSupportPage
                  language={prefs.language}
                  section={pageSection}
                  hubMedia={getMergedHubMedia('housing')}
                  heroOverride={activeHeroOverride}
                  visualEditMode={isLiveWixStage}
                  onEditHero={handleFocusHeroInspector}
                  onGoHome={() => handleNavigate('#top')}
                  onOpenMC311={handleOpenMC311}
                  onOpenDepartment={handleSelectDepartment}
                />
              ) : mc311PageActive ? (
                <MC311Page
                  topic={mc311Topic}
                  department={visibleDepartments.find((d) => d.id === mc311DepartmentId)}
                  heroOverride={activeHeroOverride}
                  visualEditMode={isLiveWixStage}
                  onEditHero={handleFocusHeroInspector}
                  onGoHome={() => handleNavigate('#top')}
                  onOpenDepartment={handleSelectDepartment}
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
                      heroOverride={activeHeroOverride}
                      visualEditMode={isLiveWixStage}
                      onEditHero={handleFocusHeroInspector}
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
                    alerts={visibleAlerts}
                    documents={visibleDocuments}
                    pageLayouts={visiblePageLayouts}
                    ragChunks={ragChunks}
                    heroOverride={activeHeroOverride}
                    visualEditMode={isLiveWixStage}
                    onEditHero={handleFocusHeroInspector}
                    onSelectService={handleSelectService}
                    onSelectDepartment={handleSelectDepartment}
                    onNavigate={handleNavigate}
                    onOpenMC311={handleOpenMC311}
                  />

                  {renderBlocksSlot('top')}

                  <ResidentTools t={t} onNavigate={handleNavigate} />

                  <ServicesSection
                    t={t}
                    topics={[
                      {
                        icon: HeartHandshake,
                        label: t.hubHhsTitle,
                        meta: t.hubHhsMeta,
                        onClick: handleOpenHHS,
                      },
                      {
                        icon: House,
                        label: t.hubHousingTitle,
                        meta: t.hubHousingMeta,
                        onClick: handleOpenHousing,
                      },
                      {
                        icon: Bus,
                        label: t.hubTransitTitle,
                        meta: t.hubTransitMeta,
                        onClick: handleOpenTransit,
                      },
                      {
                        icon: Trees,
                        label: t.hubParksTitle,
                        meta: t.hubParksMeta,
                        onClick: handleOpenParksRec,
                      },
                      {
                        icon: Briefcase,
                        label: t.hubBusinessTitle,
                        meta: t.hubBusinessMeta,
                        onClick: handleOpenBusiness,
                      },
                      {
                        icon: Bell,
                        label: t.hubAlertsTitle,
                        meta: t.hubAlertsMeta,
                        onClick: handleOpenAlerts,
                      },
                      {
                        icon: Vote,
                        label: t.hubVotingTitle,
                        meta: t.hubVotingMeta,
                        onClick: handleOpenVoting,
                      },
                      {
                        icon: Landmark,
                        label: t.hubGovTitle,
                        meta: t.hubGovMeta,
                        onClick: handleOpenGovernment,
                      },
                    ]}
                    services={visibleServices}
                    savedIds={savedServiceIds}
                    showSavedOnly={showSavedOnly}
                    onToggleShowSavedOnly={setShowSavedOnly}
                    onToggleSave={handleToggleSaveService}
                    onSelectService={handleSelectService}
                  />

                  <ScheduleLookup
                    t={t}
                    language={prefs.language}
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
              {renderBlocksSlot('bottom')}
            </div>
          </main>
        );

        if (isLiveWixStage && currentEditablePage && wixDraft) {
          return (
            <div className="flex-1 flex flex-col lg:flex-row items-stretch">
              <div className="flex-1 min-w-0 surface-subtle">{mainEl}</div>
              <div className="w-full lg:w-[350px] xl:w-[380px] shrink-0 lg:sticky lg:top-[58px] lg:h-[calc(100vh-58px)] overflow-hidden">
                <WixInspectorPanel
                  page={currentEditablePage}
                  draft={wixDraft}
                  activeTab={wixInspectorTab}
                  selectedBlockId={wixSelectedBlockId}
                  canEdit={canEditCurrentPage}
                  isAdmin={isAdmin}
                  isPersisted={persistedIds.pageLayouts.has(currentEditablePage.id)}
                  busy={wixBusy}
                  onChangeTab={setWixInspectorTab}
                  onSelectBlock={setWixSelectedBlockId}
                  onUpdateDraft={handleUpdateWixDraft}
                  onOpenAddSection={(slot) => setWixAddModalSlot(slot)}
                  onMoveBlock={handleMoveWixBlock}
                  onDuplicateBlock={handleDuplicateWixBlock}
                  onToggleBlockVisibility={handleToggleWixBlockVisibility}
                  onDeleteBlock={handleDeleteWixBlock}
                  onResetPage={() => void handleResetWixPage()}
                />
              </div>
            </div>
          );
        }

        return mainEl;
      })()}

      {!staffCmsActive && (
        <PageHelpBar
          pageKey={currentPageMeta.key}
          pageLabel={currentPageMeta.label}
          language={prefs.language}
          t={t}
          onOpenMC311={mc311PageActive ? undefined : () => handleOpenMC311()}
        />
      )}

      <Footer
        t={t}
        onNavigate={handleNavigate}
        onOpenMC311={handleOpenMC311}
        onOpenDepartment={handleSelectDepartment}
        onOpenPolicy={setActivePolicy}
      />

      <div lang="en">
        <CivicPolicyModal
          policy={activePolicy}
          onClose={() => setActivePolicy(null)}
          onOpenMC311={handleOpenMC311}
          onNavigate={handleNavigate}
        />
      </div>

      {!wixEditMode && (
        <MobileBottomNav
          t={t}
          activeTab={effectiveMobileTab}
          onNavigate={handleNavigate}
          onOpenMC311={() => handleOpenMC311()}
          onOpenGuide={staffCmsActive ? undefined : () => setGuideOpen(true)}
        />
      )}

      <MobileNavSheet
        open={mobileMenuOpen}
        t={t}
        activeRoute={activeRoute}
        prefs={prefs}
        savedCount={savedServiceIds.length}
        onClose={() => setMobileMenuOpen(false)}
        onNavigate={handleNavigate}
        onOpenMC311={() => handleOpenMC311()}
        onOpenSaved={() => {
          setShowSavedOnly(true);
          handleNavigate('#services');
        }}
        onUpdatePrefs={handleUpdatePrefs}
      />

      <div lang="en">
        <ServiceDetailSheet
          service={selectedService}
          isSaved={selectedService ? savedServiceIds.includes(selectedService.id) : false}
          onClose={() => handleSelectService(null)}
          onToggleSave={handleToggleSaveService}
          onStartMC311={handleOpenMC311}
          onOpenDepartment={handleSelectDepartment}
        />
      </div>

      {!staffCmsActive && (
        <CountyAssistant
          t={t}
          open={guideOpen}
          onOpenChange={setGuideOpen}
          ragChunks={ragChunks}
          onNavigate={handleNavigate}
          onOpenMC311={handleOpenMC311}
        />
      )}
    </div>
  );
}

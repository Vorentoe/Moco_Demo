import { useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowUpRight,
  Calendar,
  Check,
  Image as ImageIcon,
  Info,
  Layers,
  Monitor,
  Pencil,
  Plus,
  Search,
  Smartphone,
  Trash2,
  X,
} from 'lucide-react';
import mocoOfficialSeal from '../assets/images/moco-official-apple-icon.png';
import type {
  CMSAlert,
  CMSContentStore,
  CMSDepartment,
  CMSEvent,
  CMSNewsItem,
  CMSService,
  WorkflowStatus,
} from '../types/cms';
import type { EventCategory, ServiceCategory } from '../types/county';
import {
  COUNTY_PHOTO_LIBRARY,
  isValidHttpsImageUrl,
  resolveNewsImageSrc,
} from '../lib/countyMedia';
import { buildAllEditablePages } from '../lib/portalPages';

export type VisualSelection =
  | { type: 'alert'; id: string }
  | { type: 'news'; id: string }
  | { type: 'event'; id: string }
  | { type: 'service'; id: string }
  | { type: 'department'; id: string };

interface PersistedIdSets {
  alerts: Set<string>;
  news: Set<string>;
  events: Set<string>;
  services: Set<string>;
  departments: Set<string>;
  pageLayouts?: Set<string>;
}

interface CMSVisualEditorProps {
  store: CMSContentStore;
  persistedIds: PersistedIdSets;
  isAdmin: boolean;
  canEditContent: boolean;
  assignedDeptId: string;
  activeDeptAbbr?: string;
  busy: boolean;
  onOpenVisualEditorForPage?: (routeHash: string) => void;
  onSaveAlert: (item: CMSAlert, status: WorkflowStatus) => Promise<void>;
  onDeleteAlert: (id: string, title: string) => Promise<void>;
  onSaveNews: (item: CMSNewsItem, deptId: string, status: WorkflowStatus) => Promise<void>;
  onDeleteNews: (id: string, title: string) => Promise<void>;
  onSaveEvent: (item: CMSEvent, deptId: string, status: WorkflowStatus) => Promise<void>;
  onDeleteEvent: (id: string, title: string) => Promise<void>;
  onSaveService: (item: CMSService, status: WorkflowStatus) => Promise<void>;
  onSaveDepartment: (item: CMSDepartment, status: WorkflowStatus) => Promise<void>;
}

const STATUS_OPTIONS: { id: WorkflowStatus; label: string }[] = [
  { id: 'draft', label: 'Draft' },
  { id: 'review', label: 'Review' },
  { id: 'published', label: 'Published' },
  { id: 'archived', label: 'Archived' },
];

export function CMSVisualEditor({
  store,
  persistedIds,
  isAdmin,
  canEditContent,
  assignedDeptId,
  activeDeptAbbr,
  busy,
  onOpenVisualEditorForPage,
  onSaveAlert,
  onDeleteAlert,
  onSaveNews,
  onDeleteNews,
  onSaveEvent,
  onDeleteEvent,
  onSaveService,
  onSaveDepartment,
}: CMSVisualEditorProps) {
  const [device, setDevice] = useState<'desktop' | 'mobile'>('desktop');
  const [pageGroupFilter, setPageGroupFilter] = useState<
    'all' | 'Core Pages' | 'County Hubs' | 'Departments'
  >('all');
  const [pageSearch, setPageSearch] = useState('');
  const [selection, setSelection] = useState<VisualSelection>(() =>
    store.news[0]
      ? { type: 'news', id: store.news[0].id }
      : store.alerts[0]
        ? { type: 'alert', id: store.alerts[0].id }
        : { type: 'department', id: store.departments[0]?.id || 'dhhs' },
  );

  const allEditablePages = useMemo(
    () => buildAllEditablePages(store.departments),
    [store.departments],
  );
  const layoutByPageId = useMemo(
    () => new Map(store.pageLayouts.map((layout) => [layout.id, layout])),
    [store.pageLayouts],
  );
  const filteredEditablePages = useMemo(() => {
    const q = pageSearch.trim().toLowerCase();
    return allEditablePages.filter((page) => {
      if (pageGroupFilter !== 'all' && page.group !== pageGroupFilter) return false;
      if (!q) return true;
      return (
        page.label.toLowerCase().includes(q) ||
        page.shortLabel.toLowerCase().includes(q) ||
        page.departmentId.toLowerCase().includes(q) ||
        page.routeHash.toLowerCase().includes(q)
      );
    });
  }, [allEditablePages, pageGroupFilter, pageSearch]);

  // Live working draft (updates the canvas immediately as you type!)
  const [draftAlert, setDraftAlert] = useState<CMSAlert | null>(null);
  const [draftNews, setDraftNews] = useState<CMSNewsItem | null>(null);
  const [draftEvent, setDraftEvent] = useState<CMSEvent | null>(null);
  const [draftService, setDraftService] = useState<CMSService | null>(null);
  const [draftDept, setDraftDept] = useState<CMSDepartment | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const visibleNews = useMemo(() => {
    const base = activeDeptAbbr
      ? store.news.filter((n) => n.department.toLowerCase() === activeDeptAbbr.toLowerCase())
      : store.news;
    return base.slice(0, 4);
  }, [store.news, activeDeptAbbr]);

  const visibleEvents = useMemo(() => store.events.slice(0, 4), [store.events]);

  const visibleServices = useMemo(() => {
    const base =
      assignedDeptId !== 'ALL'
        ? store.services.filter((s) => s.departmentId === assignedDeptId)
        : store.services;
    return base.slice(0, 6);
  }, [store.services, assignedDeptId]);

  const visibleDepts = useMemo(() => {
    if (assignedDeptId !== 'ALL') {
      return store.departments.filter((d) => d.id === assignedDeptId);
    }
    return store.departments;
  }, [store.departments, assignedDeptId]);

  const clearDrafts = () => {
    setDraftAlert(null);
    setDraftNews(null);
    setDraftEvent(null);
    setDraftService(null);
    setDraftDept(null);
    setConfirmDelete(false);
  };

  const selectBlock = (sel: VisualSelection) => {
    clearDrafts();
    setSelection(sel);
    if (sel.type === 'alert') {
      const found = store.alerts.find((a) => a.id === sel.id);
      if (found) setDraftAlert({ ...found });
    } else if (sel.type === 'news') {
      const found = store.news.find((n) => n.id === sel.id);
      if (found) setDraftNews({ ...found });
    } else if (sel.type === 'event') {
      const found = store.events.find((e) => e.id === sel.id);
      if (found) setDraftEvent({ ...found });
    } else if (sel.type === 'service') {
      const found = store.services.find((s) => s.id === sel.id);
      if (found) setDraftService({ ...found });
    } else if (sel.type === 'department') {
      const found = store.departments.find((d) => d.id === sel.id);
      if (found) setDraftDept({ ...found });
    }
  };

  // Resolve currently active editable item for live preview + inspector
  const currentAlert =
    selection.type === 'alert'
      ? draftAlert && draftAlert.id === selection.id
        ? draftAlert
        : store.alerts.find((a) => a.id === selection.id) || null
      : null;

  const currentNews =
    selection.type === 'news'
      ? draftNews && draftNews.id === selection.id
        ? draftNews
        : store.news.find((n) => n.id === selection.id) || null
      : null;

  const currentEvent =
    selection.type === 'event'
      ? draftEvent && draftEvent.id === selection.id
        ? draftEvent
        : store.events.find((e) => e.id === selection.id) || null
      : null;

  const currentService =
    selection.type === 'service'
      ? draftService && draftService.id === selection.id
        ? draftService
        : store.services.find((s) => s.id === selection.id) || null
      : null;

  const currentDept =
    selection.type === 'department'
      ? draftDept && draftDept.id === selection.id
        ? draftDept
        : store.departments.find((d) => d.id === selection.id) || null
      : null;

  // Live preview overlays: swap active draft into the canvas instantly
  const previewAlerts = store.alerts.map((a) =>
    currentAlert && a.id === currentAlert.id ? currentAlert : a,
  );
  if (currentAlert && !store.alerts.some((a) => a.id === currentAlert.id)) {
    previewAlerts.unshift(currentAlert);
  }

  const previewNews = visibleNews.map((n) =>
    currentNews && n.id === currentNews.id ? currentNews : n,
  );
  if (currentNews && !previewNews.some((n) => n.id === currentNews.id)) {
    previewNews.unshift(currentNews);
  }

  const previewEvents = visibleEvents.map((e) =>
    currentEvent && e.id === currentEvent.id ? currentEvent : e,
  );
  if (currentEvent && !previewEvents.some((e) => e.id === currentEvent.id)) {
    previewEvents.unshift(currentEvent);
  }

  const previewServices = visibleServices.map((s) =>
    currentService && s.id === currentService.id ? currentService : s,
  );

  const activePreviewDept =
    currentDept || visibleDepts[0] || store.departments[0];

  const isSelected = (type: VisualSelection['type'], id: string) =>
    selection.type === type && selection.id === id;

  const createNewNews = () => {
    clearDrafts();
    const fresh: CMSNewsItem = {
      id: `news-${Date.now()}`,
      title: 'New county announcement',
      deck: 'Summarize the key update for residents in one clear sentence.',
      body: ['Add full announcement details here. Separate paragraphs with a blank line.'],
      category: 'Government',
      date: 'December 20, 2026',
      readTime: '2 min read',
      department: activeDeptAbbr || 'PIO',
      imageKey: 'heroCivic',
      image: COUNTY_PHOTO_LIBRARY[0].src,
      imageAlt: COUNTY_PHOTO_LIBRARY[0].defaultAlt,
      meta: { status: 'draft', updatedAt: 'Unsaved', updatedBy: 'You' },
    };
    setDraftNews(fresh);
    setSelection({ type: 'news', id: fresh.id });
  };

  const createNewEvent = () => {
    clearDrafts();
    const fresh: CMSEvent = {
      id: `evt-${Date.now()}`,
      title: 'New community meeting',
      dateDisplay: 'Thu, Feb 4',
      isoStart: '20270204T183000',
      isoEnd: '20270204T200000',
      timeDisplay: '6:30 PM – 8:00 PM',
      location: '101 Monroe Street, Rockville, MD (Hybrid)',
      category: 'community',
      categoryLabel: 'Community',
      summary: 'Share agenda topics and how residents can participate.',
      accessibility: 'Step-free entrance · ASL & interpretation on request',
      meta: { status: 'draft', updatedAt: 'Unsaved', updatedBy: 'You' },
    };
    setDraftEvent(fresh);
    setSelection({ type: 'event', id: fresh.id });
  };

  const createNewAlert = () => {
    clearDrafts();
    const fresh: CMSAlert = {
      id: `alert-${Date.now()}`,
      level: 'Notice',
      title: 'New county service notice',
      detail: 'Share a short operational update and link residents to next steps.',
      effectiveDate: 'Dec 2026',
      actionText: 'Learn more',
      targetSection: '#alerts',
      meta: { status: 'draft', updatedAt: 'Unsaved', updatedBy: 'You' },
    };
    setDraftAlert(fresh);
    setSelection({ type: 'alert', id: fresh.id });
  };

  const hasUnsavedChanges = Boolean(
    draftAlert || draftNews || draftEvent || draftService || draftDept,
  );

  const selectionRing = (active: boolean) =>
    active
      ? 'ring-2 ring-[var(--accent-primary)] ring-offset-2 ring-offset-[var(--bg-canvas)] relative'
      : 'hover:ring-2 hover:ring-[var(--border-strong)] relative transition-shadow';

  return (
    <div className="space-y-6">
      {/* Universal Live Page Builder Launcher across all 39 portal pages */}
      {onOpenVisualEditorForPage && (
        <section
          aria-labelledby="wix-launcher-heading"
          className="surface-card border border-hairline rounded-xl p-5 sm:p-6 space-y-4"
        >
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
            <div className="space-y-1">
              <p className="text-xs font-semibold uppercase tracking-wide accent-text inline-flex items-center gap-1.5">
                <Layers className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Live On-Page Visual Builder · All {allEditablePages.length} Pages</span>
              </p>
              <h2
                id="wix-launcher-heading"
                className="font-display text-xl sm:text-2xl font-semibold text-primary-ink"
              >
                Edit any county page directly on the live site
              </h2>
              <p className="text-sm text-secondary-ink max-w-[68ch]">
                Pick any hub, core page, or department microsite to edit its hero headline, swap
                photographs, and add, reorder, or publish modular sections in real time.
              </p>
            </div>
            <div className="relative w-full lg:w-72">
              <label htmlFor="wix-page-launcher-search" className="sr-only">
                Filter portal pages
              </label>
              <Search
                className="w-4 h-4 text-muted-ink absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                id="wix-page-launcher-search"
                type="search"
                value={pageSearch}
                onChange={(e) => setPageSearch(e.target.value)}
                placeholder="Find a page or department..."
                className="w-full min-h-[42px] pl-9 pr-3 py-1.5 rounded-lg surface-canvas border border-hairline text-sm text-primary-ink"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {(
              [
                { id: 'all', label: `All (${allEditablePages.length})` },
                { id: 'Core Pages', label: 'Core Pages (3)' },
                { id: 'County Hubs', label: 'County Hubs (8)' },
                {
                  id: 'Departments',
                  label: `Department Microsites (${store.departments.length})`,
                },
              ] as const
            ).map((grp) => (
              <button
                key={grp.id}
                type="button"
                aria-pressed={pageGroupFilter === grp.id}
                onClick={() => setPageGroupFilter(grp.id)}
                className={`min-h-[38px] px-3.5 py-1.5 rounded-lg text-xs font-semibold border cursor-pointer tabular-nums ${
                  pageGroupFilter === grp.id
                    ? 'btn-civic-primary border-transparent'
                    : 'surface-canvas border-hairline text-secondary-ink hover:text-primary-ink'
                }`}
              >
                {grp.label}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 max-h-[340px] overflow-y-auto pr-1">
            {filteredEditablePages.map((page) => {
              const savedLayout = layoutByPageId.get(page.id);
              const isCustom = Boolean(
                persistedIds.pageLayouts?.has(page.id) ||
                  (savedLayout &&
                    (savedLayout.blocks.length > 0 ||
                      savedLayout.heroTitle ||
                      savedLayout.heroSubtitle ||
                      savedLayout.heroImageKey ||
                      savedLayout.heroImageUrl)),
              );
              const canEditThisPage =
                isAdmin ||
                (canEditContent &&
                  (assignedDeptId === 'ALL' || assignedDeptId === page.departmentId));
              return (
                <div
                  key={page.id}
                  className="surface-canvas border border-hairline rounded-lg p-3.5 flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <p className="text-[11px] font-medium text-muted-ink truncate">
                      {page.group}
                      {isCustom
                        ? ` · ${savedLayout?.blocks.length || 0} custom section${
                            (savedLayout?.blocks.length || 0) === 1 ? '' : 's'
                          }`
                        : ' · County default'}
                    </p>
                    <p className="text-sm font-semibold text-primary-ink truncate mt-0.5">
                      {page.shortLabel}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onOpenVisualEditorForPage(page.routeHash)}
                    className={`min-h-[36px] px-3 py-1.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1 shrink-0 cursor-pointer ${
                      canEditThisPage
                        ? 'btn-civic-primary'
                        : 'btn-civic-secondary'
                    }`}
                  >
                    <span>{canEditThisPage ? 'Edit live' : 'Preview'}</span>
                    <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Compact Shared Content Canvas Bar */}
      <div className="surface-card border border-hairline rounded-xl px-4 py-2.5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2 text-xs text-muted-ink">
          <span className="font-semibold text-primary-ink">Shared Content Canvas</span>
          <span aria-hidden="true">·</span>
          <span>Click any alert, news card, event, service, or department below to edit live</span>
          {hasUnsavedChanges && (
            <>
              <span aria-hidden="true">·</span>
              <span className="font-semibold accent-text">Unsaved edits</span>
            </>
          )}
        </div>
        <div className="flex items-center gap-1.5" role="group" aria-label="Preview screen size">
          <button
            type="button"
            onClick={() => setDevice('desktop')}
            aria-pressed={device === 'desktop'}
            className={`min-h-[34px] px-3 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 border cursor-pointer ${
              device === 'desktop'
                ? 'btn-civic-primary border-transparent'
                : 'surface-canvas border-hairline text-secondary-ink'
            }`}
          >
            <Monitor className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Desktop</span>
          </button>
          <button
            type="button"
            onClick={() => setDevice('mobile')}
            aria-pressed={device === 'mobile'}
            className={`min-h-[34px] px-3 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 border cursor-pointer ${
              device === 'mobile'
                ? 'btn-civic-primary border-transparent'
                : 'surface-canvas border-hairline text-secondary-ink'
            }`}
          >
            <Smartphone className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Mobile</span>
          </button>
        </div>
      </div>

      {/* Main Split-Screen Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* LEFT: Live Click-to-Edit Portal Canvas */}
        <div className="lg:col-span-8 flex justify-center">
          <div
            className={`w-full surface-canvas border border-hairline rounded-2xl overflow-hidden transition-all ${
              device === 'mobile' ? 'max-w-[400px]' : ''
            }`}
          >
            {/* Mini Official Portal Header */}
            <div className="surface-header border-b border-hairline px-4 sm:px-5 h-12 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2 min-w-0">
                <span className="w-7 h-7 rounded-full bg-white overflow-hidden shrink-0 inline-flex items-center justify-center">
                  <img
                    src={mocoOfficialSeal}
                    alt=""
                    aria-hidden="true"
                    className="w-full h-full object-contain scale-[1.18]"
                  />
                </span>
                <span className="font-display text-sm font-semibold text-primary-ink truncate">
                  Montgomery County Maryland
                </span>
              </div>
              <span className="text-[11px] font-medium text-muted-ink whitespace-nowrap">
                Live preview
              </span>
            </div>

            {/* Editable Alert Banner */}
            <div className="border-b border-hairline" style={{ backgroundColor: 'var(--accent-gold-bg)' }}>
              {previewAlerts.slice(0, 1).map((alert) => {
                const active = isSelected('alert', alert.id);
                return (
                  <button
                    key={alert.id}
                    type="button"
                    onClick={() => selectBlock({ type: 'alert', id: alert.id })}
                    className={`w-full text-left px-4 sm:px-5 py-2.5 flex items-start gap-2.5 cursor-pointer ${selectionRing(active)}`}
                  >
                    <Info className="w-4 h-4 shrink-0 mt-0.5 text-primary-ink" aria-hidden="true" />
                    <div className="flex-1 min-w-0">
                      <p className="text-xs sm:text-sm text-primary-ink leading-snug">
                        <strong className="font-semibold">{alert.level}:</strong> {alert.title}
                        <span className="hidden sm:inline text-secondary-ink"> — {alert.detail}</span>{' '}
                        <span className="underline font-semibold">{alert.actionText}</span>
                      </p>
                    </div>
                    <EditTag active={active} label="Alert" />
                  </button>
                );
              })}
              {isAdmin && (
                <div className="px-4 sm:px-5 pb-2 flex justify-end">
                  <button
                    type="button"
                    onClick={createNewAlert}
                    className="text-[11px] font-semibold text-primary-ink underline underline-offset-2 inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Plus className="w-3 h-3" aria-hidden="true" />
                    <span>New alert banner</span>
                  </button>
                </div>
              )}
            </div>

            <div className="p-4 sm:p-6 space-y-7">
              {/* Editable News Section */}
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="font-display text-lg font-semibold text-primary-ink">
                    News &amp; Announcements
                  </h2>
                  {canEditContent && (
                    <button
                      type="button"
                      onClick={createNewNews}
                      className="text-xs font-semibold accent-text hover:underline inline-flex items-center gap-1 cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Add story</span>
                    </button>
                  )}
                </div>

                <div
                  className={`grid gap-3.5 ${
                    device === 'mobile' ? 'grid-cols-1' : 'grid-cols-1 md:grid-cols-12'
                  }`}
                >
                  {previewNews[0] && (() => {
                    const lead = previewNews[0];
                    const active = isSelected('news', lead.id);
                    const imgSrc = resolveNewsImageSrc({
                      imageKey: lead.imageKey,
                      imageUrl: lead.imageUrl,
                      fallbackImage: lead.image,
                    });
                    return (
                      <button
                        type="button"
                        onClick={() => selectBlock({ type: 'news', id: lead.id })}
                        className={`${
                          device === 'mobile' ? '' : 'md:col-span-7'
                        } text-left surface-card border border-hairline rounded-xl overflow-hidden cursor-pointer flex flex-col ${selectionRing(active)}`}
                      >
                        <EditTag active={active} label="Lead story" floating />
                        <div className="aspect-[16/9] w-full surface-subtle overflow-hidden flex items-center justify-center">
                          {imgSrc ? (
                            <img
                              src={imgSrc}
                              alt={lead.imageAlt || lead.title}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <span className="text-xs text-muted-ink inline-flex items-center gap-1.5">
                              <ImageIcon className="w-4 h-4" aria-hidden="true" />
                              <span>Click to add a photo</span>
                            </span>
                          )}
                        </div>
                        <div className="p-4 space-y-1">
                          <p className="text-[11px] font-medium text-muted-ink">
                            {lead.meta?.status ? lead.meta.status.toUpperCase() : 'PUBLISHED'} ·{' '}
                            {lead.department} · {lead.date}
                          </p>
                          <h3 className="font-display text-base font-semibold text-primary-ink leading-snug">
                            {lead.title}
                          </h3>
                          <p className="text-xs text-secondary-ink line-clamp-2">{lead.deck}</p>
                        </div>
                      </button>
                    );
                  })()}

                  <div
                    className={`${
                      device === 'mobile' ? '' : 'md:col-span-5'
                    } flex flex-col gap-2.5`}
                  >
                    {previewNews.slice(1, 4).map((item) => {
                      const active = isSelected('news', item.id);
                      const imgSrc = resolveNewsImageSrc({
                        imageKey: item.imageKey,
                        imageUrl: item.imageUrl,
                        fallbackImage: item.image,
                      });
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => selectBlock({ type: 'news', id: item.id })}
                          className={`text-left surface-card border border-hairline rounded-xl p-3 flex items-start gap-3 cursor-pointer ${selectionRing(active)}`}
                        >
                          {imgSrc && (
                            <div className="w-16 aspect-[16/10] rounded-md overflow-hidden surface-subtle shrink-0">
                              <img
                                src={imgSrc}
                                alt=""
                                aria-hidden="true"
                                className="w-full h-full object-cover"
                              />
                            </div>
                          )}
                          <div className="min-w-0 flex-1">
                            <p className="text-[11px] text-muted-ink truncate">
                              {item.meta?.status || 'published'} · {item.department}
                            </p>
                            <h3 className="text-xs font-semibold text-primary-ink line-clamp-2 leading-snug">
                              {item.title}
                            </h3>
                          </div>
                          <EditTag active={active} label="Edit" />
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Editable Events Section */}
              <div className="space-y-3 pt-4 border-t border-hairline">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="font-display text-lg font-semibold text-primary-ink">
                    Upcoming Meetings &amp; Events
                  </h2>
                  {canEditContent && (
                    <button
                      type="button"
                      onClick={createNewEvent}
                      className="text-xs font-semibold accent-text hover:underline inline-flex items-center gap-1 cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Add event</span>
                    </button>
                  )}
                </div>
                <div
                  className={`grid gap-2.5 ${
                    device === 'mobile' ? 'grid-cols-1' : 'grid-cols-1 sm:grid-cols-2'
                  }`}
                >
                  {previewEvents.map((evt) => {
                    const active = isSelected('event', evt.id);
                    return (
                      <button
                        key={evt.id}
                        type="button"
                        onClick={() => selectBlock({ type: 'event', id: evt.id })}
                        className={`text-left surface-card border border-hairline rounded-xl p-3.5 flex items-start gap-3 cursor-pointer ${selectionRing(active)}`}
                      >
                        <Calendar className="w-4 h-4 accent-text shrink-0 mt-0.5" aria-hidden="true" />
                        <div className="min-w-0 flex-1">
                          <p className="text-[11px] text-muted-ink tabular-nums">
                            {evt.dateDisplay} · {evt.timeDisplay}
                          </p>
                          <h3 className="text-xs sm:text-sm font-semibold text-primary-ink line-clamp-1">
                            {evt.title}
                          </h3>
                          <p className="text-[11px] text-secondary-ink truncate">{evt.accessibility}</p>
                        </div>
                        <EditTag active={active} label="Edit" />
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Editable Services Section */}
              <div className="space-y-3 pt-4 border-t border-hairline">
                <h2 className="font-display text-lg font-semibold text-primary-ink">
                  Featured Resident Services
                </h2>
                <div
                  className={`grid gap-2.5 ${
                    device === 'mobile' ? 'grid-cols-1' : 'grid-cols-2 sm:grid-cols-3'
                  }`}
                >
                  {previewServices.map((svc) => {
                    const active = isSelected('service', svc.id);
                    return (
                      <button
                        key={svc.id}
                        type="button"
                        onClick={() => selectBlock({ type: 'service', id: svc.id })}
                        className={`text-left surface-card border border-hairline rounded-xl p-3 space-y-1 cursor-pointer ${selectionRing(active)}`}
                      >
                        <p className="text-[10px] font-medium text-muted-ink truncate">
                          {svc.categoryLabel}
                        </p>
                        <h3 className="text-xs font-semibold text-primary-ink line-clamp-1">
                          {svc.title}
                        </h3>
                        <p className="text-[11px] text-secondary-ink line-clamp-2">
                          {svc.shortDesc}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Editable Department Profile Card */}
              {activePreviewDept && (
                <div className="space-y-3 pt-4 border-t border-hairline">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h2 className="font-display text-lg font-semibold text-primary-ink">
                      Department Page Header
                    </h2>
                    <select
                      aria-label="Choose department to preview"
                      value={activePreviewDept.id}
                      onChange={(e) => selectBlock({ type: 'department', id: e.target.value })}
                      className="min-h-[34px] px-2.5 rounded-lg surface-card border border-hairline text-xs text-primary-ink"
                    >
                      {visibleDepts.map((d) => (
                        <option key={d.id} value={d.id}>
                          {d.abbreviation} — {d.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <button
                    type="button"
                    onClick={() => selectBlock({ type: 'department', id: activePreviewDept.id })}
                    className={`w-full text-left surface-card border border-hairline rounded-xl p-4 cursor-pointer space-y-1.5 ${selectionRing(isSelected('department', activePreviewDept.id))}`}
                  >
                    <p className="text-xs font-medium text-muted-ink">
                      {activePreviewDept.category} · {activePreviewDept.abbreviation} ·{' '}
                      {activePreviewDept.phone}
                    </p>
                    <h3 className="font-display text-lg font-semibold text-primary-ink">
                      {activePreviewDept.name}
                    </h3>
                    <p className="text-xs sm:text-sm text-secondary-ink">
                      {activePreviewDept.mission}
                    </p>
                    <p className="text-[11px] text-muted-ink">
                      {activePreviewDept.address} · {activePreviewDept.hours}
                    </p>
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* RIGHT: Docked Live Inspector Panel */}
        <aside
          aria-label="Element inspector"
          className="lg:col-span-4 lg:sticky lg:top-20 surface-card border border-hairline rounded-2xl p-5 space-y-4"
        >
          <div className="flex items-center justify-between gap-2 pb-3 border-b border-hairline">
            <div>
              <p className="text-[11px] font-medium text-muted-ink uppercase tracking-wide">
                Inspector
              </p>
              <h3 className="text-base font-semibold text-primary-ink capitalize">
                Editing {selection.type}
              </h3>
            </div>
            {hasUnsavedChanges && (
              <button
                type="button"
                onClick={clearDrafts}
                className="text-xs font-medium text-muted-ink hover:text-primary-ink underline cursor-pointer"
              >
                Reset
              </button>
            )}
          </div>

          {/* NEWS INSPECTOR */}
          {selection.type === 'news' && currentNews && (
            <div className="space-y-3.5">
              {canEditContent && (
                <>
                  <label className="block text-xs font-medium text-muted-ink space-y-1">
                    <span>Headline</span>
                    <input
                      type="text"
                      maxLength={220}
                      value={currentNews.title}
                      onChange={(e) => setDraftNews({ ...currentNews, title: e.target.value })}
                      className="w-full min-h-[40px] px-3 rounded-lg surface-canvas border border-hairline text-sm text-primary-ink"
                    />
                  </label>
                  <label className="block text-xs font-medium text-muted-ink space-y-1">
                    <span>Summary</span>
                    <textarea
                      rows={2}
                      maxLength={500}
                      value={currentNews.deck}
                      onChange={(e) => setDraftNews({ ...currentNews, deck: e.target.value })}
                      className="w-full px-3 py-2 rounded-lg surface-canvas border border-hairline text-sm text-primary-ink"
                    />
                  </label>
                  <div className="grid grid-cols-2 gap-2.5">
                    <label className="text-xs font-medium text-muted-ink space-y-1">
                      <span>Department</span>
                      <input
                        type="text"
                        maxLength={80}
                        value={currentNews.department}
                        onChange={(e) =>
                          setDraftNews({ ...currentNews, department: e.target.value })
                        }
                        className="w-full min-h-[38px] px-2.5 rounded-lg surface-canvas border border-hairline text-xs text-primary-ink"
                      />
                    </label>
                    <label className="text-xs font-medium text-muted-ink space-y-1">
                      <span>Category</span>
                      <select
                        value={currentNews.category}
                        onChange={(e) => setDraftNews({ ...currentNews, category: e.target.value })}
                        className="w-full min-h-[38px] px-2 rounded-lg surface-canvas border border-hairline text-xs text-primary-ink"
                      >
                        {[
                          'Government',
                          'Transportation',
                          'Health & Social',
                          'Libraries & Education',
                          'Environment',
                        ].map((cat) => (
                          <option key={cat} value={cat}>
                            {cat}
                          </option>
                        ))}
                      </select>
                    </label>
                  </div>

                  {/* Photo Picker inside Inspector */}
                  <div className="surface-subtle border border-hairline rounded-xl p-3 space-y-2.5">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-primary-ink inline-flex items-center gap-1.5">
                        <ImageIcon className="w-3.5 h-3.5 accent-text" aria-hidden="true" />
                        <span>Photo</span>
                      </span>
                      {(currentNews.image || currentNews.imageKey || currentNews.imageUrl) && (
                        <button
                          type="button"
                          onClick={() =>
                            setDraftNews({
                              ...currentNews,
                              image: undefined,
                              imageKey: '',
                              imageUrl: '',
                              imageAlt: '',
                            })
                          }
                          className="text-[11px] font-medium text-muted-ink hover:text-primary-ink inline-flex items-center gap-0.5 cursor-pointer"
                        >
                          <X className="w-3 h-3" aria-hidden="true" />
                          <span>Remove</span>
                        </button>
                      )}
                    </div>

                    <div className="grid grid-cols-5 gap-1.5">
                      {COUNTY_PHOTO_LIBRARY.map((photo) => {
                        const selected =
                          currentNews.imageKey === photo.key && !currentNews.imageUrl?.trim();
                        return (
                          <button
                            key={photo.key}
                            type="button"
                            title={photo.label}
                            onClick={() =>
                              setDraftNews({
                                ...currentNews,
                                imageKey: photo.key,
                                imageUrl: '',
                                image: photo.src,
                                imageAlt: currentNews.imageAlt?.trim()
                                  ? currentNews.imageAlt
                                  : photo.defaultAlt,
                              })
                            }
                            className={`aspect-square rounded-md overflow-hidden border relative cursor-pointer ${
                              selected
                                ? 'border-[var(--accent-primary)] ring-2 ring-[var(--accent-primary)]'
                                : 'border-hairline'
                            }`}
                          >
                            <img
                              src={photo.src}
                              alt=""
                              aria-hidden="true"
                              className="w-full h-full object-cover"
                            />
                            {selected && (
                              <span className="absolute inset-0 bg-black/35 flex items-center justify-center text-white">
                                <Check className="w-3.5 h-3.5" aria-hidden="true" />
                              </span>
                            )}
                          </button>
                        );
                      })}
                    </div>

                    <input
                      type="url"
                      maxLength={500}
                      value={currentNews.imageUrl || ''}
                      onChange={(e) => {
                        const nextUrl = e.target.value;
                        setDraftNews({
                          ...currentNews,
                          imageUrl: nextUrl,
                          image:
                            isValidHttpsImageUrl(nextUrl) && nextUrl.trim()
                              ? nextUrl.trim()
                              : resolveNewsImageSrc({ imageKey: currentNews.imageKey }),
                        });
                      }}
                      placeholder="Or paste https:// photo URL"
                      className="w-full min-h-[36px] px-2.5 rounded-lg surface-canvas border border-hairline text-xs text-primary-ink"
                    />
                    {currentNews.imageUrl?.trim() &&
                      !isValidHttpsImageUrl(currentNews.imageUrl) && (
                        <p className="text-[11px] font-medium text-primary-ink flex items-center gap-1">
                          <AlertCircle className="w-3 h-3 shrink-0" aria-hidden="true" />
                          <span>Use a valid https:// URL (max 500 chars).</span>
                        </p>
                      )}

                    <input
                      type="text"
                      maxLength={300}
                      value={currentNews.imageAlt || ''}
                      onChange={(e) => setDraftNews({ ...currentNews, imageAlt: e.target.value })}
                      placeholder="Alt text describing photo"
                      className="w-full min-h-[36px] px-2.5 rounded-lg surface-canvas border border-hairline text-xs text-primary-ink"
                    />
                  </div>

                  <label className="block text-xs font-medium text-muted-ink space-y-1">
                    <span>Body paragraphs (blank line between)</span>
                    <textarea
                      rows={3}
                      value={currentNews.body.join('\n\n')}
                      onChange={(e) =>
                        setDraftNews({
                          ...currentNews,
                          body: e.target.value.split(/\n{2,}/).filter(Boolean),
                        })
                      }
                      className="w-full px-3 py-2 rounded-lg surface-canvas border border-hairline text-xs text-primary-ink"
                    />
                  </label>
                </>
              )}

              <InspectorActions
                busy={busy}
                status={currentNews.meta?.status || 'published'}
                canDelete={isAdmin && persistedIds.news.has(currentNews.id)}
                confirmDelete={confirmDelete}
                onAskDelete={() => setConfirmDelete(true)}
                onCancelDelete={() => setConfirmDelete(false)}
                onDelete={() =>
                  void onDeleteNews(currentNews.id, currentNews.title).then(clearDrafts)
                }
                onSave={(st) =>
                  void onSaveNews(
                    currentNews,
                    assignedDeptId === 'ALL' ? 'pio' : assignedDeptId,
                    st,
                  ).then(clearDrafts)
                }
              />
            </div>
          )}

          {/* ALERT INSPECTOR */}
          {selection.type === 'alert' && currentAlert && (
            <div className="space-y-3.5">
              {!isAdmin && (
                <p className="text-xs text-secondary-ink">
                  Global site-wide alert banners can only be modified by a Site Admin.
                </p>
              )}
              <label className="block text-xs font-medium text-muted-ink space-y-1">
                <span>Headline</span>
                <input
                  type="text"
                  disabled={!isAdmin}
                  maxLength={200}
                  value={currentAlert.title}
                  onChange={(e) => setDraftAlert({ ...currentAlert, title: e.target.value })}
                  className="w-full min-h-[40px] px-3 rounded-lg surface-canvas border border-hairline text-sm text-primary-ink disabled:opacity-60"
                />
              </label>
              <label className="block text-xs font-medium text-muted-ink space-y-1">
                <span>Detail</span>
                <textarea
                  rows={3}
                  disabled={!isAdmin}
                  maxLength={600}
                  value={currentAlert.detail}
                  onChange={(e) => setDraftAlert({ ...currentAlert, detail: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg surface-canvas border border-hairline text-sm text-primary-ink disabled:opacity-60"
                />
              </label>
              <div className="grid grid-cols-2 gap-2.5">
                <label className="text-xs font-medium text-muted-ink space-y-1">
                  <span>Level</span>
                  <select
                    disabled={!isAdmin}
                    value={currentAlert.level}
                    onChange={(e) =>
                      setDraftAlert({
                        ...currentAlert,
                        level: e.target.value as 'Notice' | 'Advisory',
                      })
                    }
                    className="w-full min-h-[38px] px-2 rounded-lg surface-canvas border border-hairline text-xs text-primary-ink"
                  >
                    <option value="Notice">Notice</option>
                    <option value="Advisory">Advisory</option>
                  </select>
                </label>
                <label className="text-xs font-medium text-muted-ink space-y-1">
                  <span>Link label</span>
                  <input
                    type="text"
                    disabled={!isAdmin}
                    maxLength={80}
                    value={currentAlert.actionText}
                    onChange={(e) =>
                      setDraftAlert({ ...currentAlert, actionText: e.target.value })
                    }
                    className="w-full min-h-[38px] px-2.5 rounded-lg surface-canvas border border-hairline text-xs text-primary-ink"
                  />
                </label>
              </div>
              {isAdmin && (
                <InspectorActions
                  busy={busy}
                  status={currentAlert.meta?.status || 'published'}
                  canDelete={persistedIds.alerts.has(currentAlert.id)}
                  confirmDelete={confirmDelete}
                  onAskDelete={() => setConfirmDelete(true)}
                  onCancelDelete={() => setConfirmDelete(false)}
                  onDelete={() =>
                    void onDeleteAlert(currentAlert.id, currentAlert.title).then(clearDrafts)
                  }
                  onSave={(st) => void onSaveAlert(currentAlert, st).then(clearDrafts)}
                />
              )}
            </div>
          )}

          {/* EVENT INSPECTOR */}
          {selection.type === 'event' && currentEvent && (
            <div className="space-y-3.5">
              {canEditContent && (
                <>
                  <label className="block text-xs font-medium text-muted-ink space-y-1">
                    <span>Event title</span>
                    <input
                      type="text"
                      maxLength={220}
                      value={currentEvent.title}
                      onChange={(e) => setDraftEvent({ ...currentEvent, title: e.target.value })}
                      className="w-full min-h-[40px] px-3 rounded-lg surface-canvas border border-hairline text-sm text-primary-ink"
                    />
                  </label>
                  <div className="grid grid-cols-2 gap-2.5">
                    <label className="text-xs font-medium text-muted-ink space-y-1">
                      <span>Date</span>
                      <input
                        type="text"
                        maxLength={60}
                        value={currentEvent.dateDisplay}
                        onChange={(e) =>
                          setDraftEvent({ ...currentEvent, dateDisplay: e.target.value })
                        }
                        className="w-full min-h-[38px] px-2.5 rounded-lg surface-canvas border border-hairline text-xs text-primary-ink"
                      />
                    </label>
                    <label className="text-xs font-medium text-muted-ink space-y-1">
                      <span>Time</span>
                      <input
                        type="text"
                        maxLength={60}
                        value={currentEvent.timeDisplay}
                        onChange={(e) =>
                          setDraftEvent({ ...currentEvent, timeDisplay: e.target.value })
                        }
                        className="w-full min-h-[38px] px-2.5 rounded-lg surface-canvas border border-hairline text-xs text-primary-ink"
                      />
                    </label>
                  </div>
                  <label className="block text-xs font-medium text-muted-ink space-y-1">
                    <span>Category</span>
                    <select
                      value={currentEvent.category}
                      onChange={(e) => {
                        const cat = e.target.value as Exclude<EventCategory, 'all'>;
                        const map: Record<Exclude<EventCategory, 'all'>, string> = {
                          hearing: 'Public Hearing',
                          community: 'Community',
                          library: 'Library',
                          recreation: 'Recreation',
                        };
                        setDraftEvent({ ...currentEvent, category: cat, categoryLabel: map[cat] });
                      }}
                      className="w-full min-h-[38px] px-2.5 rounded-lg surface-canvas border border-hairline text-xs text-primary-ink"
                    >
                      <option value="hearing">Public Hearing</option>
                      <option value="community">Community</option>
                      <option value="library">Library</option>
                      <option value="recreation">Recreation</option>
                    </select>
                  </label>
                  <label className="block text-xs font-medium text-muted-ink space-y-1">
                    <span>Location</span>
                    <input
                      type="text"
                      maxLength={240}
                      value={currentEvent.location}
                      onChange={(e) => setDraftEvent({ ...currentEvent, location: e.target.value })}
                      className="w-full min-h-[38px] px-2.5 rounded-lg surface-canvas border border-hairline text-xs text-primary-ink"
                    />
                  </label>
                  <label className="block text-xs font-medium text-muted-ink space-y-1">
                    <span>Accessibility note</span>
                    <input
                      type="text"
                      maxLength={300}
                      value={currentEvent.accessibility}
                      onChange={(e) =>
                        setDraftEvent({ ...currentEvent, accessibility: e.target.value })
                      }
                      className="w-full min-h-[38px] px-2.5 rounded-lg surface-canvas border border-hairline text-xs text-primary-ink"
                    />
                  </label>
                </>
              )}
              <InspectorActions
                busy={busy}
                status={currentEvent.meta?.status || 'published'}
                canDelete={isAdmin && persistedIds.events.has(currentEvent.id)}
                confirmDelete={confirmDelete}
                onAskDelete={() => setConfirmDelete(true)}
                onCancelDelete={() => setConfirmDelete(false)}
                onDelete={() =>
                  void onDeleteEvent(currentEvent.id, currentEvent.title).then(clearDrafts)
                }
                onSave={(st) =>
                  void onSaveEvent(
                    currentEvent,
                    assignedDeptId === 'ALL' ? 'pio' : assignedDeptId,
                    st,
                  ).then(clearDrafts)
                }
              />
            </div>
          )}

          {/* SERVICE INSPECTOR */}
          {selection.type === 'service' && currentService && (
            <div className="space-y-3.5">
              {canEditContent && (
                <>
                  <label className="block text-xs font-medium text-muted-ink space-y-1">
                    <span>Service title</span>
                    <input
                      type="text"
                      maxLength={180}
                      value={currentService.title}
                      onChange={(e) =>
                        setDraftService({ ...currentService, title: e.target.value })
                      }
                      className="w-full min-h-[40px] px-3 rounded-lg surface-canvas border border-hairline text-sm text-primary-ink"
                    />
                  </label>
                  <label className="block text-xs font-medium text-muted-ink space-y-1">
                    <span>Short description</span>
                    <textarea
                      rows={2}
                      maxLength={300}
                      value={currentService.shortDesc}
                      onChange={(e) =>
                        setDraftService({ ...currentService, shortDesc: e.target.value })
                      }
                      className="w-full px-3 py-2 rounded-lg surface-canvas border border-hairline text-xs text-primary-ink"
                    />
                  </label>
                  <label className="block text-xs font-medium text-muted-ink space-y-1">
                    <span>Category</span>
                    <select
                      value={currentService.category}
                      onChange={(e) =>
                        setDraftService({
                          ...currentService,
                          category: e.target.value as Exclude<ServiceCategory, 'all'>,
                        })
                      }
                      className="w-full min-h-[38px] px-2.5 rounded-lg surface-canvas border border-hairline text-xs text-primary-ink"
                    >
                      <option value="payments">Payments &amp; Taxes</option>
                      <option value="property">Property &amp; Trash</option>
                      <option value="transit">Transit &amp; Roads</option>
                      <option value="health">Health &amp; Social</option>
                      <option value="parks">Parks &amp; Libraries</option>
                      <option value="business">Business &amp; Permits</option>
                      <option value="jobs">Jobs &amp; Careers</option>
                    </select>
                  </label>
                </>
              )}
              <InspectorActions
                busy={busy}
                status={currentService.meta?.status || 'published'}
                canDelete={false}
                confirmDelete={false}
                onAskDelete={() => {}}
                onCancelDelete={() => {}}
                onDelete={() => {}}
                onSave={(st) => void onSaveService(currentService, st).then(clearDrafts)}
              />
            </div>
          )}

          {/* DEPARTMENT INSPECTOR */}
          {selection.type === 'department' && currentDept && (
            <div className="space-y-3.5">
              <label className="block text-xs font-medium text-muted-ink space-y-1">
                <span>Office mission</span>
                <textarea
                  rows={2}
                  disabled={!canEditContent}
                  maxLength={500}
                  value={currentDept.mission}
                  onChange={(e) => setDraftDept({ ...currentDept, mission: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg surface-canvas border border-hairline text-sm text-primary-ink disabled:opacity-60"
                />
              </label>
              <label className="block text-xs font-medium text-muted-ink space-y-1">
                <span>Phone</span>
                <input
                  type="text"
                  disabled={!canEditContent}
                  maxLength={80}
                  value={currentDept.phone}
                  onChange={(e) => setDraftDept({ ...currentDept, phone: e.target.value })}
                  className="w-full min-h-[38px] px-2.5 rounded-lg surface-canvas border border-hairline text-xs text-primary-ink"
                />
              </label>
              <label className="block text-xs font-medium text-muted-ink space-y-1">
                <span>Hours</span>
                <input
                  type="text"
                  disabled={!canEditContent}
                  maxLength={160}
                  value={currentDept.hours}
                  onChange={(e) => setDraftDept({ ...currentDept, hours: e.target.value })}
                  className="w-full min-h-[38px] px-2.5 rounded-lg surface-canvas border border-hairline text-xs text-primary-ink"
                />
              </label>
              <label className="block text-xs font-medium text-muted-ink space-y-1">
                <span>Address</span>
                <input
                  type="text"
                  disabled={!canEditContent}
                  maxLength={240}
                  value={currentDept.address}
                  onChange={(e) => setDraftDept({ ...currentDept, address: e.target.value })}
                  className="w-full min-h-[38px] px-2.5 rounded-lg surface-canvas border border-hairline text-xs text-primary-ink"
                />
              </label>
              {canEditContent && (
                <InspectorActions
                  busy={busy}
                  status={currentDept.meta?.status || 'published'}
                  canDelete={false}
                  confirmDelete={false}
                  onAskDelete={() => {}}
                  onCancelDelete={() => {}}
                  onDelete={() => {}}
                  onSave={(st) => void onSaveDepartment(currentDept, st).then(clearDrafts)}
                />
              )}
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}

function EditTag({
  active,
  label,
  floating = false,
}: {
  active: boolean;
  label: string;
  floating?: boolean;
}) {
  if (!active && !floating) {
    return (
      <span className="text-[10px] font-medium text-muted-ink shrink-0 inline-flex items-center gap-0.5">
        <Pencil className="w-3 h-3" aria-hidden="true" />
      </span>
    );
  }
  return (
    <span
      className={`${
        floating ? 'absolute top-2.5 left-2.5 z-10' : 'shrink-0'
      } px-2 py-0.5 rounded text-[10px] font-semibold inline-flex items-center gap-1 ${
        active ? 'btn-civic-primary' : 'surface-card text-primary-ink border border-hairline'
      }`}
    >
      <Pencil className="w-2.5 h-2.5" aria-hidden="true" />
      <span>{label}</span>
    </span>
  );
}

function InspectorActions({
  busy,
  status,
  canDelete,
  confirmDelete,
  onAskDelete,
  onCancelDelete,
  onDelete,
  onSave,
}: {
  busy: boolean;
  status: WorkflowStatus;
  canDelete: boolean;
  confirmDelete: boolean;
  onAskDelete: () => void;
  onCancelDelete: () => void;
  onDelete: () => void;
  onSave: (status: WorkflowStatus) => void;
}) {
  return (
    <div className="pt-3 border-t border-hairline space-y-2.5">
      <div className="grid grid-cols-4 gap-1.5" role="group" aria-label="Publish status actions">
        {STATUS_OPTIONS.map((opt) => (
          <button
            key={opt.id}
            type="button"
            disabled={busy}
            onClick={() => onSave(opt.id)}
            className={`min-h-[34px] px-1.5 rounded-lg text-[11px] font-semibold border cursor-pointer disabled:opacity-60 ${
              opt.id === status
                ? 'btn-civic-primary border-transparent'
                : 'surface-canvas border-hairline text-secondary-ink hover:text-primary-ink'
            }`}
          >
            {opt.label}
          </button>
        ))}
      </div>
      <div className="flex items-center gap-2">
        <button
          type="button"
          disabled={busy}
          onClick={() => onSave('published')}
          className="btn-civic-primary flex-1 min-h-[40px] px-4 rounded-lg text-sm font-semibold cursor-pointer disabled:opacity-60"
        >
          {busy ? 'Saving…' : 'Publish live'}
        </button>
        {canDelete &&
          (confirmDelete ? (
            <span className="inline-flex items-center gap-1.5 text-xs">
              <button
                type="button"
                disabled={busy}
                onClick={onDelete}
                className="underline font-semibold accent-text cursor-pointer"
              >
                Delete
              </button>
              <button
                type="button"
                onClick={onCancelDelete}
                className="underline text-muted-ink cursor-pointer"
              >
                No
              </button>
            </span>
          ) : (
            <button
              type="button"
              aria-label="Delete item"
              onClick={onAskDelete}
              className="min-w-[40px] min-h-[40px] rounded-lg border border-hairline flex items-center justify-center text-muted-ink hover:text-primary-ink cursor-pointer"
            >
              <Trash2 className="w-4 h-4" aria-hidden="true" />
            </button>
          ))}
      </div>
    </div>
  );
}

import { handleDataError, OperationType } from '../lib/firebase';
import {
  commitWrites,
  deleteRecord,
  listContent,
  listRecords,
  loadMyAccess,
  saveRecord,
  type DataWrite,
} from '../lib/dataClient';
import type {
  CMSAlert,
  CMSContentStore,
  CMSDepartment,
  CMSDocument,
  CMSDocumentType,
  CMSEvent,
  CMSHubMedia,
  CMSNewsItem,
  CMSPageBlock,
  CMSPageBlockType,
  CMSPageLayout,
  CMSRedirectRecord,
  CMSRevisionEntry,
  CMSService,
  RedirectDisposition,
  WorkflowStatus,
} from '../types/cms';
import type { EventCategory, ServiceCategory } from '../types/county';
import type { StaffRole } from '../components/FirebaseProvider';
import type { FeedbackStatus } from '../utils/feedback';
import { isValidHttpsImageUrl, resolveMediaImageSrc, resolveNewsImageSrc } from '../lib/countyMedia';

// Defensive payload limits kept in step with server/schema.ts, which enforces them
const ID_PATTERN = /^[a-zA-Z0-9_-]+$/;

function sanitizeId(raw: string, maxLen = 128, fallbackPrefix = 'item'): string {
  const cleaned = raw.trim().replace(/[^a-zA-Z0-9_-]+/g, '-').replace(/^-+|-+$/g, '');
  const candidate = cleaned.slice(0, maxLen);
  if (candidate && ID_PATTERN.test(candidate)) return candidate;
  return `${fallbackPrefix}-${Date.now()}`.slice(0, maxLen);
}

function clip(val: string | undefined, maxLen: number, fallback = ''): string {
  const s = (val ?? '').trim();
  const base = s.length > 0 ? s : fallback;
  return base.slice(0, maxLen);
}

function clipList(items: string[] | undefined, maxItems: number, maxItemLen = 400): string[] {
  if (!Array.isArray(items)) return [];
  return items
    .map((x) => String(x || '').trim().slice(0, maxItemLen))
    .filter(Boolean)
    .slice(0, maxItems);
}

function clipIsoDate(val: string | undefined): string {
  const s = (val ?? '').trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return s;
  return '';
}

function formatTs(ts: unknown, fallback = 'Recent'): string {
  if (typeof ts === 'string' && !Number.isNaN(Date.parse(ts))) {
    return new Date(ts).toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
    });
  }
  return fallback;
}

export interface StaffUserRecord {
  uid: string;
  email: string;
  displayName: string;
  role: StaffRole;
  departmentId: string;
  active: boolean;
  updatedAtLabel: string;
}

export interface StaffRequestRecord {
  uid: string;
  email: string;
  displayName: string;
  requestedDepartmentId: string;
  reason: string;
  status: 'pending' | 'approved' | 'declined';
  createdAtLabel: string;
}

export interface CMSDataBundle {
  alerts: CMSAlert[];
  news: CMSNewsItem[];
  events: CMSEvent[];
  services: CMSService[];
  departments: CMSDepartment[];
  revisions: CMSRevisionEntry[];
}

export interface EditorActor {
  uid: string;
  displayName: string;
}

function mapAlertDoc(id: string, d: Record<string, unknown>): CMSAlert {
  return {
    id,
    level: d.level === 'Advisory' ? 'Advisory' : 'Notice',
    title: String(d.title || ''),
    detail: String(d.detail || ''),
    effectiveDate: String(d.effectiveDate || ''),
    actionText: String(d.actionText || 'Learn more'),
    targetSection: String(d.targetSection || '#alerts'),
    meta: {
      status: (d.status as WorkflowStatus) || 'published',
      updatedAt: formatTs(d.updatedAt, String(d.effectiveDate || 'Recent')),
      updatedBy: String(d.updatedByName || 'County Staff'),
      reviewDueDate: typeof d.reviewDueDate === 'string' && d.reviewDueDate ? d.reviewDueDate : undefined,
      expiresAt: typeof d.expiresAt === 'string' && d.expiresAt ? d.expiresAt : undefined,
    },
  };
}

function mapNewsDoc(
  id: string,
  d: Record<string, unknown>,
  defaultsById: Map<string, CMSNewsItem>,
): CMSNewsItem {
  const base = defaultsById.get(id);
  const imageKey = typeof d.imageKey === 'string' && d.imageKey ? d.imageKey : undefined;
  const imageUrl = typeof d.imageUrl === 'string' && d.imageUrl ? d.imageUrl : undefined;
  return {
    id,
    title: String(d.title || ''),
    deck: String(d.deck || ''),
    body: Array.isArray(d.body) ? d.body.map(String) : [],
    category: String(d.category || 'Government'),
    date: String(d.date || ''),
    readTime: String(d.readTime || '2 min read'),
    department: String(d.department || 'PIO'),
    imageKey: imageKey ?? base?.imageKey,
    imageUrl: imageUrl ?? base?.imageUrl,
    image: resolveNewsImageSrc({
      imageKey: imageKey ?? base?.imageKey,
      imageUrl: imageUrl ?? base?.imageUrl,
      fallbackImage: base?.image,
    }),
    imageAlt: String(d.imageAlt ?? base?.imageAlt ?? ''),
    featured: Boolean(d.featured),
    meta: {
      status: (d.status as WorkflowStatus) || 'published',
      updatedAt: formatTs(d.updatedAt, String(d.date || 'Recent')),
      updatedBy: String(d.updatedByName || 'County Staff'),
      reviewDueDate: typeof d.reviewDueDate === 'string' && d.reviewDueDate ? d.reviewDueDate : undefined,
      expiresAt: typeof d.expiresAt === 'string' && d.expiresAt ? d.expiresAt : undefined,
    },
  };
}

function mapEventDoc(id: string, d: Record<string, unknown>): CMSEvent {
  return {
    id,
    title: String(d.title || ''),
    dateDisplay: String(d.dateDisplay || ''),
    isoStart: String(d.isoStart || '20270204T183000'),
    isoEnd: String(d.isoEnd || '20270204T200000'),
    timeDisplay: String(d.timeDisplay || ''),
    location: String(d.location || ''),
    category: (d.category as Exclude<EventCategory, 'all'>) || 'community',
    categoryLabel: String(d.categoryLabel || 'Community'),
    summary: String(d.summary || ''),
    accessibility: String(d.accessibility || 'Step-free entrance · Accommodations on request'),
    meta: {
      status: (d.status as WorkflowStatus) || 'published',
      updatedAt: formatTs(d.updatedAt, String(d.dateDisplay || 'Recent')),
      updatedBy: String(d.updatedByName || 'County Staff'),
      reviewDueDate: typeof d.reviewDueDate === 'string' && d.reviewDueDate ? d.reviewDueDate : undefined,
      expiresAt: typeof d.expiresAt === 'string' && d.expiresAt ? d.expiresAt : undefined,
    },
  };
}

function mapServiceDoc(id: string, d: Record<string, unknown>): CMSService {
  return {
    id,
    title: String(d.title || ''),
    shortDesc: String(d.shortDesc || ''),
    category: (d.category as Exclude<ServiceCategory, 'all'>) || 'payments',
    categoryLabel: String(d.categoryLabel || 'Payments'),
    departmentId: String(d.departmentId || 'pio'),
    departmentName: String(d.departmentName || 'Montgomery County'),
    estimatedTime: String(d.estimatedTime || '5–10 minutes'),
    fee: String(d.fee || 'Varies'),
    summary: String(d.summary || ''),
    steps: Array.isArray(d.steps) ? d.steps.map(String) : [],
    requiredDocs: Array.isArray(d.requiredDocs) ? d.requiredDocs.map(String) : [],
    phone: String(d.phone || '311'),
    tty: d.tty ? String(d.tty) : undefined,
    hours: String(d.hours || 'Mon–Fri, 8:30 AM – 5:00 PM'),
    onlineAvailable: Boolean(d.onlineAvailable),
    actionLabel: String(d.actionLabel || 'View guide'),
    keywords: Array.isArray(d.keywords) ? d.keywords.map(String) : [],
    mc311Topic: d.mc311Topic ? String(d.mc311Topic) : undefined,
    meta: {
      status: (d.status as WorkflowStatus) || 'published',
      updatedAt: formatTs(d.updatedAt, 'Recent'),
      updatedBy: String(d.updatedByName || 'County Staff'),
      reviewDueDate: typeof d.reviewDueDate === 'string' && d.reviewDueDate ? d.reviewDueDate : undefined,
      expiresAt: typeof d.expiresAt === 'string' && d.expiresAt ? d.expiresAt : undefined,
    },
  };
}

function mapDocumentDoc(id: string, d: Record<string, unknown>): CMSDocument {
  const rawType = String(d.docType || 'pdf');
  const docType: CMSDocumentType =
    rawType === 'form' || rawType === 'policy' || rawType === 'media' ? rawType : 'pdf';
  return {
    id,
    title: String(d.title || ''),
    docType,
    departmentId: String(d.departmentId || 'pio'),
    departmentName: String(d.departmentName || 'Montgomery County'),
    summary: String(d.summary || ''),
    extractedText: String(d.extractedText || ''),
    fileUrl: typeof d.fileUrl === 'string' && d.fileUrl ? d.fileUrl : undefined,
    fileName: typeof d.fileName === 'string' && d.fileName ? d.fileName : undefined,
    fileSizeLabel: typeof d.fileSizeLabel === 'string' && d.fileSizeLabel ? d.fileSizeLabel : undefined,
    altText: String(d.altText || ''),
    wcagVerified: Boolean(d.wcagVerified),
    meta: {
      status: (d.status as WorkflowStatus) || 'published',
      updatedAt: formatTs(d.updatedAt, 'Recent'),
      updatedBy: String(d.updatedByName || 'County Staff'),
      reviewDueDate: typeof d.reviewDueDate === 'string' && d.reviewDueDate ? d.reviewDueDate : undefined,
      expiresAt: typeof d.expiresAt === 'string' && d.expiresAt ? d.expiresAt : undefined,
    },
  };
}

function mapHubMediaDoc(
  id: string,
  d: Record<string, unknown>,
  defaultsById: Map<string, CMSHubMedia>,
): CMSHubMedia {
  const base = defaultsById.get(id);
  const imageKey = typeof d.imageKey === 'string' && d.imageKey ? d.imageKey : undefined;
  const imageUrl = typeof d.imageUrl === 'string' && d.imageUrl ? d.imageUrl : undefined;
  return {
    id,
    hubLabel: String(d.hubLabel || base?.hubLabel || id),
    departmentId: String(d.departmentId || base?.departmentId || 'pio'),
    imageKey: imageKey ?? base?.imageKey,
    imageUrl: imageUrl ?? base?.imageUrl ?? '',
    imageAlt: String(d.imageAlt || base?.imageAlt || ''),
    caption: typeof d.caption === 'string' ? d.caption : base?.caption,
    meta: {
      status: (d.status as WorkflowStatus) || 'published',
      updatedAt: formatTs(d.updatedAt, 'Live CMS'),
      updatedBy: String(d.updatedByName || 'County Staff'),
    },
  };
}

const VALID_BLOCK_TYPES = new Set<CMSPageBlockType>([
  'callout',
  'photo-story',
  'stats-strip',
  'quick-links',
  'faq-list',
  'rich-text',
]);

function sanitizePageBlocks(rawBlocks: unknown): CMSPageBlock[] {
  if (!Array.isArray(rawBlocks)) return [];
  const cleaned: CMSPageBlock[] = [];
  for (const item of rawBlocks.slice(0, 12)) {
    if (!item || typeof item !== 'object') continue;
    const b = item as Record<string, unknown>;
    const rawType = String(b.type || 'rich-text') as CMSPageBlockType;
    const type: CMSPageBlockType = VALID_BLOCK_TYPES.has(rawType) ? rawType : 'rich-text';
    const rawUrl = typeof b.imageUrl === 'string' ? b.imageUrl.trim() : '';
    const safeUrl = rawUrl && isValidHttpsImageUrl(rawUrl) ? rawUrl.slice(0, 500) : '';
    const safeImageKey =
      typeof b.imageKey === 'string'
        ? b.imageKey.trim().replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 64)
        : '';

    const block: CMSPageBlock = {
      id: sanitizeId(String(b.id || `blk-${cleaned.length + 1}`), 64, 'blk'),
      type,
      slot: b.slot === 'bottom' ? 'bottom' : 'top',
      visible: b.visible !== false,
      eyebrow: typeof b.eyebrow === 'string' ? b.eyebrow.trim().slice(0, 100) : undefined,
      title: clip(typeof b.title === 'string' ? b.title : '', 180, 'Section heading'),
      body: typeof b.body === 'string' ? b.body.trim().slice(0, 1400) : undefined,
      tone: b.tone === 'notice' || b.tone === 'accent' ? b.tone : 'neutral',
      imageKey: safeImageKey || undefined,
      imageUrl: safeUrl || undefined,
      imageAlt: typeof b.imageAlt === 'string' ? b.imageAlt.trim().slice(0, 300) : undefined,
      imageAlign: b.imageAlign === 'left' ? 'left' : 'right',
      ctaLabel: typeof b.ctaLabel === 'string' ? b.ctaLabel.trim().slice(0, 80) : undefined,
      ctaTarget: typeof b.ctaTarget === 'string' ? b.ctaTarget.trim().slice(0, 200) : undefined,
    };

    if (Array.isArray(b.bullets)) {
      block.bullets = b.bullets
        .map((x) => String(x || '').trim().slice(0, 240))
        .filter(Boolean)
        .slice(0, 8);
    }
    if (Array.isArray(b.stats)) {
      block.stats = b.stats
        .slice(0, 4)
        .filter((s): s is Record<string, unknown> => Boolean(s && typeof s === 'object'))
        .map((s) => ({
          value: clip(String(s.value || ''), 32, '—'),
          label: clip(String(s.label || ''), 80, 'Metric'),
          note: typeof s.note === 'string' ? s.note.trim().slice(0, 100) : undefined,
        }));
    }
    if (Array.isArray(b.links)) {
      block.links = b.links
        .slice(0, 6)
        .filter((l): l is Record<string, unknown> => Boolean(l && typeof l === 'object'))
        .map((l) => ({
          title: clip(String(l.title || ''), 120, 'County resource'),
          description: clip(String(l.description || ''), 240, ''),
          actionLabel: clip(String(l.actionLabel || ''), 60, 'Open'),
          target: clip(String(l.target || ''), 200, '#mc311'),
        }));
    }
    if (Array.isArray(b.faqs)) {
      block.faqs = b.faqs
        .slice(0, 8)
        .filter((f): f is Record<string, unknown> => Boolean(f && typeof f === 'object'))
        .map((f) => ({
          question: clip(String(f.question || ''), 200, 'Question'),
          answer: clip(String(f.answer || ''), 700, ''),
        }));
    }

    cleaned.push(block);
  }
  return cleaned;
}

function mapPageLayoutDoc(id: string, d: Record<string, unknown>): CMSPageLayout {
  let parsedBlocks: CMSPageBlock[] = [];
  if (typeof d.blocksJson === 'string' && d.blocksJson.trim()) {
    try {
      parsedBlocks = sanitizePageBlocks(JSON.parse(d.blocksJson));
    } catch {
      parsedBlocks = [];
    }
  }
  return {
    id,
    pageTitle: String(d.pageTitle || id),
    departmentId: String(d.departmentId || 'pio'),
    heroKicker: typeof d.heroKicker === 'string' && d.heroKicker ? d.heroKicker : undefined,
    heroTitle: typeof d.heroTitle === 'string' && d.heroTitle ? d.heroTitle : undefined,
    heroSubtitle: typeof d.heroSubtitle === 'string' && d.heroSubtitle ? d.heroSubtitle : undefined,
    heroImageKey: typeof d.heroImageKey === 'string' && d.heroImageKey ? d.heroImageKey : undefined,
    heroImageUrl: typeof d.heroImageUrl === 'string' && d.heroImageUrl ? d.heroImageUrl : undefined,
    heroImageAlt: typeof d.heroImageAlt === 'string' && d.heroImageAlt ? d.heroImageAlt : undefined,
    heroCaption: typeof d.heroCaption === 'string' && d.heroCaption ? d.heroCaption : undefined,
    blocks: parsedBlocks,
    meta: {
      status: (d.status as WorkflowStatus) || 'published',
      updatedAt: formatTs(d.updatedAt, 'Live CMS'),
      updatedBy: String(d.updatedByName || 'County Staff'),
    },
  };
}

function mapDepartmentDoc(
  id: string,
  d: Record<string, unknown>,
  defaultsById: Map<string, CMSDepartment>,
): CMSDepartment {
  const base = defaultsById.get(id);
  const heroImageKey = typeof d.heroImageKey === 'string' && d.heroImageKey ? d.heroImageKey : undefined;
  const heroImageUrl = typeof d.heroImageUrl === 'string' && d.heroImageUrl ? d.heroImageUrl : undefined;
  const resolvedHero =
    heroImageUrl || heroImageKey
      ? resolveMediaImageSrc({
          imageKey: heroImageKey,
          imageUrl: heroImageUrl,
          fallbackImage: base?.heroImage,
        })
      : base?.heroImage;
  return {
    ...(base || {
      id,
      name: String(d.name || id),
      abbreviation: String(d.abbreviation || id.toUpperCase()),
      mission: String(d.mission || ''),
      phone: String(d.phone || '311'),
      tty: String(d.tty || '711'),
      email: String(d.email || 'mc311@montgomerycountymd.gov'),
      address: String(d.address || '101 Monroe Street, Rockville, MD 20850'),
      hours: String(d.hours || 'Mon–Fri, 8:30 AM – 5:00 PM'),
      servicesCount: Number(d.servicesCount || 0),
      category: String(d.category || 'Operations'),
    }),
    id,
    name: String(d.name || base?.name || id),
    abbreviation: String(d.abbreviation || base?.abbreviation || id.toUpperCase()),
    mission: String(d.mission || base?.mission || ''),
    phone: String(d.phone || base?.phone || '311'),
    tty: String(d.tty || base?.tty || '711'),
    email: String(d.email || base?.email || ''),
    address: String(d.address || base?.address || ''),
    hours: String(d.hours || base?.hours || ''),
    servicesCount: Number(d.servicesCount ?? base?.servicesCount ?? 0),
    category: String(d.category || base?.category || 'Operations'),
    overview: d.overview ? String(d.overview) : base?.overview,
    accessibilityNote: d.accessibilityNote ? String(d.accessibilityNote) : base?.accessibilityNote,
    languagesNote: d.languagesNote ? String(d.languagesNote) : base?.languagesNote,
    responseNote: d.responseNote ? String(d.responseNote) : base?.responseNote,
    heroImageKey: heroImageKey ?? base?.heroImageKey,
    heroImageUrl: heroImageUrl ?? base?.heroImageUrl,
    heroImage: resolvedHero,
    heroImageAlt:
      typeof d.heroImageAlt === 'string' && d.heroImageAlt.trim()
        ? d.heroImageAlt
        : base?.heroImageAlt,
    meta: {
      status: (d.status as WorkflowStatus) || 'published',
      updatedAt: formatTs(d.updatedAt, 'Live CMS'),
      updatedBy: String(d.updatedByName || 'County Staff'),
    },
  };
}

/** Stored items replace built-in ones with the same id. Archived built-in items are dropped. */
function mergeById<T extends { id: string }>(
  builtIn: T[],
  overrides: T[],
  archivedIds?: ReadonlySet<string>,
): T[] {
  const defaults = archivedIds ? builtIn.filter((item) => !archivedIds.has(item.id)) : builtIn;
  const byId = new Map<string, T>();
  for (const item of defaults) byId.set(item.id, item);
  for (const item of overrides) byId.set(item.id, item);
  const overrideIds = new Set(overrides.map((o) => o.id));
  const newFirst = overrides.filter((o) => !defaults.some((d) => d.id === o.id));
  const mergedDefaults = defaults.map((d) => (overrideIds.has(d.id) ? byId.get(d.id)! : d));
  return [...newFirst, ...mergedDefaults];
}

export async function loadPortalCMSContent(
  defaults: CMSContentStore,
  includeUnpublished: boolean,
): Promise<{
  store: CMSContentStore;
  persistedCount: number;
  persistedIds: {
    alerts: Set<string>;
    news: Set<string>;
    events: Set<string>;
    services: Set<string>;
    departments: Set<string>;
    documents: Set<string>;
    hubMedia: Set<string>;
    pageLayouts: Set<string>;
  };
}> {
  const archived: Record<string, ReadonlySet<string>> = {};
  const readCol = async (colName: string, maxDocs: number) => {
    try {
      const { records, archivedIds } = await listContent(colName, {
        all: includeUnpublished,
        limit: maxDocs,
      });
      archived[colName] = new Set(archivedIds);
      return records;
    } catch (err) {
      handleDataError(err, OperationType.LIST, colName);
    }
  };

  const [
    alertsRows,
    newsRows,
    eventsRows,
    servicesRows,
    deptsRows,
    docsRows,
    hubMediaRows,
    pageLayoutsRows,
  ] = await Promise.all([
    readCol('cms_alerts', 30),
    readCol('cms_news', 60),
    readCol('cms_events', 60),
    readCol('cms_services', 60),
    readCol('cms_departments', 60),
    readCol('cms_documents', 80),
    readCol('cms_hub_media', 30),
    readCol('cms_page_layouts', 80),
  ]);

  let revisions: CMSRevisionEntry[] = [];
  if (includeUnpublished) {
    try {
      const rows = await listRecords('cms_revisions', { all: true, limit: 40 });
      revisions = rows.map((d) => {
        return {
          id: d.id,
          timestamp: formatTs(d.createdAt, 'Just now'),
          editor: String(d.editorName || 'County Staff'),
          contentType: (d.contentType as CMSRevisionEntry['contentType']) || 'alert',
          title: String(d.title || ''),
          action: String(d.action || ''),
        };
      });
    } catch (err) {
      handleDataError(err, OperationType.LIST, 'cms_revisions');
    }
  }

  const defaultNewsMap = new Map(defaults.news.map((n) => [n.id, n]));
  const defaultDeptMap = new Map(defaults.departments.map((d) => [d.id, d]));
  const defaultHubMediaMap = new Map(defaults.hubMedia.map((h) => [h.id, h]));

  const remoteAlerts = alertsRows.map((d) => mapAlertDoc(d.id, d));
  const remoteNews = newsRows.map((d) => mapNewsDoc(d.id, d, defaultNewsMap));
  const remoteEvents = eventsRows.map((d) => mapEventDoc(d.id, d));
  const remoteServices = servicesRows.map((d) => mapServiceDoc(d.id, d));
  const remoteDepts = deptsRows.map((d) => mapDepartmentDoc(d.id, d, defaultDeptMap));
  const remoteDocs = docsRows.map((d) => mapDocumentDoc(d.id, d));
  const remoteHubMedia = hubMediaRows.map((d) =>
    mapHubMediaDoc(d.id, d, defaultHubMediaMap),
  );
  const remotePageLayouts = pageLayoutsRows.map((d) => mapPageLayoutDoc(d.id, d));

  const persistedIds = {
    alerts: new Set(remoteAlerts.map((x) => x.id)),
    news: new Set(remoteNews.map((x) => x.id)),
    events: new Set(remoteEvents.map((x) => x.id)),
    services: new Set(remoteServices.map((x) => x.id)),
    departments: new Set(remoteDepts.map((x) => x.id)),
    documents: new Set(remoteDocs.map((x) => x.id)),
    hubMedia: new Set(remoteHubMedia.map((x) => x.id)),
    pageLayouts: new Set(remotePageLayouts.map((x) => x.id)),
  };

  const persistedCount =
    remoteAlerts.length +
    remoteNews.length +
    remoteEvents.length +
    remoteServices.length +
    remoteDepts.length +
    remoteDocs.length +
    remoteHubMedia.length +
    remotePageLayouts.length;

  return {
    persistedCount,
    persistedIds,
    store: {
      alerts: mergeById(defaults.alerts, remoteAlerts, archived.cms_alerts),
      news: mergeById(defaults.news, remoteNews, archived.cms_news),
      events: mergeById(defaults.events, remoteEvents, archived.cms_events),
      services: mergeById(defaults.services, remoteServices, archived.cms_services),
      // Built-in departments stay: pages and links across the site open them by id.
      departments: mergeById(defaults.departments, remoteDepts),
      documents: mergeById(defaults.documents, remoteDocs, archived.cms_documents),
      hubMedia: mergeById(defaults.hubMedia, remoteHubMedia),
      pageLayouts: mergeById(defaults.pageLayouts, remotePageLayouts),
      revisions,
    },
  };
}

async function writeRevision(
  actor: EditorActor,
  contentType:
    | 'alert'
    | 'news'
    | 'event'
    | 'service'
    | 'department'
    | 'staff'
    | 'seed'
    | 'redirect'
    | 'document'
    | 'hub_media'
    | 'page_layout',
  docId: string,
  title: string,
  action: string,
) {
  const revId = sanitizeId(`rev-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`);
  const path = `cms_revisions/${revId}`;
  try {
    await commitWrites([
      {
        op: 'create',
        collection: 'cms_revisions',
        id: revId,
        data: {
          editorName: clip(actor.displayName, 120, 'County Staff'),
          contentType,
          docId: sanitizeId(docId),
          title: clip(title, 240, 'Untitled update'),
          action: clip(action, 80, 'Updated'),
        },
      },
    ]);
  } catch (err) {
    handleDataError(err, OperationType.CREATE, path);
  }
}

export async function saveAlertToDatabase(
  draft: CMSAlert,
  status: WorkflowStatus,
  actor: EditorActor,
  existsInDb: boolean,
): Promise<void> {
  const id = sanitizeId(draft.id, 128, 'alert');
  const commonFields = {
    level: draft.level === 'Advisory' ? 'Advisory' : 'Notice',
    title: clip(draft.title, 200, 'County Notice'),
    detail: clip(draft.detail, 600, 'Updates available online.'),
    effectiveDate: clip(draft.effectiveDate, 60, 'Dec 2026'),
    actionText: clip(draft.actionText, 80, 'Learn more'),
    targetSection: clip(draft.targetSection, 120, '#alerts'),
    status,
    reviewDueDate: clipIsoDate(draft.meta?.reviewDueDate),
    expiresAt: clipIsoDate(draft.meta?.expiresAt),
    updatedByName: clip(actor.displayName, 120, 'County Staff'),
  };

  try {
    await saveRecord('cms_alerts', id, commonFields, existsInDb);
  } catch (err) {
    handleDataError(err, existsInDb ? OperationType.UPDATE : OperationType.CREATE, `cms_alerts/${id}`);
  }
  await writeRevision(actor, 'alert', id, commonFields.title, status);
}

export async function deleteCMSDoc(
  colName: 'cms_alerts' | 'cms_news' | 'cms_events' | 'cms_services',
  id: string,
  title: string,
  contentType: 'alert' | 'news' | 'event' | 'service',
  actor: EditorActor,
): Promise<void> {
  const safeId = sanitizeId(id);
  try {
    await deleteRecord(colName, safeId);
  } catch (err) {
    handleDataError(err, OperationType.DELETE, `${colName}/${safeId}`);
  }
  await writeRevision(actor, contentType, safeId, title, 'Deleted');
}

export async function saveNewsToDatabase(
  draft: CMSNewsItem,
  departmentId: string,
  status: WorkflowStatus,
  actor: EditorActor,
  existsInDb: boolean,
): Promise<void> {
  const id = sanitizeId(draft.id, 128, 'news');
  const safeDeptId = sanitizeId(departmentId, 64, 'pio');
  const cleanedUrl = (draft.imageUrl || '').trim();
  if (cleanedUrl && !isValidHttpsImageUrl(cleanedUrl)) {
    throw new Error('News photo URL must start with https:// and be 500 characters or fewer.');
  }
  const safeImageKey = (draft.imageKey || '')
    .trim()
    .replace(/[^a-zA-Z0-9_-]/g, '')
    .slice(0, 64);

  const editableFields = {
    title: clip(draft.title, 220, 'County Announcement'),
    deck: clip(draft.deck, 500, 'Details from Montgomery County.'),
    body: clipList(draft.body, 30, 1200),
    category: clip(draft.category, 80, 'Government'),
    date: clip(draft.date, 60, 'December 2026'),
    readTime: clip(draft.readTime, 40, '2 min read'),
    department: clip(draft.department, 80, 'PIO'),
    imageKey: safeImageKey,
    imageUrl: cleanedUrl.slice(0, 500),
    imageAlt: clip(draft.imageAlt, 300, ''),
    featured: Boolean(draft.featured),
    status,
    reviewDueDate: clipIsoDate(draft.meta?.reviewDueDate),
    expiresAt: clipIsoDate(draft.meta?.expiresAt),
    updatedByName: clip(actor.displayName, 120, 'County Staff'),
  };

  try {
    await saveRecord('cms_news', id, editableFields, existsInDb, { departmentId: safeDeptId });
  } catch (err) {
    handleDataError(err, existsInDb ? OperationType.UPDATE : OperationType.CREATE, `cms_news/${id}`);
  }
  await writeRevision(actor, 'news', id, editableFields.title, status);
}

export async function saveEventToDatabase(
  draft: CMSEvent,
  departmentId: string,
  status: WorkflowStatus,
  actor: EditorActor,
  existsInDb: boolean,
): Promise<void> {
  const id = sanitizeId(draft.id, 128, 'evt');
  const safeDeptId = sanitizeId(departmentId, 64, 'pio');
  const editableFields = {
    title: clip(draft.title, 220, 'County Event'),
    dateDisplay: clip(draft.dateDisplay, 60, 'TBD'),
    isoStart: clip(draft.isoStart, 32, '20270204T183000'),
    isoEnd: clip(draft.isoEnd, 32, '20270204T200000'),
    timeDisplay: clip(draft.timeDisplay, 60, '6:00 PM'),
    location: clip(draft.location, 240, 'Rockville, MD'),
    category: draft.category,
    categoryLabel: clip(draft.categoryLabel, 60, 'Community'),
    summary: clip(draft.summary, 800, 'Public event details.'),
    accessibility: clip(draft.accessibility, 300, 'Step-free entrance · Accommodations on request'),
    status,
    reviewDueDate: clipIsoDate(draft.meta?.reviewDueDate),
    expiresAt: clipIsoDate(draft.meta?.expiresAt),
    updatedByName: clip(actor.displayName, 120, 'County Staff'),
  };

  try {
    await saveRecord('cms_events', id, editableFields, existsInDb, { departmentId: safeDeptId });
  } catch (err) {
    handleDataError(err, existsInDb ? OperationType.UPDATE : OperationType.CREATE, `cms_events/${id}`);
  }
  await writeRevision(actor, 'event', id, editableFields.title, status);
}

export async function saveServiceToDatabase(
  draft: CMSService,
  status: WorkflowStatus,
  actor: EditorActor,
  existsInDb: boolean,
): Promise<void> {
  const id = sanitizeId(draft.id, 128, 'svc');
  const safeDeptId = sanitizeId(draft.departmentId, 64, 'pio');
  const editableFields = {
    title: clip(draft.title, 180, 'County Service'),
    shortDesc: clip(draft.shortDesc, 300, 'Resident service guide.'),
    category: draft.category,
    categoryLabel: clip(draft.categoryLabel, 80, 'Services'),
    departmentName: clip(draft.departmentName, 120, 'Montgomery County'),
    estimatedTime: clip(draft.estimatedTime, 80, '5–10 minutes'),
    fee: clip(draft.fee, 120, 'Varies'),
    summary: clip(draft.summary || draft.shortDesc, 1200, 'Service summary.'),
    steps: clipList(draft.steps, 20, 300),
    requiredDocs: clipList(draft.requiredDocs, 20, 200),
    phone: clip(draft.phone, 60, '311'),
    tty: clip(draft.tty, 60, '711'),
    hours: clip(draft.hours, 120, 'Mon–Fri, 8:30 AM – 5:00 PM'),
    onlineAvailable: Boolean(draft.onlineAvailable),
    actionLabel: clip(draft.actionLabel, 80, 'View guide'),
    keywords: clipList(draft.keywords, 30, 80),
    mc311Topic: clip(draft.mc311Topic, 120, ''),
    status,
    reviewDueDate: clipIsoDate(draft.meta?.reviewDueDate),
    expiresAt: clipIsoDate(draft.meta?.expiresAt),
    updatedByName: clip(actor.displayName, 120, 'County Staff'),
  };

  try {
    await saveRecord('cms_services', id, editableFields, existsInDb, { departmentId: safeDeptId });
  } catch (err) {
    handleDataError(err, existsInDb ? OperationType.UPDATE : OperationType.CREATE, `cms_services/${id}`);
  }
  await writeRevision(actor, 'service', id, editableFields.title, status);
}

export async function saveDepartmentToDatabase(
  draft: CMSDepartment,
  status: WorkflowStatus,
  actor: EditorActor,
  existsInDb: boolean,
): Promise<void> {
  const id = sanitizeId(draft.id, 64, 'dept');
  const cleanedHeroUrl = (draft.heroImageUrl || '').trim();
  if (cleanedHeroUrl && !isValidHttpsImageUrl(cleanedHeroUrl)) {
    throw new Error('Department hero photo URL must start with https:// and be 500 characters or fewer.');
  }
  const safeHeroKey = (draft.heroImageKey || '')
    .trim()
    .replace(/[^a-zA-Z0-9_-]/g, '')
    .slice(0, 64);

  const editableFields = {
    name: clip(draft.name, 160, 'County Office'),
    abbreviation: clip(draft.abbreviation, 32, 'MCG'),
    mission: clip(draft.mission, 500, 'Public service mission.'),
    phone: clip(draft.phone, 80, '311'),
    tty: clip(draft.tty, 80, '711'),
    email: clip(draft.email, 160, 'mc311@montgomerycountymd.gov'),
    address: clip(draft.address, 240, '101 Monroe Street, Rockville, MD 20850'),
    hours: clip(draft.hours, 160, 'Mon–Fri, 8:30 AM – 5:00 PM'),
    servicesCount: Math.max(0, Math.min(500, Number(draft.servicesCount) || 0)),
    category: clip(draft.category, 80, 'Operations'),
    overview: clip(draft.overview, 1600, ''),
    accessibilityNote: clip(draft.accessibilityNote, 400, ''),
    languagesNote: clip(draft.languagesNote, 400, ''),
    responseNote: clip(draft.responseNote, 400, ''),
    heroImageKey: safeHeroKey,
    heroImageUrl: cleanedHeroUrl.slice(0, 500),
    heroImageAlt: clip(draft.heroImageAlt, 300, ''),
    status,
    updatedByName: clip(actor.displayName, 120, 'County Staff'),
  };

  try {
    await saveRecord('cms_departments', id, editableFields, existsInDb);
  } catch (err) {
    handleDataError(err, existsInDb ? OperationType.UPDATE : OperationType.CREATE, `cms_departments/${id}`);
  }
  await writeRevision(actor, 'department', id, editableFields.name, status);
}

/**
 * Explicit admin-only starter seed writing <= 9 starter content documents (+1 revision = 10 writes max)
 * so the database is never auto-seeded on mount and stays well within daily write quotas.
 */
export async function seedStarterCountyContent(
  defaults: CMSContentStore,
  actor: EditorActor,
): Promise<number> {
  const writes: DataWrite[] = [];
  let count = 0;

  const name = clip(actor.displayName, 120, 'Site Admin');

  for (const a of defaults.alerts.slice(0, 1)) {
    const id = sanitizeId(a.id, 128, 'alert');
    writes.push({
      op: 'create',
      collection: 'cms_alerts',
      id,
      data: {
        level: a.level,
        title: clip(a.title, 200),
        detail: clip(a.detail, 600),
        effectiveDate: clip(a.effectiveDate, 60),
        actionText: clip(a.actionText, 80),
        targetSection: clip(a.targetSection, 120),
        status: 'published',
        updatedByName: name,
      },
    });
    count++;
  }

  for (const n of defaults.news.slice(0, 2)) {
    const id = sanitizeId(n.id, 128, 'news');
    writes.push({
      op: 'create',
      collection: 'cms_news',
      id,
      data: {
        departmentId: 'pio',
        title: clip(n.title, 220),
        deck: clip(n.deck, 500),
        body: clipList(n.body, 30, 1200),
        category: clip(n.category, 80),
        date: clip(n.date, 60),
        readTime: clip(n.readTime, 40),
        department: clip(n.department, 80),
        imageAlt: clip(n.imageAlt, 300),
        featured: Boolean(n.featured),
        status: 'published',
        updatedByName: name,
      },
    });
    count++;
  }

  for (const e of defaults.events.slice(0, 2)) {
    const id = sanitizeId(e.id, 128, 'evt');
    writes.push({
      op: 'create',
      collection: 'cms_events',
      id,
      data: {
        departmentId: 'pio',
        title: clip(e.title, 220),
        dateDisplay: clip(e.dateDisplay, 60),
        isoStart: clip(e.isoStart, 32),
        isoEnd: clip(e.isoEnd, 32),
        timeDisplay: clip(e.timeDisplay, 60),
        location: clip(e.location, 240),
        category: e.category,
        categoryLabel: clip(e.categoryLabel, 60),
        summary: clip(e.summary, 800),
        accessibility: clip(e.accessibility, 300),
        status: 'published',
        updatedByName: name,
      },
    });
    count++;
  }

  for (const s of defaults.services.slice(0, 2)) {
    const id = sanitizeId(s.id, 128, 'svc');
    writes.push({
      op: 'create',
      collection: 'cms_services',
      id,
      data: {
        departmentId: sanitizeId(s.departmentId, 64, 'pio'),
        title: clip(s.title, 180),
        shortDesc: clip(s.shortDesc, 300),
        category: s.category,
        categoryLabel: clip(s.categoryLabel, 80),
        departmentName: clip(s.departmentName, 120),
        estimatedTime: clip(s.estimatedTime, 80),
        fee: clip(s.fee, 120),
        summary: clip(s.summary, 1200),
        steps: clipList(s.steps, 20, 300),
        requiredDocs: clipList(s.requiredDocs, 20, 200),
        phone: clip(s.phone, 60),
        tty: clip(s.tty, 60, '711'),
        hours: clip(s.hours, 120),
        onlineAvailable: Boolean(s.onlineAvailable),
        actionLabel: clip(s.actionLabel, 80),
        keywords: clipList(s.keywords, 30, 80),
        mc311Topic: clip(s.mc311Topic, 120),
        status: 'published',
        updatedByName: name,
      },
    });
    count++;
  }

  for (const d of defaults.departments.slice(0, 2)) {
    const id = sanitizeId(d.id, 64, 'dept');
    writes.push({
      op: 'create',
      collection: 'cms_departments',
      id,
      data: {
        name: clip(d.name, 160),
        abbreviation: clip(d.abbreviation, 32),
        mission: clip(d.mission, 500),
        phone: clip(d.phone, 80),
        tty: clip(d.tty, 80),
        email: clip(d.email, 160),
        address: clip(d.address, 240),
        hours: clip(d.hours, 160),
        servicesCount: Math.max(0, Math.min(500, d.servicesCount)),
        category: clip(d.category, 80),
        overview: clip(d.overview, 1600),
        accessibilityNote: clip(d.accessibilityNote, 400),
        languagesNote: clip(d.languagesNote, 400),
        responseNote: clip(d.responseNote, 400),
        status: 'published',
        updatedByName: name,
      },
    });
    count++;
  }

  const revId = sanitizeId(`rev-seed-${Date.now()}`);
  writes.push({
    op: 'create',
    collection: 'cms_revisions',
    id: revId,
    data: {
      editorName: name,
      contentType: 'seed',
      docId: 'starter-pack',
      title: `Seeded ${count} starter county records`,
      action: 'Initialized CMS database',
    },
  });

  try {
    await commitWrites(writes);
  } catch (err) {
    handleDataError(err, OperationType.WRITE, 'cms_starter_seed');
  }
  return count;
}

// -----------------------------------------------------------------------------
// Staff Access Requests & RBAC Management (Admin-only list & approval)
// -----------------------------------------------------------------------------

export async function submitStaffAccessRequest(payload: {
  uid: string;
  email: string;
  displayName: string;
  requestedDepartmentId: string;
  reason: string;
}): Promise<void> {
  const uid = sanitizeId(payload.uid);
  try {
    await commitWrites([
      {
        op: 'create',
        collection: 'staff_requests',
        id: uid,
        data: {
          email: clip(payload.email, 160, 'staff@montgomerycountymd.gov'),
          displayName: clip(payload.displayName, 120, 'County Staff'),
          requestedDepartmentId: sanitizeId(payload.requestedDepartmentId, 64, 'ALL'),
          reason: clip(payload.reason, 400, 'Requesting content editor access.'),
          status: 'pending',
        },
      },
    ]);
  } catch (err) {
    handleDataError(err, OperationType.CREATE, `staff_requests/${uid}`);
  }
}

export async function loadAdminStaffDirectory(): Promise<{
  staff: StaffUserRecord[];
  requests: StaffRequestRecord[];
}> {
  try {
    const [staffRows, requestRows] = await Promise.all([
      listRecords('staff_users', { all: true, limit: 100 }),
      listRecords('staff_requests', { all: true, limit: 100 }),
    ]);

    const staff = staffRows.map((d) => {
      return {
        uid: d.id,
        email: String(d.email || ''),
        displayName: String(d.displayName || ''),
        role: (d.role as StaffRole) || 'reviewer',
        departmentId: String(d.departmentId || 'ALL'),
        active: Boolean(d.active),
        updatedAtLabel: formatTs(d.updatedAt, 'Recent'),
      };
    });

    const requests = requestRows.map((d) => {
      return {
        uid: d.id,
        email: String(d.email || ''),
        displayName: String(d.displayName || ''),
        requestedDepartmentId: String(d.requestedDepartmentId || 'ALL'),
        reason: String(d.reason || ''),
        status: (d.status as StaffRequestRecord['status']) || 'pending',
        createdAtLabel: formatTs(d.createdAt, 'Recent'),
      };
    });

    return { staff, requests };
  } catch (err) {
    handleDataError(err, OperationType.LIST, 'staff_users');
  }
}

export interface FeedbackRecord {
  id: string;
  pageLabel: string;
  language: string;
  message: string;
  contact: string;
  status: FeedbackStatus;
  staffNote: string;
  handledByName: string;
  createdAtLabel: string;
  updatedAtLabel: string;
}

export async function loadFeedback(): Promise<{ items: FeedbackRecord[]; emailAlerts: boolean }> {
  try {
    const [rows, access] = await Promise.all([
      listRecords('page_feedback', { all: true, limit: 200 }),
      loadMyAccess(),
    ]);
    const items = rows.map((d) => ({
      id: d.id,
      pageLabel: String(d.pageLabel || ''),
      language: String(d.language || 'en'),
      message: String(d.message || ''),
      contact: String(d.contact || ''),
      status: d.status as FeedbackStatus,
      staffNote: String(d.staffNote || ''),
      handledByName: String(d.handledByName || ''),
      createdAtLabel: formatTs(d.createdAt),
      updatedAtLabel: formatTs(d.updatedAt),
    }));
    return { items, emailAlerts: access.feedbackAlerts === true };
  } catch (err) {
    handleDataError(err, OperationType.LIST, 'page_feedback');
  }
}

export async function updateFeedback(
  id: string,
  status: FeedbackStatus,
  staffNote: string,
  staffName: string,
): Promise<void> {
  try {
    await saveRecord(
      'page_feedback',
      id,
      { status, staffNote: clip(staffNote, 1000), handledByName: clip(staffName, 120, 'Staff') },
      true,
    );
  } catch (err) {
    handleDataError(err, OperationType.UPDATE, `page_feedback/${id}`);
  }
}

export async function deleteFeedback(id: string): Promise<void> {
  try {
    await deleteRecord('page_feedback', id);
  } catch (err) {
    handleDataError(err, OperationType.DELETE, `page_feedback/${id}`);
  }
}

export async function upsertStaffMember(
  member: {
    uid: string;
    email: string;
    displayName: string;
    role: StaffRole;
    departmentId: string;
    active: boolean;
  },
  isExisting: boolean,
  actor: EditorActor,
): Promise<void> {
  const uid = sanitizeId(member.uid);
  const dept = sanitizeId(member.departmentId, 64, 'ALL');
  const writes: DataWrite[] = [];

  if (isExisting) {
    writes.push({
      op: 'update',
      collection: 'staff_users',
      id: uid,
      data: {
        displayName: clip(member.displayName, 120, 'County Staff'),
        email: clip(member.email, 160),
        role: member.role,
        departmentId: dept,
        active: member.active,
      },
    });
  } else {
    writes.push({
      op: 'create',
      collection: 'staff_users',
      id: uid,
      data: {
        email: clip(member.email, 160),
        displayName: clip(member.displayName, 120, 'County Staff'),
        role: member.role,
        departmentId: dept,
        active: member.active,
      },
    });
  }

  if (member.role === 'admin' && member.active) {
    writes.push({
      op: 'create',
      collection: 'admins',
      id: uid,
      data: {
        email: clip(member.email, 160),
        displayName: clip(member.displayName, 120, 'Site Admin'),
      },
    });
  }

  try {
    await commitWrites(writes);
  } catch (err) {
    handleDataError(err, isExisting ? OperationType.UPDATE : OperationType.CREATE, `staff_users/${uid}`);
  }

  await writeRevision(
    actor,
    'staff',
    uid,
    `${member.displayName} (${member.role} · ${dept})`,
    member.active ? 'Updated staff access' : 'Deactivated staff access',
  );
}

export async function approveStaffRequest(
  req: StaffRequestRecord,
  role: StaffRole,
  departmentId: string,
  actor: EditorActor,
): Promise<void> {
  const uid = sanitizeId(req.uid);
  const dept = sanitizeId(departmentId, 64, 'ALL');
  const writes: DataWrite[] = [];

  writes.push({
    op: 'create',
    collection: 'staff_users',
    id: uid,
    data: {
      email: clip(req.email, 160),
      displayName: clip(req.displayName, 120, 'County Staff'),
      role,
      departmentId: dept,
      active: true,
    },
  });

  if (role === 'admin') {
    writes.push({
      op: 'create',
      collection: 'admins',
      id: uid,
      data: {
        email: clip(req.email, 160),
        displayName: clip(req.displayName, 120, 'Site Admin'),
      },
    });
  }

  writes.push({
    op: 'update',
    collection: 'staff_requests',
    id: uid,
    data: {
      status: 'approved',
    },
  });

  try {
    await commitWrites(writes);
  } catch (err) {
    handleDataError(err, OperationType.WRITE, `staff_requests/${uid}`);
  }

  await writeRevision(actor, 'staff', uid, `${req.displayName} (${role} · ${dept})`, 'Approved access');
}

export async function declineStaffRequest(uid: string, displayName: string, actor: EditorActor): Promise<void> {
  const safeUid = sanitizeId(uid);
  try {
    await saveRecord('staff_requests', safeUid, { status: 'declined' }, true);
  } catch (err) {
    handleDataError(err, OperationType.UPDATE, `staff_requests/${safeUid}`);
  }
  await writeRevision(actor, 'staff', safeUid, displayName, 'Declined access');
}

export async function removeStaffMember(
  uid: string,
  displayName: string,
  actor: EditorActor,
): Promise<void> {
  const safeUid = sanitizeId(uid);
  try {
    // Together, so removing someone can never leave their admin rights behind.
    const writes: DataWrite[] = [{ op: 'delete', collection: 'staff_users', id: safeUid }];
    if (safeUid !== actor.uid) writes.push({ op: 'delete', collection: 'admins', id: safeUid });
    await commitWrites(writes);
  } catch (err) {
    handleDataError(err, OperationType.DELETE, `staff_users/${safeUid}`);
  }
  await writeRevision(actor, 'staff', safeUid, displayName, 'Removed staff member');
}

// -----------------------------------------------------------------------------
// Legacy URL Redirect Map & ROT Triage (Staff read, Admin write)
// -----------------------------------------------------------------------------

export async function loadRedirectsFromDatabase(): Promise<CMSRedirectRecord[]> {
  try {
    const rows = await listRecords('cms_redirects', { all: true, limit: 200 });
    return rows.map((d) => {
      const rawCode = Number(d.statusCode);
      const statusCode: 301 | 302 | 410 = rawCode === 302 || rawCode === 410 ? rawCode : 301;
      const disp: RedirectDisposition =
        d.disposition === 'migrate' || d.disposition === 'archive' ? d.disposition : 'redirect';
      return {
        id: d.id,
        legacyPath: String(d.legacyPath || ''),
        targetRoute: String(d.targetRoute || '#services'),
        departmentId: String(d.departmentId || 'pio'),
        disposition: disp,
        statusCode,
        note: d.note ? String(d.note) : '',
        updatedAtLabel: formatTs(d.updatedAt, 'Recent'),
      };
    });
  } catch (err) {
    handleDataError(err, OperationType.LIST, 'cms_redirects');
  }
}

export async function saveRedirectToDatabase(
  entry: {
    id?: string;
    legacyPath: string;
    targetRoute: string;
    departmentId: string;
    disposition: RedirectDisposition;
    statusCode: 301 | 302 | 410;
    note?: string;
  },
  actor: EditorActor,
  existsInDb = false,
): Promise<string> {
  const safeLegacy = clip(entry.legacyPath, 300, '/');
  const safeTarget = clip(entry.targetRoute, 300, '#services');
  const safeDept = sanitizeId(entry.departmentId || 'pio', 64, 'pio');
  const id = entry.id
    ? sanitizeId(entry.id, 128, 'redir')
    : sanitizeId(`redir-${safeLegacy.replace(/^\/+/, '').replace(/\//g, '-')}`, 128, 'redir');

  const common = {
    legacyPath: safeLegacy,
    targetRoute: safeTarget,
    departmentId: safeDept,
    disposition: entry.disposition,
    statusCode: entry.statusCode,
    note: clip(entry.note, 300, ''),
  };

  try {
    await saveRecord('cms_redirects', id, common, existsInDb);
  } catch (err) {
    handleDataError(err, existsInDb ? OperationType.UPDATE : OperationType.CREATE, `cms_redirects/${id}`);
  }

  await writeRevision(actor, 'redirect', id, `${safeLegacy} → ${safeTarget}`, `${entry.statusCode} ${entry.disposition}`);
  return id;
}

export async function deleteRedirectFromDatabase(
  id: string,
  legacyPath: string,
  actor: EditorActor,
): Promise<void> {
  const safeId = sanitizeId(id, 128, 'redir');
  try {
    await deleteRecord('cms_redirects', safeId);
  } catch (err) {
    handleDataError(err, OperationType.DELETE, `cms_redirects/${safeId}`);
  }
  await writeRevision(actor, 'redirect', safeId, legacyPath, 'Removed redirect');
}

export async function loadPublicActiveRedirects(): Promise<CMSRedirectRecord[]> {
  try {
    const rows = await listRecords('cms_redirects', { all: false, limit: 200 });
    return rows.map((d) => {
      const disp: RedirectDisposition =
        d.disposition === 'migrate' || d.disposition === 'archive' ? d.disposition : 'redirect';
      return {
        id: d.id,
        legacyPath: String(d.legacyPath || ''),
        targetRoute: String(d.targetRoute || '#search'),
        departmentId: String(d.departmentId || 'pio'),
        disposition: disp,
        statusCode: 301,
        note: d.note ? String(d.note) : '',
        updatedAtLabel: formatTs(d.updatedAt, 'Active'),
      };
    });
  } catch {
    return [];
  }
}

// -----------------------------------------------------------------------------
// County Documents, PDFs & Accessible Media Library
// -----------------------------------------------------------------------------

export async function saveDocumentToDatabase(
  draft: CMSDocument,
  status: WorkflowStatus,
  actor: EditorActor,
  existsInDb: boolean,
): Promise<void> {
  const id = sanitizeId(draft.id, 128, 'doc');
  const safeDeptId = sanitizeId(draft.departmentId, 64, 'pio');
  const cleanedUrl = (draft.fileUrl || '').trim();
  if (cleanedUrl && !isValidHttpsImageUrl(cleanedUrl)) {
    throw new Error('Document or media URL must start with https:// and be 500 characters or fewer.');
  }
  const altText = clip(draft.altText, 300, '');
  if (!altText) {
    throw new Error('WCAG accessibility description (alt text) is required before saving.');
  }

  const editableFields = {
    title: clip(draft.title, 220, 'County Document'),
    docType: draft.docType,
    departmentName: clip(draft.departmentName, 120, 'Montgomery County'),
    summary: clip(draft.summary, 500, 'Accessible county document summary.'),
    extractedText: clip(draft.extractedText, 4000, ''),
    fileUrl: cleanedUrl.slice(0, 500),
    fileName: clip(draft.fileName, 160, ''),
    fileSizeLabel: clip(draft.fileSizeLabel, 40, ''),
    altText,
    wcagVerified: Boolean(draft.wcagVerified),
    status,
    reviewDueDate: clipIsoDate(draft.meta?.reviewDueDate),
    expiresAt: clipIsoDate(draft.meta?.expiresAt),
    updatedByName: clip(actor.displayName, 120, 'County Staff'),
  };

  try {
    await saveRecord('cms_documents', id, editableFields, existsInDb, { departmentId: safeDeptId });
  } catch (err) {
    handleDataError(err, existsInDb ? OperationType.UPDATE : OperationType.CREATE, `cms_documents/${id}`);
  }
  await writeRevision(actor, 'document', id, editableFields.title, status);
}

export async function deleteDocumentFromDatabase(
  id: string,
  title: string,
  actor: EditorActor,
): Promise<void> {
  const safeId = sanitizeId(id, 128, 'doc');
  try {
    await deleteRecord('cms_documents', safeId);
  } catch (err) {
    handleDataError(err, OperationType.DELETE, `cms_documents/${safeId}`);
  }
  await writeRevision(actor, 'document', safeId, title, 'Deleted document');
}

// -----------------------------------------------------------------------------
// Hub Banner Photography Overrides (Public published read, Dept Editor / Admin write)
// -----------------------------------------------------------------------------

export async function saveHubMediaToDatabase(
  draft: CMSHubMedia,
  status: WorkflowStatus,
  actor: EditorActor,
  existsInDb: boolean,
): Promise<void> {
  const id = sanitizeId(draft.id, 64, 'hub');
  const safeDeptId = sanitizeId(draft.departmentId || 'pio', 64, 'pio');
  const cleanedUrl = (draft.imageUrl || '').trim();
  if (cleanedUrl && !isValidHttpsImageUrl(cleanedUrl)) {
    throw new Error('Hub banner photo URL must start with https:// and be 500 characters or fewer.');
  }
  const safeImageKey = (draft.imageKey || '')
    .trim()
    .replace(/[^a-zA-Z0-9_-]/g, '')
    .slice(0, 64);
  const imageAlt = clip(draft.imageAlt, 300, '');
  if (!imageAlt) {
    throw new Error('Descriptive WCAG alt text is required for every hub banner photo.');
  }

  const editableFields = {
    hubLabel: clip(draft.hubLabel, 140, 'County Hub'),
    imageKey: safeImageKey,
    imageUrl: cleanedUrl.slice(0, 500),
    imageAlt,
    caption: clip(draft.caption, 240, ''),
    status,
    updatedByName: clip(actor.displayName, 120, 'County Staff'),
  };

  try {
    await saveRecord('cms_hub_media', id, editableFields, existsInDb, { departmentId: safeDeptId });
  } catch (err) {
    handleDataError(err, existsInDb ? OperationType.UPDATE : OperationType.CREATE, `cms_hub_media/${id}`);
  }
  await writeRevision(actor, 'hub_media', id, editableFields.hubLabel, status);
}

export async function deleteHubMediaFromDatabase(
  id: string,
  hubLabel: string,
  actor: EditorActor,
): Promise<void> {
  const safeId = sanitizeId(id, 64, 'hub');
  try {
    await deleteRecord('cms_hub_media', safeId);
  } catch (err) {
    handleDataError(err, OperationType.DELETE, `cms_hub_media/${safeId}`);
  }
  await writeRevision(actor, 'hub_media', safeId, hubLabel, 'Reset banner to default');
}

// -----------------------------------------------------------------------------
// Visual Page Builder Layouts (Wix-like per-page hero overrides + modular blocks)
// -----------------------------------------------------------------------------

export async function savePageLayoutToDatabase(
  draft: CMSPageLayout,
  status: WorkflowStatus,
  actor: EditorActor,
  existsInDb: boolean,
): Promise<void> {
  const id = sanitizeId(draft.id, 64, 'page');
  const safeDeptId = sanitizeId(draft.departmentId || 'pio', 64, 'pio');
  const cleanedHeroUrl = (draft.heroImageUrl || '').trim();
  if (cleanedHeroUrl && !isValidHttpsImageUrl(cleanedHeroUrl)) {
    throw new Error('Hero photo URL must start with https:// and be 500 characters or fewer.');
  }
  const safeHeroKey = (draft.heroImageKey || '')
    .trim()
    .replace(/[^a-zA-Z0-9_-]/g, '')
    .slice(0, 64);

  const sanitizedBlocks = sanitizePageBlocks(draft.blocks);
  for (const blk of sanitizedBlocks) {
    if (blk.type === 'photo-story' && (blk.imageUrl || blk.imageKey) && !blk.imageAlt?.trim()) {
      throw new Error(`Photo section "${blk.title}" requires descriptive WCAG alt text.`);
    }
  }
  const blocksJson = JSON.stringify(sanitizedBlocks);
  if (blocksJson.length > 24000) {
    throw new Error('This page has too much custom section text. Please shorten or remove a section.');
  }

  const editableFields = {
    pageTitle: clip(draft.pageTitle, 140, 'County Page'),
    heroKicker: clip(draft.heroKicker, 120, ''),
    heroTitle: clip(draft.heroTitle, 200, ''),
    heroSubtitle: clip(draft.heroSubtitle, 500, ''),
    heroImageKey: safeHeroKey,
    heroImageUrl: cleanedHeroUrl.slice(0, 500),
    heroImageAlt: clip(draft.heroImageAlt, 300, ''),
    heroCaption: clip(draft.heroCaption, 240, ''),
    blocksJson,
    blockCount: sanitizedBlocks.length,
    status,
    updatedByName: clip(actor.displayName, 120, 'County Staff'),
  };

  try {
    await saveRecord('cms_page_layouts', id, editableFields, existsInDb, { departmentId: safeDeptId });
  } catch (err) {
    handleDataError(
      err,
      existsInDb ? OperationType.UPDATE : OperationType.CREATE,
      `cms_page_layouts/${id}`,
    );
  }
  await writeRevision(actor, 'page_layout', id, editableFields.pageTitle, status);
}

export async function deletePageLayoutFromDatabase(
  id: string,
  pageTitle: string,
  actor: EditorActor,
): Promise<void> {
  const safeId = sanitizeId(id, 64, 'page');
  try {
    await deleteRecord('cms_page_layouts', safeId);
  } catch (err) {
    handleDataError(err, OperationType.DELETE, `cms_page_layouts/${safeId}`);
  }
  await writeRevision(actor, 'page_layout', safeId, pageTitle, 'Reset page layout to default');
}

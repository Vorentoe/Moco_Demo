import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Database,
  Download,
  Image as ImageIcon,
  LogOut,
  Plus,
  RefreshCw,
  ShieldCheck,
  Trash2,
  UserPlus,
  X,
} from 'lucide-react';
import type {
  CMSAlert,
  CMSContentStore,
  CMSDepartment,
  CMSEvent,
  CMSNewsItem,
  CMSRedirectRecord,
  CMSService,
  WorkflowStatus,
} from '../types/cms';
import type { EventCategory, ServiceCategory } from '../types/county';
import { useFirebase, type StaffRole } from './FirebaseProvider';
import {
  approveStaffRequest,
  declineStaffRequest,
  deleteCMSDoc,
  loadAdminStaffDirectory,
  loadFeedback,
  removeStaffMember,
  saveAlertToDatabase,
  saveDepartmentToDatabase,
  saveEventToDatabase,
  saveNewsToDatabase,
  saveServiceToDatabase,
  seedStarterCountyContent,
  submitStaffAccessRequest,
  upsertStaffMember,
  type FeedbackRecord,
  type StaffRequestRecord,
  type StaffUserRecord,
} from '../services/cmsData';
import { getReadableErrorMessage } from '../lib/firebase';
import {
  COUNTY_PHOTO_LIBRARY,
  isValidHttpsImageUrl,
  resolveMediaImageSrc,
  resolveNewsImageSrc,
} from '../lib/countyMedia';
import { CMSVisualEditor } from './CMSVisualEditor';
import { CMSBulkImporter } from './CMSBulkImporter';
import { CMSDocumentsLibrary } from './CMSDocumentsLibrary';
import { CMSHubMediaPanel } from './CMSHubMediaPanel';
import { CMSGovernancePanel } from './CMSGovernancePanel';
import { CMSFeedbackInbox } from './CMSFeedbackInbox';

interface PersistedIdSets {
  alerts: Set<string>;
  news: Set<string>;
  events: Set<string>;
  services: Set<string>;
  departments: Set<string>;
  documents: Set<string>;
  hubMedia: Set<string>;
  pageLayouts: Set<string>;
}

interface StaffCMSPageProps {
  store: CMSContentStore;
  defaults: CMSContentStore;
  persistedCount: number;
  persistedIds: PersistedIdSets;
  activeRedirects: CMSRedirectRecord[];
  previewDrafts: boolean;
  isSyncing: boolean;
  syncError: string | null;
  onTogglePreviewDrafts: (val: boolean) => void;
  onRefreshFromCloud: () => Promise<void>;
  onTestLegacyPath: (legacyPath: string) => void;
  onOpenVisualEditorForPage: (routeHash: string) => void;
  onGoHome: () => void;
}

type CMSTab =
  | 'visual'
  | 'alerts'
  | 'news'
  | 'events'
  | 'services'
  | 'departments'
  | 'media'
  | 'documents'
  | 'import'
  | 'revisions'
  | 'staff'
  | 'feedback'
  | 'architecture';

const STATUS_LABELS: Record<WorkflowStatus, string> = {
  draft: 'Draft',
  review: 'Needs review',
  published: 'Published',
  archived: 'Archived',
};

const ROLE_LABELS: Record<StaffRole, string> = {
  admin: 'Site Admin',
  editor: 'Editor',
  reviewer: 'Reviewer',
};

export function StaffCMSPage({
  store,
  defaults,
  persistedCount,
  persistedIds,
  activeRedirects,
  previewDrafts,
  isSyncing,
  syncError,
  onTogglePreviewDrafts,
  onRefreshFromCloud,
  onTestLegacyPath,
  onOpenVisualEditorForPage,
  onGoHome,
}: StaffCMSPageProps) {
  const {
    authReady,
    user,
    staffProfile,
    isAdmin,
    isStaff,
    staffLoading,
    authError,
    signInWithGoogle,
    signOutUser,
    refreshStaffRole,
  } = useFirebase();

  const headingRef = useRef<HTMLHeadingElement>(null);

  const [tab, setTab] = useState<CMSTab>('visual');
  const [toast, setToast] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  // Active editing items
  const [editingAlert, setEditingAlert] = useState<CMSAlert | null>(null);
  const [editingNews, setEditingNews] = useState<CMSNewsItem | null>(null);
  const [editingNewsDeptId, setEditingNewsDeptId] = useState<string>('pio');
  const [editingEvent, setEditingEvent] = useState<CMSEvent | null>(null);
  const [editingEventDeptId, setEditingEventDeptId] = useState<string>('pio');
  const [editingService, setEditingService] = useState<CMSService | null>(null);
  const [editingDept, setEditingDept] = useState<CMSDepartment | null>(null);

  // Staff access request state (for signed-in non-staff users)
  const [reqDeptId, setReqDeptId] = useState('ALL');
  const [reqReason, setReqReason] = useState('');
  const [reqSubmitted, setReqSubmitted] = useState(false);

  // Admin staff directory state
  const [staffDirectory, setStaffDirectory] = useState<StaffUserRecord[]>([]);
  const [staffRequests, setStaffRequests] = useState<StaffRequestRecord[]>([]);
  const [staffDirLoading, setStaffDirLoading] = useState(false);
  const [requestRoleChoices, setRequestRoleChoices] = useState<Record<string, StaffRole>>({});
  const [feedback, setFeedback] = useState<FeedbackRecord[]>([]);
  const [feedbackEmails, setFeedbackEmails] = useState(false);
  const [feedbackLoading, setFeedbackLoading] = useState(false);
  const [confirmDeleteKey, setConfirmDeleteKey] = useState<string | null>(null);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
    headingRef.current?.focus();
  }, []);

  const flash = (msg: string) => {
    setActionError(null);
    setToast(msg);
    window.setTimeout(() => setToast((curr) => (curr === msg ? null : curr)), 4500);
  };

  const reportError = (err: unknown) => {
    setToast(null);
    setActionError(getReadableErrorMessage(err));
  };

  const actor = useMemo(() => {
    const label =
      staffProfile?.displayName ||
      user?.displayName ||
      user?.email?.split('@')[0] ||
      'County Staff';
    return {
      uid: user?.uid || 'unknown',
      displayName: label,
    };
  }, [staffProfile, user]);

  const assignedDeptId = isAdmin ? 'ALL' : staffProfile?.departmentId || 'pio';
  const effectiveRole: StaffRole = isAdmin ? 'admin' : staffProfile?.role || 'reviewer';
  const canEditContent = isAdmin || effectiveRole === 'editor';

  const activeDeptFilter = useMemo(() => {
    if (assignedDeptId === 'ALL') return null;
    return store.departments.find((d) => d.id === assignedDeptId) || null;
  }, [assignedDeptId, store.departments]);

  const visibleNews = useMemo(() => {
    if (!activeDeptFilter) return store.news;
    return store.news.filter(
      (n) => n.department.toLowerCase() === activeDeptFilter.abbreviation.toLowerCase(),
    );
  }, [store.news, activeDeptFilter]);

  const visibleServices = useMemo(() => {
    if (!activeDeptFilter) return store.services;
    return store.services.filter((s) => s.departmentId === activeDeptFilter.id);
  }, [store.services, activeDeptFilter]);

  const visibleDepts = useMemo(() => {
    if (!activeDeptFilter) return store.departments;
    return store.departments.filter((d) => d.id === activeDeptFilter.id);
  }, [store.departments, activeDeptFilter]);

  const loadStaffTab = useCallback(async () => {
    if (!isAdmin) return;
    setStaffDirLoading(true);
    try {
      const data = await loadAdminStaffDirectory();
      setStaffDirectory(data.staff);
      setStaffRequests(data.requests);
    } catch (err) {
      reportError(err);
    } finally {
      setStaffDirLoading(false);
    }
  }, [isAdmin]);

  useEffect(() => {
    if (tab === 'staff' && isAdmin && user) {
      void loadStaffTab();
    }
  }, [tab, isAdmin, user, loadStaffTab]);

  const reloadFeedback = useCallback(async () => {
    setFeedbackLoading(true);
    try {
      const { items, emailAlerts } = await loadFeedback();
      setFeedback(items);
      setFeedbackEmails(emailAlerts);
    } catch (err) {
      reportError(err);
    } finally {
      setFeedbackLoading(false);
    }
  }, []);

  // Loaded on sign-in, so the tab shows how many notes are waiting.
  useEffect(() => {
    if (isAdmin && user) void reloadFeedback();
  }, [isAdmin, user, reloadFeedback]);

  const runAction = async (fn: () => Promise<void>, successMessage: string) => {
    setBusy(true);
    setActionError(null);
    try {
      await fn();
      await onRefreshFromCloud();
      flash(successMessage);
    } catch (err) {
      reportError(err);
    } finally {
      setBusy(false);
    }
  };

  const handleSeedStarter = async () => {
    await runAction(async () => {
      const n = await seedStarterCountyContent(defaults, actor);
      flash(`Loaded ${n} starter county records into the live database.`);
    }, 'Starter county records loaded into the database.');
  };

  const handleExport = () => {
    const blob = new Blob([JSON.stringify(store, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'moco-standalone-cms-export.json';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    flash('Exported structured JSON backup (moco-standalone-cms-export.json).');
  };

  const handleSubmitAccessRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setBusy(true);
    setActionError(null);
    try {
      await submitStaffAccessRequest({
        uid: user.uid,
        email: user.email || '',
        displayName: user.displayName || user.email?.split('@')[0] || 'County Staff',
        requestedDepartmentId: reqDeptId,
        reason: reqReason.trim() || 'Requesting staff CMS access.',
      });
      setReqSubmitted(true);
      flash('Access request submitted. A Site Admin can approve your role in the Staff tab.');
    } catch (err) {
      reportError(err);
    } finally {
      setBusy(false);
    }
  };

  // Loading state while auth initializes
  if (!authReady || (user && staffLoading)) {
    return (
      <div className="surface-canvas min-h-[60vh] flex items-center justify-center p-6">
        <p className="text-sm text-secondary-ink">Checking staff sign-in status…</p>
      </div>
    );
  }

  // Sign-In Gate (when signed out)
  if (!user) {
    return (
      <div className="surface-canvas py-12 lg:py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-xl mx-auto surface-card border border-hairline rounded-2xl p-6 sm:p-10 space-y-6">
          <div className="flex items-center justify-between">
            <button
              type="button"
              onClick={onGoHome}
              className="inline-flex items-center gap-2 text-sm font-semibold accent-text hover:underline underline-offset-4 cursor-pointer min-h-[36px]"
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              <span>Back to public portal</span>
            </button>
          </div>
          <div className="space-y-2.5">
            <p className="text-xs font-medium text-muted-ink">
              Montgomery County · Standalone Cloud CMS
            </p>
            <h1
              ref={headingRef}
              tabIndex={-1}
              className="font-display text-3xl font-semibold text-primary-ink leading-tight focus:outline-none"
            >
              Staff Content Studio
            </h1>
            <p className="text-sm sm:text-base text-secondary-ink leading-relaxed">
              This portal replaces Drupal and third-party vendor hosting with a built-in cloud CMS.
              Sign in with your verified Google account to draft, review, publish, and manage
              county content and staff roles.
            </p>
          </div>

          {authError && (
            <div
              role="alert"
              className="surface-subtle border border-hairline rounded-xl px-4 py-3 text-sm text-primary-ink flex items-start gap-2.5"
            >
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
              <span>{authError}</span>
            </div>
          )}

          <div className="space-y-3 pt-1">
            <button
              type="button"
              onClick={() => void signInWithGoogle()}
              className="btn-civic-primary w-full min-h-[46px] px-5 py-2.5 rounded-lg text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <ShieldCheck className="w-4 h-4" aria-hidden="true" />
              <span>Sign in with Google</span>
            </button>
            <p className="text-xs text-muted-ink leading-relaxed">
              Public residents do not need an account to browse services, alerts, news, events, or
              department guides.
            </p>
          </div>
        </div>
      </div>
    );
  }

  // Signed-in but not yet approved as staff/admin
  if (!isStaff) {
    return (
      <div className="surface-canvas py-12 lg:py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-xl mx-auto surface-card border border-hairline rounded-2xl p-6 sm:p-10 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <button
              type="button"
              onClick={onGoHome}
              className="inline-flex items-center gap-2 text-sm font-semibold accent-text hover:underline cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              <span>Public portal</span>
            </button>
            <button
              type="button"
              onClick={() => void signOutUser()}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-ink hover:text-primary-ink cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Sign out</span>
            </button>
          </div>

          <div className="space-y-2">
            <p className="text-xs font-medium text-muted-ink">Signed in as {user.email}</p>
            <h1 className="font-display text-2xl sm:text-3xl font-semibold text-primary-ink">
              Request Staff CMS Access
            </h1>
            <p className="text-sm text-secondary-ink leading-relaxed">
              {user.emailVerified
                ? 'Your account does not yet have an assigned CMS role. Submit a request below so a Site Admin can approve your department access.'
                : 'Your Google email address must be verified before requesting CMS access.'}
            </p>
          </div>

          {actionError && (
            <div
              role="alert"
              className="surface-subtle border border-hairline rounded-xl px-4 py-3 text-sm text-primary-ink"
            >
              {actionError}
            </div>
          )}

          {toast && (
            <div
              role="status"
              className="surface-subtle border border-hairline rounded-xl px-4 py-3 text-sm text-primary-ink flex items-center gap-2"
            >
              <CheckCircle2 className="w-4 h-4 accent-text shrink-0" aria-hidden="true" />
              <span>{toast}</span>
            </div>
          )}

          {user.emailVerified && !reqSubmitted && (
            <form onSubmit={handleSubmitAccessRequest} className="space-y-4">
              <label className="block text-xs font-medium text-muted-ink space-y-1">
                <span>Department or scope</span>
                <select
                  value={reqDeptId}
                  onChange={(e) => setReqDeptId(e.target.value)}
                  className="w-full min-h-[42px] px-3 rounded-lg surface-canvas border border-hairline text-sm text-primary-ink"
                >
                  <option value="ALL">Central Communications (All offices)</option>
                  {store.departments.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.abbreviation} — {d.name}
                    </option>
                  ))}
                </select>
              </label>
              <label className="block text-xs font-medium text-muted-ink space-y-1">
                <span>Brief reason for access</span>
                <textarea
                  rows={3}
                  required
                  maxLength={400}
                  value={reqReason}
                  onChange={(e) => setReqReason(e.target.value)}
                  placeholder="Example: Updating press releases and meeting notices for DOT."
                  className="w-full px-3 py-2 rounded-lg surface-canvas border border-hairline text-sm text-primary-ink"
                />
              </label>
              <div className="flex flex-wrap gap-2.5">
                <button
                  type="submit"
                  disabled={busy}
                  className="btn-civic-primary min-h-[42px] px-5 py-2 rounded-lg text-sm font-semibold cursor-pointer disabled:opacity-60"
                >
                  {busy ? 'Submitting…' : 'Submit access request'}
                </button>
                <button
                  type="button"
                  onClick={() => void refreshStaffRole()}
                  className="btn-civic-secondary min-h-[42px] px-4 py-2 rounded-lg text-sm font-semibold cursor-pointer"
                >
                  Check approval status
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    );
  }

  const tabs: { id: CMSTab; label: string; count?: number }[] = [
    { id: 'visual', label: 'Visual Editor' },
    { id: 'alerts', label: 'Alerts', count: store.alerts.length },
    { id: 'news', label: 'News', count: visibleNews.length },
    { id: 'events', label: 'Events', count: store.events.length },
    { id: 'services', label: 'Services', count: visibleServices.length },
    { id: 'departments', label: 'Departments', count: visibleDepts.length },
    { id: 'media', label: 'Hub Banners & Photos', count: store.hubMedia.length },
    { id: 'documents', label: 'Documents & PDFs', count: store.documents.length },
    { id: 'import', label: 'Bulk Import' },
    { id: 'revisions', label: 'History', count: store.revisions.length },
    ...(isAdmin
      ? [
          {
            id: 'feedback' as CMSTab,
            label: 'Feedback',
            count: feedback.filter((item) => item.status !== 'done').length,
          },
          { id: 'staff' as CMSTab, label: 'Staff & Roles' },
        ]
      : []),
    { id: 'architecture', label: 'Governance & Launch' },
  ];

  return (
    <div className="surface-canvas">
      {/* Studio Header */}
      <section className="surface-card border-b border-hairline">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-8 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <nav
              aria-label="Breadcrumb"
              className="flex items-center gap-2 text-xs sm:text-sm text-muted-ink"
            >
              <button
                type="button"
                onClick={onGoHome}
                className="hover:text-primary-ink underline-offset-4 hover:underline cursor-pointer min-h-[36px] inline-flex items-center"
              >
                Public Portal
              </button>
              <span aria-hidden="true">/</span>
              <span className="text-primary-ink font-medium">Staff Content Studio</span>
            </nav>
            <div className="flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={onGoHome}
                className="inline-flex items-center gap-1.5 text-sm font-semibold accent-text hover:underline underline-offset-4 min-h-[36px] cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                <span>View live site</span>
              </button>
              <button
                type="button"
                onClick={() => void signOutUser()}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-ink hover:text-primary-ink min-h-[36px] cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Sign out</span>
              </button>
            </div>
          </div>

          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5">
            <div className="max-w-2xl">
              <p className="text-xs font-medium text-muted-ink">
                Standalone Cloud CMS · {user.email} · {ROLE_LABELS[effectiveRole]}
                {activeDeptFilter ? ` (${activeDeptFilter.abbreviation})` : ' (All offices)'}
              </p>
              <h1
                ref={headingRef}
                tabIndex={-1}
                className="mt-1.5 font-display text-3xl sm:text-4xl font-semibold text-primary-ink leading-[1.15] focus:outline-none"
              >
                Staff Content Studio
              </h1>
              <p className="mt-2 text-sm sm:text-base text-secondary-ink leading-relaxed">
                Manage county alerts, news, events, services, department details, and staff roles
                directly in your own cloud database—replacing Drupal and third-party vendor lock-in.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center">
              <label className="min-h-[42px] px-3.5 py-2 rounded-lg surface-subtle border border-hairline flex items-center gap-2 text-xs sm:text-sm font-medium text-primary-ink cursor-pointer">
                <input
                  type="checkbox"
                  checked={previewDrafts}
                  onChange={(e) => onTogglePreviewDrafts(e.target.checked)}
                  className="w-4 h-4 accent-[var(--accent-primary)]"
                />
                <span>Preview drafts on site</span>
              </label>
            </div>
          </div>

          {/* Utility Actions */}
          <div className="flex flex-wrap items-center gap-2.5 pt-2">
            <button
              type="button"
              disabled={isSyncing || busy}
              onClick={() => void onRefreshFromCloud()}
              className="btn-civic-secondary min-h-[38px] px-3.5 py-1.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isSyncing ? 'animate-spin' : ''}`} aria-hidden="true" />
              <span>{isSyncing ? 'Syncing…' : 'Refresh from database'}</span>
            </button>
            <button
              type="button"
              onClick={handleExport}
              className="btn-civic-secondary min-h-[38px] px-3.5 py-1.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Export JSON backup</span>
            </button>
            {isAdmin && persistedCount === 0 && (
              <button
                type="button"
                disabled={busy}
                onClick={() => void handleSeedStarter()}
                className="btn-civic-primary min-h-[38px] px-3.5 py-1.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
              >
                <Database className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Load starter county records (9 items)</span>
              </button>
            )}
            <span className="text-xs text-muted-ink tabular-nums ml-auto">
              {persistedCount} records saved in cloud DB
            </span>
          </div>

          {/* Content Type Tabs */}
          <div
            role="tablist"
            aria-label="Manage content types"
            className="flex gap-2 overflow-x-auto pb-1"
          >
            {tabs.map((item) => (
              <button
                key={item.id}
                role="tab"
                type="button"
                aria-selected={tab === item.id}
                onClick={() => {
                  setTab(item.id);
                  setEditingAlert(null);
                  setEditingNews(null);
                  setEditingEvent(null);
                  setEditingService(null);
                  setEditingDept(null);
                  setConfirmDeleteKey(null);
                }}
                className={`min-h-[40px] px-4 py-2 rounded-lg text-sm font-semibold border whitespace-nowrap shrink-0 cursor-pointer tabular-nums ${
                  tab === item.id
                    ? 'btn-civic-primary border-transparent'
                    : 'surface-canvas border-hairline text-secondary-ink hover:text-primary-ink'
                }`}
              >
                {item.label}
                {item.count !== undefined ? ` (${item.count})` : ''}
              </button>
            ))}
          </div>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-12 space-y-6">
        {(syncError || actionError) && (
          <div
            role="alert"
            className="surface-card border border-hairline rounded-xl px-4 py-3 text-sm text-primary-ink flex items-start gap-2.5"
          >
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
            <span>{actionError || syncError}</span>
          </div>
        )}

        {toast && (
          <div
            role="status"
            aria-live="polite"
            className="surface-card border border-hairline rounded-xl px-4 py-3 text-sm font-medium text-primary-ink flex items-center gap-2.5"
          >
            <CheckCircle2 className="w-4 h-4 accent-text shrink-0" aria-hidden="true" />
            <span>{toast}</span>
          </div>
        )}

        {/* VISUAL EDITOR TAB (Wix-like click-to-edit canvas + docked inspector) */}
        {tab === 'visual' && (
          <CMSVisualEditor
            store={store}
            persistedIds={persistedIds}
            isAdmin={isAdmin}
            canEditContent={canEditContent}
            assignedDeptId={assignedDeptId}
            activeDeptAbbr={activeDeptFilter?.abbreviation}
            busy={busy}
            onOpenVisualEditorForPage={onOpenVisualEditorForPage}
            onSaveAlert={(item, st) =>
              runAction(
                () => saveAlertToDatabase(item, st, actor, persistedIds.alerts.has(item.id)),
                `Alert "${item.title}" saved as ${STATUS_LABELS[st]}.`,
              )
            }
            onDeleteAlert={(id, title) =>
              runAction(
                () => deleteCMSDoc('cms_alerts', id, title, 'alert', actor),
                `Deleted alert "${title}".`,
              )
            }
            onSaveNews={(item, deptId, st) =>
              runAction(
                () => saveNewsToDatabase(item, deptId, st, actor, persistedIds.news.has(item.id)),
                `News item "${item.title}" saved as ${STATUS_LABELS[st]}.`,
              )
            }
            onDeleteNews={(id, title) =>
              runAction(
                () => deleteCMSDoc('cms_news', id, title, 'news', actor),
                `Deleted "${title}".`,
              )
            }
            onSaveEvent={(item, deptId, st) =>
              runAction(
                () => saveEventToDatabase(item, deptId, st, actor, persistedIds.events.has(item.id)),
                `Event "${item.title}" saved as ${STATUS_LABELS[st]}.`,
              )
            }
            onDeleteEvent={(id, title) =>
              runAction(
                () => deleteCMSDoc('cms_events', id, title, 'event', actor),
                `Deleted "${title}".`,
              )
            }
            onSaveService={(item, st) =>
              runAction(
                () => saveServiceToDatabase(item, st, actor, persistedIds.services.has(item.id)),
                `Service "${item.title}" saved as ${STATUS_LABELS[st]}.`,
              )
            }
            onSaveDepartment={(item, st) =>
              runAction(
                () =>
                  saveDepartmentToDatabase(
                    item,
                    st,
                    actor,
                    persistedIds.departments.has(item.id),
                  ),
                `Department "${item.name}" updated.`,
              )
            }
          />
        )}

        {/* ALERTS TAB */}
        {tab === 'alerts' && (
          <section className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-display text-2xl font-semibold text-primary-ink">
                  Site-Wide Alerts &amp; Service Notices
                </h2>
                <p className="text-sm text-secondary-ink">
                  Appears across the top of every page. Global alert edits require Site Admin.
                </p>
              </div>
              {isAdmin && (
                <button
                  type="button"
                  onClick={() =>
                    setEditingAlert({
                      id: `alert-${Date.now()}`,
                      level: 'Notice',
                      title: '',
                      detail: '',
                      effectiveDate: 'Dec 2026',
                      actionText: 'Learn more',
                      targetSection: '#alerts',
                    })
                  }
                  className="btn-civic-primary min-h-[42px] px-4 py-2 rounded-lg text-sm font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Plus className="w-4 h-4" aria-hidden="true" />
                  <span>New alert</span>
                </button>
              )}
            </div>

            {editingAlert && isAdmin && (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  void runAction(async () => {
                    await saveAlertToDatabase(
                      editingAlert,
                      'published',
                      actor,
                      persistedIds.alerts.has(editingAlert.id),
                    );
                    setEditingAlert(null);
                  }, `Alert "${editingAlert.title}" published.`);
                }}
                className="surface-card border border-hairline rounded-xl p-6 space-y-4"
              >
                <h3 className="text-base font-semibold text-primary-ink">Edit alert notice</h3>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <label className="text-xs font-medium text-muted-ink space-y-1">
                    <span>Level</span>
                    <select
                      value={editingAlert.level}
                      onChange={(e) =>
                        setEditingAlert({
                          ...editingAlert,
                          level: e.target.value as 'Notice' | 'Advisory',
                        })
                      }
                      className="w-full min-h-[42px] px-3 rounded-lg surface-canvas border border-hairline text-sm text-primary-ink"
                    >
                      <option value="Notice">Notice</option>
                      <option value="Advisory">Advisory</option>
                    </select>
                  </label>
                  <label className="sm:col-span-2 text-xs font-medium text-muted-ink space-y-1">
                    <span>Headline</span>
                    <input
                      type="text"
                      required
                      maxLength={200}
                      value={editingAlert.title}
                      onChange={(e) => setEditingAlert({ ...editingAlert, title: e.target.value })}
                      className="w-full min-h-[42px] px-3 rounded-lg surface-canvas border border-hairline text-sm text-primary-ink"
                    />
                  </label>
                </div>
                <label className="block text-xs font-medium text-muted-ink space-y-1">
                  <span>Plain-language detail</span>
                  <textarea
                    rows={2}
                    required
                    maxLength={600}
                    value={editingAlert.detail}
                    onChange={(e) => setEditingAlert({ ...editingAlert, detail: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg surface-canvas border border-hairline text-sm text-primary-ink"
                  />
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <label className="text-xs font-medium text-muted-ink space-y-1">
                    <span>Action link label</span>
                    <input
                      type="text"
                      maxLength={80}
                      value={editingAlert.actionText}
                      onChange={(e) =>
                        setEditingAlert({ ...editingAlert, actionText: e.target.value })
                      }
                      className="w-full min-h-[42px] px-3 rounded-lg surface-canvas border border-hairline text-sm text-primary-ink"
                    />
                  </label>
                  <label className="text-xs font-medium text-muted-ink space-y-1">
                    <span>Target section</span>
                    <select
                      value={editingAlert.targetSection}
                      onChange={(e) =>
                        setEditingAlert({ ...editingAlert, targetSection: e.target.value })
                      }
                      className="w-full min-h-[42px] px-3 rounded-lg surface-canvas border border-hairline text-sm text-primary-ink"
                    >
                      <option value="#schedule">Trash &amp; Recycling (#schedule)</option>
                      <option value="#hhs">Food, Health &amp; Bills (#hhs)</option>
                      <option value="#housing">Housing Support (#housing)</option>
                      <option value="#alerts">Alert Montgomery (#alerts)</option>
                      <option value="#news-events">News &amp; Events (#news-events)</option>
                    </select>
                  </label>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <label className="text-xs font-medium text-muted-ink space-y-1">
                    <span>Next review date (optional)</span>
                    <input
                      type="date"
                      value={editingAlert.meta?.reviewDueDate || ''}
                      onChange={(e) =>
                        setEditingAlert({
                          ...editingAlert,
                          meta: {
                            status: editingAlert.meta?.status || 'draft',
                            updatedAt: editingAlert.meta?.updatedAt || 'Unsaved',
                            updatedBy: editingAlert.meta?.updatedBy || actor.displayName,
                            ...editingAlert.meta,
                            reviewDueDate: e.target.value,
                          },
                        })
                      }
                      className="w-full min-h-[42px] px-3 rounded-lg surface-canvas border border-hairline text-sm text-primary-ink"
                    />
                  </label>
                  <label className="text-xs font-medium text-muted-ink space-y-1">
                    <span>Auto-expire date (hides automatically after date)</span>
                    <input
                      type="date"
                      value={editingAlert.meta?.expiresAt || ''}
                      onChange={(e) =>
                        setEditingAlert({
                          ...editingAlert,
                          meta: {
                            status: editingAlert.meta?.status || 'draft',
                            updatedAt: editingAlert.meta?.updatedAt || 'Unsaved',
                            updatedBy: editingAlert.meta?.updatedBy || actor.displayName,
                            ...editingAlert.meta,
                            expiresAt: e.target.value,
                          },
                        })
                      }
                      className="w-full min-h-[42px] px-3 rounded-lg surface-canvas border border-hairline text-sm text-primary-ink"
                    />
                  </label>
                </div>
                <WorkflowButtons
                  busy={busy}
                  onAction={(st) =>
                    void runAction(async () => {
                      await saveAlertToDatabase(
                        editingAlert,
                        st,
                        actor,
                        persistedIds.alerts.has(editingAlert.id),
                      );
                      setEditingAlert(null);
                    }, `Alert saved as ${STATUS_LABELS[st]}.`)
                  }
                  onCancel={() => setEditingAlert(null)}
                />
              </form>
            )}

            <div className="surface-card border border-hairline rounded-xl divide-y divide-[var(--border-hairline)] overflow-hidden">
              {store.alerts.map((alert) => {
                const inDb = persistedIds.alerts.has(alert.id);
                const delKey = `alert:${alert.id}`;
                return (
                  <div
                    key={alert.id}
                    className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-medium text-muted-ink">
                        {STATUS_LABELS[alert.meta?.status || 'published']} · {alert.level} ·{' '}
                        {inDb ? 'Cloud DB' : 'Baseline template'} ·{' '}
                        {alert.meta?.updatedAt || alert.effectiveDate}
                      </p>
                      <h3 className="mt-1 text-base font-semibold text-primary-ink">
                        {alert.title}
                      </h3>
                      <p className="mt-1 text-sm text-secondary-ink">{alert.detail}</p>
                    </div>
                    {isAdmin && (
                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => setEditingAlert(alert)}
                          className="btn-civic-secondary min-h-[38px] px-3.5 py-1.5 rounded-lg text-xs font-semibold cursor-pointer"
                        >
                          Edit
                        </button>
                        {inDb &&
                          (confirmDeleteKey === delKey ? (
                            <span className="inline-flex items-center gap-2 text-xs">
                              <button
                                type="button"
                                disabled={busy}
                                onClick={() =>
                                  void runAction(async () => {
                                    await deleteCMSDoc(
                                      'cms_alerts',
                                      alert.id,
                                      alert.title,
                                      'alert',
                                      actor,
                                    );
                                    setConfirmDeleteKey(null);
                                  }, `Deleted alert "${alert.title}".`)
                                }
                                className="underline font-semibold accent-text cursor-pointer"
                              >
                                Delete
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteKey(null)}
                                className="underline text-muted-ink cursor-pointer"
                              >
                                Cancel
                              </button>
                            </span>
                          ) : (
                            <button
                              type="button"
                              aria-label={`Delete ${alert.title}`}
                              onClick={() => setConfirmDeleteKey(delKey)}
                              className="min-w-[38px] min-h-[38px] rounded-lg border border-hairline flex items-center justify-center text-muted-ink hover:text-primary-ink cursor-pointer"
                            >
                              <Trash2 className="w-4 h-4" aria-hidden="true" />
                            </button>
                          ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* NEWS TAB */}
        {tab === 'news' && (
          <section className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-display text-2xl font-semibold text-primary-ink">
                  News &amp; Press Releases
                </h2>
                <p className="text-sm text-secondary-ink">
                  {activeDeptFilter
                    ? `Scoped to ${activeDeptFilter.name} (${activeDeptFilter.abbreviation}).`
                    : 'All county announcements synced with the public portal.'}
                </p>
              </div>
              {canEditContent && (
                <button
                  type="button"
                  onClick={() => {
                    setEditingNewsDeptId(assignedDeptId === 'ALL' ? 'pio' : assignedDeptId);
                    setEditingNews({
                      id: `news-${Date.now()}`,
                      title: '',
                      deck: '',
                      body: [''],
                      category: 'Government',
                      date: 'December 20, 2026',
                      readTime: '2 min read',
                      department: activeDeptFilter?.abbreviation || 'PIO',
                      imageAlt: '',
                    });
                  }}
                  className="btn-civic-primary min-h-[42px] px-4 py-2 rounded-lg text-sm font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Plus className="w-4 h-4" aria-hidden="true" />
                  <span>New announcement</span>
                </button>
              )}
            </div>

            {editingNews && (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  void runAction(async () => {
                    await saveNewsToDatabase(
                      editingNews,
                      editingNewsDeptId,
                      'published',
                      actor,
                      persistedIds.news.has(editingNews.id),
                    );
                    setEditingNews(null);
                  }, `News item "${editingNews.title}" published.`);
                }}
                className="surface-card border border-hairline rounded-xl p-6 space-y-4"
              >
                <h3 className="text-base font-semibold text-primary-ink">
                  {canEditContent ? 'Edit announcement' : 'Review announcement status'}
                </h3>
                {canEditContent && (
                  <>
                    <label className="block text-xs font-medium text-muted-ink space-y-1">
                      <span>Headline</span>
                      <input
                        type="text"
                        required
                        maxLength={220}
                        value={editingNews.title}
                        onChange={(e) =>
                          setEditingNews({ ...editingNews, title: e.target.value })
                        }
                        className="w-full min-h-[42px] px-3 rounded-lg surface-canvas border border-hairline text-sm text-primary-ink"
                      />
                    </label>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      <label className="text-xs font-medium text-muted-ink space-y-1">
                        <span>Department label</span>
                        <input
                          type="text"
                          maxLength={80}
                          value={editingNews.department}
                          onChange={(e) =>
                            setEditingNews({ ...editingNews, department: e.target.value })
                          }
                          className="w-full min-h-[42px] px-3 rounded-lg surface-canvas border border-hairline text-sm text-primary-ink"
                        />
                      </label>
                      <label className="text-xs font-medium text-muted-ink space-y-1">
                        <span>Category</span>
                        <select
                          value={editingNews.category}
                          onChange={(e) =>
                            setEditingNews({ ...editingNews, category: e.target.value })
                          }
                          className="w-full min-h-[42px] px-3 rounded-lg surface-canvas border border-hairline text-sm text-primary-ink"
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
                      <label className="text-xs font-medium text-muted-ink space-y-1">
                        <span>Publish date label</span>
                        <input
                          type="text"
                          maxLength={60}
                          value={editingNews.date}
                          onChange={(e) =>
                            setEditingNews({ ...editingNews, date: e.target.value })
                          }
                          className="w-full min-h-[42px] px-3 rounded-lg surface-canvas border border-hairline text-sm text-primary-ink"
                        />
                      </label>
                    </div>
                    <label className="block text-xs font-medium text-muted-ink space-y-1">
                      <span>Short summary</span>
                      <textarea
                        rows={2}
                        required
                        maxLength={500}
                        value={editingNews.deck}
                        onChange={(e) =>
                          setEditingNews({ ...editingNews, deck: e.target.value })
                        }
                        className="w-full px-3 py-2 rounded-lg surface-canvas border border-hairline text-sm text-primary-ink"
                      />
                    </label>
                    <label className="block text-xs font-medium text-muted-ink space-y-1">
                      <span>Full body (separate paragraphs with a blank line)</span>
                      <textarea
                        rows={4}
                        value={editingNews.body.join('\n\n')}
                        onChange={(e) =>
                          setEditingNews({
                            ...editingNews,
                            body: e.target.value.split(/\n{2,}/).filter(Boolean),
                          })
                        }
                        className="w-full px-3 py-2 rounded-lg surface-canvas border border-hairline text-sm text-primary-ink"
                      />
                    </label>
                    {/* Article Photo Picker */}
                    <div className="surface-subtle border border-hairline rounded-xl p-4 sm:p-5 space-y-4">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <ImageIcon className="w-4 h-4 accent-text" aria-hidden="true" />
                          <span className="text-sm font-semibold text-primary-ink">
                            Article photo
                          </span>
                        </div>
                        {(editingNews.image || editingNews.imageKey || editingNews.imageUrl) && (
                          <button
                            type="button"
                            onClick={() =>
                              setEditingNews({
                                ...editingNews,
                                image: undefined,
                                imageKey: '',
                                imageUrl: '',
                                imageAlt: '',
                              })
                            }
                            className="inline-flex items-center gap-1 text-xs font-medium text-muted-ink hover:text-primary-ink cursor-pointer"
                          >
                            <X className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>Remove photo</span>
                          </button>
                        )}
                      </div>

                      {(() => {
                        const urlInvalid =
                          Boolean(editingNews.imageUrl?.trim()) &&
                          !isValidHttpsImageUrl(editingNews.imageUrl);
                        const previewSrc = resolveNewsImageSrc({
                          imageKey: editingNews.imageKey,
                          imageUrl: editingNews.imageUrl,
                          fallbackImage: editingNews.image,
                        });
                        return (
                          <>
                            {previewSrc && !urlInvalid && (
                              <div className="flex flex-col sm:flex-row gap-4 items-start">
                                <div className="w-full sm:w-56 aspect-[16/10] rounded-lg overflow-hidden border border-hairline surface-card shrink-0">
                                  <img
                                    src={previewSrc}
                                    alt={editingNews.imageAlt || editingNews.title || 'Article preview'}
                                    className="w-full h-full object-cover"
                                  />
                                </div>
                                <div className="flex-1 w-full space-y-2">
                                  <label className="block text-xs font-medium text-muted-ink space-y-1">
                                    <span>Photo description (alt text for screen readers)</span>
                                    <input
                                      type="text"
                                      maxLength={300}
                                      value={editingNews.imageAlt || ''}
                                      onChange={(e) =>
                                        setEditingNews({
                                          ...editingNews,
                                          imageAlt: e.target.value,
                                        })
                                      }
                                      placeholder="Describe what is shown in this photo"
                                      className="w-full min-h-[42px] px-3 rounded-lg surface-canvas border border-hairline text-sm text-primary-ink"
                                    />
                                  </label>
                                  {!editingNews.imageAlt?.trim() && (
                                    <p className="text-xs text-primary-ink flex items-center gap-1.5">
                                      <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                                      <span>Add alt text to meet county accessibility standards.</span>
                                    </p>
                                  )}
                                </div>
                              </div>
                            )}

                            <div className="space-y-2">
                              <p className="text-xs font-medium text-muted-ink">
                                Choose from County Photo Library
                              </p>
                              <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
                                {COUNTY_PHOTO_LIBRARY.map((photo) => {
                                  const selected =
                                    editingNews.imageKey === photo.key &&
                                    !editingNews.imageUrl?.trim();
                                  return (
                                    <button
                                      key={photo.key}
                                      type="button"
                                      onClick={() =>
                                        setEditingNews({
                                          ...editingNews,
                                          imageKey: photo.key,
                                          imageUrl: '',
                                          image: photo.src,
                                          imageAlt: editingNews.imageAlt?.trim()
                                            ? editingNews.imageAlt
                                            : photo.defaultAlt,
                                        })
                                      }
                                      className={`text-left rounded-lg overflow-hidden border transition-colors cursor-pointer ${
                                        selected
                                          ? 'border-[var(--accent-primary)] ring-2 ring-[var(--accent-primary)]'
                                          : 'border-hairline hover:border-[var(--border-strong)]'
                                      }`}
                                    >
                                      <div className="aspect-[16/10] w-full overflow-hidden surface-card">
                                        <img
                                          src={photo.src}
                                          alt=""
                                          aria-hidden="true"
                                          className="w-full h-full object-cover"
                                        />
                                      </div>
                                      <p className="px-2 py-1.5 text-[11px] font-medium text-primary-ink truncate surface-card">
                                        {photo.label}
                                      </p>
                                    </button>
                                  );
                                })}
                              </div>
                            </div>

                            <label className="block text-xs font-medium text-muted-ink space-y-1">
                              <span>Or paste an HTTPS photo URL (e.g., assets.montgomerycountymd.gov)</span>
                              <input
                                type="url"
                                maxLength={500}
                                value={editingNews.imageUrl || ''}
                                onChange={(e) => {
                                  const nextUrl = e.target.value;
                                  setEditingNews({
                                    ...editingNews,
                                    imageUrl: nextUrl,
                                    image: isValidHttpsImageUrl(nextUrl) && nextUrl.trim()
                                      ? nextUrl.trim()
                                      : resolveNewsImageSrc({
                                          imageKey: editingNews.imageKey,
                                        }),
                                  });
                                }}
                                placeholder="https://..."
                                className="w-full min-h-[42px] px-3 rounded-lg surface-canvas border border-hairline text-sm text-primary-ink"
                              />
                              {urlInvalid && (
                                <span className="block text-xs text-primary-ink font-medium pt-1">
                                  Enter a valid URL starting with https:// (500 characters max).
                                </span>
                              )}
                            </label>
                          </>
                        );
                      })()}
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <label className="text-xs font-medium text-muted-ink space-y-1">
                        <span>Next review date (optional)</span>
                        <input
                          type="date"
                          value={editingNews.meta?.reviewDueDate || ''}
                          onChange={(e) =>
                            setEditingNews({
                              ...editingNews,
                              meta: {
                                status: editingNews.meta?.status || 'draft',
                                updatedAt: editingNews.meta?.updatedAt || 'Unsaved',
                                updatedBy: editingNews.meta?.updatedBy || actor.displayName,
                                ...editingNews.meta,
                                reviewDueDate: e.target.value,
                              },
                            })
                          }
                          className="w-full min-h-[42px] px-3 rounded-lg surface-canvas border border-hairline text-sm text-primary-ink"
                        />
                      </label>
                      <label className="text-xs font-medium text-muted-ink space-y-1">
                        <span>Auto-expire date (auto-hides after date)</span>
                        <input
                          type="date"
                          value={editingNews.meta?.expiresAt || ''}
                          onChange={(e) =>
                            setEditingNews({
                              ...editingNews,
                              meta: {
                                status: editingNews.meta?.status || 'draft',
                                updatedAt: editingNews.meta?.updatedAt || 'Unsaved',
                                updatedBy: editingNews.meta?.updatedBy || actor.displayName,
                                ...editingNews.meta,
                                expiresAt: e.target.value,
                              },
                            })
                          }
                          className="w-full min-h-[42px] px-3 rounded-lg surface-canvas border border-hairline text-sm text-primary-ink"
                        />
                      </label>
                    </div>
                  </>
                )}
                <WorkflowButtons
                  busy={busy}
                  onAction={(st) =>
                    void runAction(async () => {
                      await saveNewsToDatabase(
                        editingNews,
                        editingNewsDeptId,
                        st,
                        actor,
                        persistedIds.news.has(editingNews.id),
                      );
                      setEditingNews(null);
                    }, `News item saved as ${STATUS_LABELS[st]}.`)
                  }
                  onCancel={() => setEditingNews(null)}
                />
              </form>
            )}

            <div className="surface-card border border-hairline rounded-xl divide-y divide-[var(--border-hairline)] overflow-hidden">
              {visibleNews.map((item) => {
                const inDb = persistedIds.news.has(item.id);
                const delKey = `news:${item.id}`;
                return (
                  <div
                    key={item.id}
                    className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div className="flex items-start gap-4 min-w-0">
                      {item.image && (
                        <div className="hidden sm:block w-24 aspect-[16/10] rounded-lg overflow-hidden border border-hairline surface-subtle shrink-0">
                          <img
                            src={item.image}
                            alt=""
                            aria-hidden="true"
                            className="w-full h-full object-cover"
                          />
                        </div>
                      )}
                      <div className="min-w-0">
                        <p className="text-xs font-medium text-muted-ink">
                          {STATUS_LABELS[item.meta?.status || 'published']} · {item.department} ·{' '}
                          {item.category} · {inDb ? 'Cloud DB' : 'Baseline template'} · {item.date}
                        </p>
                        <h3 className="mt-1 text-base font-semibold text-primary-ink">
                          {item.title}
                        </h3>
                        <p className="mt-1 text-sm text-secondary-ink line-clamp-2">{item.deck}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingNewsDeptId(assignedDeptId === 'ALL' ? 'pio' : assignedDeptId);
                          setEditingNews(item);
                        }}
                        className="btn-civic-secondary min-h-[38px] px-3.5 py-1.5 rounded-lg text-xs font-semibold cursor-pointer"
                      >
                        {canEditContent ? 'Edit' : 'Review'}
                      </button>
                      {isAdmin &&
                        inDb &&
                        (confirmDeleteKey === delKey ? (
                          <span className="inline-flex items-center gap-2 text-xs">
                            <button
                              type="button"
                              disabled={busy}
                              onClick={() =>
                                void runAction(async () => {
                                  await deleteCMSDoc(
                                    'cms_news',
                                    item.id,
                                    item.title,
                                    'news',
                                    actor,
                                  );
                                  setConfirmDeleteKey(null);
                                }, `Deleted "${item.title}".`)
                              }
                              className="underline font-semibold accent-text cursor-pointer"
                            >
                              Delete
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteKey(null)}
                              className="underline text-muted-ink cursor-pointer"
                            >
                              Cancel
                            </button>
                          </span>
                        ) : (
                          <button
                            type="button"
                            aria-label={`Delete ${item.title}`}
                            onClick={() => setConfirmDeleteKey(delKey)}
                            className="min-w-[38px] min-h-[38px] rounded-lg border border-hairline flex items-center justify-center text-muted-ink hover:text-primary-ink cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" aria-hidden="true" />
                          </button>
                        ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* EVENTS TAB */}
        {tab === 'events' && (
          <section className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-display text-2xl font-semibold text-primary-ink">
                  Meetings, Hearings &amp; Events
                </h2>
                <p className="text-sm text-secondary-ink">
                  Every listing requires upfront accessibility details for residents.
                </p>
              </div>
              {canEditContent && (
                <button
                  type="button"
                  onClick={() => {
                    setEditingEventDeptId(assignedDeptId === 'ALL' ? 'pio' : assignedDeptId);
                    setEditingEvent({
                      id: `evt-${Date.now()}`,
                      title: '',
                      dateDisplay: 'Thu, Feb 4',
                      isoStart: '20270204T183000',
                      isoEnd: '20270204T200000',
                      timeDisplay: '6:30 PM – 8:00 PM',
                      location: '',
                      category: 'community',
                      categoryLabel: 'Community',
                      summary: '',
                      accessibility: 'Step-free entrance · ASL & interpretation on request',
                    });
                  }}
                  className="btn-civic-primary min-h-[42px] px-4 py-2 rounded-lg text-sm font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Plus className="w-4 h-4" aria-hidden="true" />
                  <span>New event</span>
                </button>
              )}
            </div>

            {editingEvent && (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  void runAction(async () => {
                    await saveEventToDatabase(
                      editingEvent,
                      editingEventDeptId,
                      'published',
                      actor,
                      persistedIds.events.has(editingEvent.id),
                    );
                    setEditingEvent(null);
                  }, `Event "${editingEvent.title}" published.`);
                }}
                className="surface-card border border-hairline rounded-xl p-6 space-y-4"
              >
                <h3 className="text-base font-semibold text-primary-ink">Edit event</h3>
                {canEditContent && (
                  <>
                    <label className="block text-xs font-medium text-muted-ink space-y-1">
                      <span>Event title</span>
                      <input
                        type="text"
                        required
                        maxLength={220}
                        value={editingEvent.title}
                        onChange={(e) =>
                          setEditingEvent({ ...editingEvent, title: e.target.value })
                        }
                        className="w-full min-h-[42px] px-3 rounded-lg surface-canvas border border-hairline text-sm text-primary-ink"
                      />
                    </label>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      <label className="text-xs font-medium text-muted-ink space-y-1">
                        <span>Category</span>
                        <select
                          value={editingEvent.category}
                          onChange={(e) => {
                            const cat = e.target.value as Exclude<EventCategory, 'all'>;
                            const labelMap: Record<Exclude<EventCategory, 'all'>, string> = {
                              hearing: 'Public Hearing',
                              community: 'Community',
                              library: 'Library',
                              recreation: 'Recreation',
                            };
                            setEditingEvent({
                              ...editingEvent,
                              category: cat,
                              categoryLabel: labelMap[cat],
                            });
                          }}
                          className="w-full min-h-[42px] px-3 rounded-lg surface-canvas border border-hairline text-sm text-primary-ink"
                        >
                          <option value="hearing">Public Hearing</option>
                          <option value="community">Community</option>
                          <option value="library">Library</option>
                          <option value="recreation">Recreation</option>
                        </select>
                      </label>
                      <label className="text-xs font-medium text-muted-ink space-y-1">
                        <span>Date label</span>
                        <input
                          type="text"
                          maxLength={60}
                          value={editingEvent.dateDisplay}
                          onChange={(e) =>
                            setEditingEvent({ ...editingEvent, dateDisplay: e.target.value })
                          }
                          className="w-full min-h-[42px] px-3 rounded-lg surface-canvas border border-hairline text-sm text-primary-ink"
                        />
                      </label>
                      <label className="text-xs font-medium text-muted-ink space-y-1">
                        <span>Time label</span>
                        <input
                          type="text"
                          maxLength={60}
                          value={editingEvent.timeDisplay}
                          onChange={(e) =>
                            setEditingEvent({ ...editingEvent, timeDisplay: e.target.value })
                          }
                          className="w-full min-h-[42px] px-3 rounded-lg surface-canvas border border-hairline text-sm text-primary-ink"
                        />
                      </label>
                    </div>
                    <label className="block text-xs font-medium text-muted-ink space-y-1">
                      <span>Location or virtual link note</span>
                      <input
                        type="text"
                        required
                        maxLength={240}
                        value={editingEvent.location}
                        onChange={(e) =>
                          setEditingEvent({ ...editingEvent, location: e.target.value })
                        }
                        className="w-full min-h-[42px] px-3 rounded-lg surface-canvas border border-hairline text-sm text-primary-ink"
                      />
                    </label>
                    <label className="block text-xs font-medium text-muted-ink space-y-1">
                      <span>Summary</span>
                      <textarea
                        rows={2}
                        required
                        maxLength={800}
                        value={editingEvent.summary}
                        onChange={(e) =>
                          setEditingEvent({ ...editingEvent, summary: e.target.value })
                        }
                        className="w-full px-3 py-2 rounded-lg surface-canvas border border-hairline text-sm text-primary-ink"
                      />
                    </label>
                    <label className="block text-xs font-medium text-muted-ink space-y-1">
                      <span>Accessibility accommodations (required)</span>
                      <input
                        type="text"
                        required
                        maxLength={300}
                        value={editingEvent.accessibility}
                        onChange={(e) =>
                          setEditingEvent({ ...editingEvent, accessibility: e.target.value })
                        }
                        className="w-full min-h-[42px] px-3 rounded-lg surface-canvas border border-hairline text-sm text-primary-ink"
                      />
                    </label>
                  </>
                )}
                <WorkflowButtons
                  busy={busy}
                  onAction={(st) =>
                    void runAction(async () => {
                      await saveEventToDatabase(
                        editingEvent,
                        editingEventDeptId,
                        st,
                        actor,
                        persistedIds.events.has(editingEvent.id),
                      );
                      setEditingEvent(null);
                    }, `Event saved as ${STATUS_LABELS[st]}.`)
                  }
                  onCancel={() => setEditingEvent(null)}
                />
              </form>
            )}

            <div className="surface-card border border-hairline rounded-xl divide-y divide-[var(--border-hairline)] overflow-hidden">
              {store.events.map((evt) => {
                const inDb = persistedIds.events.has(evt.id);
                const delKey = `event:${evt.id}`;
                return (
                  <div
                    key={evt.id}
                    className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-medium text-muted-ink tabular-nums">
                        {STATUS_LABELS[evt.meta?.status || 'published']} · {evt.categoryLabel} ·{' '}
                        {evt.dateDisplay} · {inDb ? 'Cloud DB' : 'Baseline template'}
                      </p>
                      <h3 className="mt-1 text-base font-semibold text-primary-ink">{evt.title}</h3>
                      <p className="mt-0.5 text-xs text-secondary-ink">{evt.accessibility}</p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingEventDeptId(assignedDeptId === 'ALL' ? 'pio' : assignedDeptId);
                          setEditingEvent(evt);
                        }}
                        className="btn-civic-secondary min-h-[38px] px-3.5 py-1.5 rounded-lg text-xs font-semibold cursor-pointer"
                      >
                        {canEditContent ? 'Edit' : 'Review'}
                      </button>
                      {isAdmin &&
                        inDb &&
                        (confirmDeleteKey === delKey ? (
                          <span className="inline-flex items-center gap-2 text-xs">
                            <button
                              type="button"
                              disabled={busy}
                              onClick={() =>
                                void runAction(async () => {
                                  await deleteCMSDoc(
                                    'cms_events',
                                    evt.id,
                                    evt.title,
                                    'event',
                                    actor,
                                  );
                                  setConfirmDeleteKey(null);
                                }, `Deleted "${evt.title}".`)
                              }
                              className="underline font-semibold accent-text cursor-pointer"
                            >
                              Delete
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteKey(null)}
                              className="underline text-muted-ink cursor-pointer"
                            >
                              Cancel
                            </button>
                          </span>
                        ) : (
                          <button
                            type="button"
                            aria-label={`Delete ${evt.title}`}
                            onClick={() => setConfirmDeleteKey(delKey)}
                            className="min-w-[38px] min-h-[38px] rounded-lg border border-hairline flex items-center justify-center text-muted-ink hover:text-primary-ink cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" aria-hidden="true" />
                          </button>
                        ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* SERVICES TAB */}
        {tab === 'services' && (
          <section className="space-y-5">
            <h2 className="font-display text-2xl font-semibold text-primary-ink">
              Resident Services Directory
            </h2>
            {editingService && (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  void runAction(async () => {
                    await saveServiceToDatabase(
                      editingService,
                      'published',
                      actor,
                      persistedIds.services.has(editingService.id),
                    );
                    setEditingService(null);
                  }, `Service "${editingService.title}" published.`);
                }}
                className="surface-card border border-hairline rounded-xl p-6 space-y-4"
              >
                <h3 className="text-base font-semibold text-primary-ink">
                  Edit service: {editingService.title}
                </h3>
                {canEditContent && (
                  <>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <label className="text-xs font-medium text-muted-ink space-y-1">
                        <span>Service title</span>
                        <input
                          type="text"
                          required
                          maxLength={180}
                          value={editingService.title}
                          onChange={(e) =>
                            setEditingService({ ...editingService, title: e.target.value })
                          }
                          className="w-full min-h-[42px] px-3 rounded-lg surface-canvas border border-hairline text-sm text-primary-ink"
                        />
                      </label>
                      <label className="text-xs font-medium text-muted-ink space-y-1">
                        <span>Category</span>
                        <select
                          value={editingService.category}
                          onChange={(e) =>
                            setEditingService({
                              ...editingService,
                              category: e.target.value as Exclude<ServiceCategory, 'all'>,
                            })
                          }
                          className="w-full min-h-[42px] px-3 rounded-lg surface-canvas border border-hairline text-sm text-primary-ink"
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
                    </div>
                    <label className="block text-xs font-medium text-muted-ink space-y-1">
                      <span>Short description</span>
                      <input
                        type="text"
                        required
                        maxLength={300}
                        value={editingService.shortDesc}
                        onChange={(e) =>
                          setEditingService({ ...editingService, shortDesc: e.target.value })
                        }
                        className="w-full min-h-[42px] px-3 rounded-lg surface-canvas border border-hairline text-sm text-primary-ink"
                      />
                    </label>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <label className="text-xs font-medium text-muted-ink space-y-1">
                        <span>Estimated time</span>
                        <input
                          type="text"
                          maxLength={80}
                          value={editingService.estimatedTime}
                          onChange={(e) =>
                            setEditingService({ ...editingService, estimatedTime: e.target.value })
                          }
                          className="w-full min-h-[42px] px-3 rounded-lg surface-canvas border border-hairline text-sm text-primary-ink"
                        />
                      </label>
                      <label className="text-xs font-medium text-muted-ink space-y-1">
                        <span>Fee note</span>
                        <input
                          type="text"
                          maxLength={120}
                          value={editingService.fee}
                          onChange={(e) =>
                            setEditingService({ ...editingService, fee: e.target.value })
                          }
                          className="w-full min-h-[42px] px-3 rounded-lg surface-canvas border border-hairline text-sm text-primary-ink"
                        />
                      </label>
                    </div>
                  </>
                )}
                <WorkflowButtons
                  busy={busy}
                  onAction={(st) =>
                    void runAction(async () => {
                      await saveServiceToDatabase(
                        editingService,
                        st,
                        actor,
                        persistedIds.services.has(editingService.id),
                      );
                      setEditingService(null);
                    }, `Service saved as ${STATUS_LABELS[st]}.`)
                  }
                  onCancel={() => setEditingService(null)}
                />
              </form>
            )}
            <div className="surface-card border border-hairline rounded-xl divide-y divide-[var(--border-hairline)] overflow-hidden">
              {visibleServices.map((svc) => {
                const inDb = persistedIds.services.has(svc.id);
                return (
                  <div
                    key={svc.id}
                    className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div>
                      <p className="text-xs font-medium text-muted-ink">
                        {STATUS_LABELS[svc.meta?.status || 'published']} · {svc.categoryLabel} ·{' '}
                        {svc.departmentName} · {inDb ? 'Cloud DB' : 'Baseline template'}
                      </p>
                      <h3 className="mt-1 text-base font-semibold text-primary-ink">{svc.title}</h3>
                      <p className="mt-0.5 text-sm text-secondary-ink">{svc.shortDesc}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setEditingService(svc)}
                      className="btn-civic-secondary min-h-[38px] px-3.5 py-1.5 rounded-lg text-xs font-semibold shrink-0 self-start sm:self-center cursor-pointer"
                    >
                      {canEditContent ? 'Edit' : 'Review'}
                    </button>
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* DEPARTMENTS TAB */}
        {tab === 'departments' && (
          <section className="space-y-5">
            <h2 className="font-display text-2xl font-semibold text-primary-ink">
              Department Microsites ({visibleDepts.length})
            </h2>
            {editingDept && canEditContent && (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  void runAction(async () => {
                    await saveDepartmentToDatabase(
                      editingDept,
                      'published',
                      actor,
                      persistedIds.departments.has(editingDept.id),
                    );
                    setEditingDept(null);
                  }, `Department "${editingDept.name}" updated.`);
                }}
                className="surface-card border border-hairline rounded-xl p-6 space-y-4"
              >
                <h3 className="text-base font-semibold text-primary-ink">
                  Edit {editingDept.name} ({editingDept.abbreviation})
                </h3>
                <label className="block text-xs font-medium text-muted-ink space-y-1">
                  <span>Mission summary</span>
                  <input
                    type="text"
                    required
                    maxLength={500}
                    value={editingDept.mission}
                    onChange={(e) => setEditingDept({ ...editingDept, mission: e.target.value })}
                    className="w-full min-h-[42px] px-3 rounded-lg surface-canvas border border-hairline text-sm text-primary-ink"
                  />
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <label className="text-xs font-medium text-muted-ink space-y-1">
                    <span>Phone</span>
                    <input
                      type="text"
                      maxLength={80}
                      value={editingDept.phone}
                      onChange={(e) => setEditingDept({ ...editingDept, phone: e.target.value })}
                      className="w-full min-h-[42px] px-3 rounded-lg surface-canvas border border-hairline text-sm text-primary-ink tabular-nums"
                    />
                  </label>
                  <label className="text-xs font-medium text-muted-ink space-y-1">
                    <span>Hours</span>
                    <input
                      type="text"
                      maxLength={160}
                      value={editingDept.hours}
                      onChange={(e) => setEditingDept({ ...editingDept, hours: e.target.value })}
                      className="w-full min-h-[42px] px-3 rounded-lg surface-canvas border border-hairline text-sm text-primary-ink"
                    />
                  </label>
                  <label className="text-xs font-medium text-muted-ink space-y-1">
                    <span>Email</span>
                    <input
                      type="email"
                      maxLength={160}
                      value={editingDept.email ?? ''}
                      onChange={(e) => setEditingDept({ ...editingDept, email: e.target.value })}
                      className="w-full min-h-[42px] px-3 rounded-lg surface-canvas border border-hairline text-sm text-primary-ink"
                    />
                  </label>
                </div>
                <label className="block text-xs font-medium text-muted-ink space-y-1">
                  <span>Address</span>
                  <input
                    type="text"
                    maxLength={240}
                    value={editingDept.address}
                    onChange={(e) => setEditingDept({ ...editingDept, address: e.target.value })}
                    className="w-full min-h-[42px] px-3 rounded-lg surface-canvas border border-hairline text-sm text-primary-ink"
                  />
                </label>

                {/* Department Hero Photo Picker */}
                <div className="surface-subtle border border-hairline rounded-xl p-4 space-y-3.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <ImageIcon className="w-4 h-4 accent-text" aria-hidden="true" />
                      <h4 className="text-sm font-semibold text-primary-ink">
                        Department Hero Photo (optional)
                      </h4>
                    </div>
                    {(editingDept.heroImageKey ||
                      editingDept.heroImageUrl ||
                      editingDept.heroImage) && (
                      <button
                        type="button"
                        onClick={() =>
                          setEditingDept({
                            ...editingDept,
                            heroImageKey: '',
                            heroImageUrl: '',
                            heroImage: undefined,
                            heroImageAlt: '',
                          })
                        }
                        className="text-xs font-semibold text-muted-ink hover:text-primary-ink underline cursor-pointer"
                      >
                        Remove photo
                      </button>
                    )}
                  </div>

                  {(editingDept.heroImageKey ||
                    editingDept.heroImageUrl ||
                    editingDept.heroImage) && (
                    <div className="flex flex-col sm:flex-row gap-3 items-start">
                      <img
                        src={resolveMediaImageSrc({
                          imageKey: editingDept.heroImageKey,
                          imageUrl: editingDept.heroImageUrl,
                          fallbackImage: editingDept.heroImage,
                        })}
                        alt={editingDept.heroImageAlt || `${editingDept.name} hero preview`}
                        className="w-full sm:w-44 aspect-[16/9] object-cover rounded-lg border border-hairline shrink-0"
                      />
                      <p className="text-xs text-secondary-ink leading-relaxed">
                        Shown in the right-hand editorial hero panel of the {editingDept.name}{' '}
                        microsite.
                      </p>
                    </div>
                  )}

                  <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-2">
                    {COUNTY_PHOTO_LIBRARY.map((asset) => {
                      const active =
                        !editingDept.heroImageUrl?.trim() &&
                        editingDept.heroImageKey === asset.key;
                      return (
                        <button
                          key={asset.key}
                          type="button"
                          onClick={() =>
                            setEditingDept({
                              ...editingDept,
                              heroImageKey: asset.key,
                              heroImageUrl: '',
                              heroImage: asset.src,
                              heroImageAlt: editingDept.heroImageAlt?.trim() || asset.defaultAlt,
                            })
                          }
                          className={`text-left rounded-lg border overflow-hidden cursor-pointer ${
                            active
                              ? 'border-[var(--accent-primary)] ring-2 ring-[var(--accent-primary)]/30'
                              : 'border-hairline hover:border-[var(--border-strong)]'
                          }`}
                        >
                          <img
                            src={asset.src}
                            alt=""
                            className="w-full aspect-[16/10] object-cover"
                          />
                          <span className="block px-1.5 py-1 text-[11px] font-medium text-primary-ink truncate">
                            {asset.label}
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <label className="text-xs font-medium text-muted-ink space-y-1">
                      <span>Or verified https:// photo URL</span>
                      <input
                        type="url"
                        maxLength={500}
                        value={editingDept.heroImageUrl || ''}
                        onChange={(e) =>
                          setEditingDept({
                            ...editingDept,
                            heroImageUrl: e.target.value,
                            heroImage: e.target.value.trim() || editingDept.heroImage,
                          })
                        }
                        placeholder="https://www.montgomerycountymd.gov/media/..."
                        className="w-full min-h-[40px] px-3 rounded-lg surface-canvas border border-hairline text-xs sm:text-sm text-primary-ink"
                      />
                    </label>
                    <label className="text-xs font-medium text-muted-ink space-y-1">
                      <span>WCAG photo alt text (required when photo is set)</span>
                      <input
                        type="text"
                        maxLength={300}
                        value={editingDept.heroImageAlt || ''}
                        onChange={(e) =>
                          setEditingDept({ ...editingDept, heroImageAlt: e.target.value })
                        }
                        placeholder="Describe what appears in the department photo"
                        className="w-full min-h-[40px] px-3 rounded-lg surface-canvas border border-hairline text-xs sm:text-sm text-primary-ink"
                      />
                    </label>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2.5 pt-2">
                  <button
                    type="submit"
                    disabled={busy}
                    className="btn-civic-primary min-h-[42px] px-5 py-2 rounded-lg text-sm font-semibold cursor-pointer disabled:opacity-60"
                  >
                    {busy ? 'Publishing…' : 'Publish department updates'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditingDept(null)}
                    className="btn-civic-secondary min-h-[42px] px-4 py-2 rounded-lg text-sm font-semibold cursor-pointer"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            )}
            <div className="surface-card border border-hairline rounded-xl divide-y divide-[var(--border-hairline)] overflow-hidden">
              {visibleDepts.map((dept) => {
                const inDb = persistedIds.departments.has(dept.id);
                return (
                  <div
                    key={dept.id}
                    className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div>
                      <p className="text-xs font-medium text-muted-ink tabular-nums">
                        {dept.abbreviation} · {dept.category} · {dept.phone} ·{' '}
                        {inDb ? 'Cloud DB' : 'Baseline template'}
                      </p>
                      <h3 className="text-base font-semibold text-primary-ink">{dept.name}</h3>
                    </div>
                    {canEditContent && (
                      <button
                        type="button"
                        onClick={() => setEditingDept(dept)}
                        className="btn-civic-secondary min-h-[38px] px-3.5 py-1.5 rounded-lg text-xs font-semibold shrink-0 self-start sm:self-center cursor-pointer"
                      >
                        Edit details
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* HUB BANNERS & COUNTY PHOTO LIBRARY TAB */}
        {tab === 'media' && (
          <CMSHubMediaPanel
            hubMedia={store.hubMedia}
            persistedHubIds={persistedIds.hubMedia}
            actor={actor}
            isAdmin={isAdmin}
            canEditDept={(deptId) =>
              isAdmin ||
              (effectiveRole === 'editor' && (assignedDeptId === 'ALL' || assignedDeptId === deptId))
            }
            isReviewerOnly={!canEditContent}
            onRefresh={onRefreshFromCloud}
            onFlash={flash}
            onError={(msg) => {
              setToast(null);
              setActionError(msg);
            }}
          />
        )}

        {/* REVISION LOG TAB */}
        {tab === 'revisions' && (
          <section className="space-y-4">
            <h2 className="font-display text-2xl font-semibold text-primary-ink">
              Immutable Audit &amp; Publishing Log
            </h2>
            <p className="text-sm text-secondary-ink">
              Every create, update, publish, delete, and role change is permanently logged with
              server timestamps and cannot be altered or erased.
            </p>
            <div className="surface-card border border-hairline rounded-xl divide-y divide-[var(--border-hairline)] overflow-hidden">
              {store.revisions.length === 0 ? (
                <p className="p-6 text-sm text-secondary-ink">
                  No cloud audit records yet. Publish or update any item to create the first entry.
                </p>
              ) : (
                store.revisions.map((rev) => (
                  <div
                    key={rev.id}
                    className="p-4 sm:p-5 flex flex-wrap justify-between gap-2 text-sm"
                  >
                    <div>
                      <span className="font-semibold text-primary-ink">{rev.title}</span>
                      <span className="text-muted-ink">
                        {' '}
                        · {rev.contentType} · {rev.action}
                      </span>
                    </div>
                    <p className="text-xs text-muted-ink tabular-nums">
                      {rev.editor} · {rev.timestamp}
                    </p>
                  </div>
                ))
              )}
            </div>
          </section>
        )}

        {/* RESIDENT FEEDBACK TAB (Admin Only) */}
        {tab === 'feedback' && isAdmin && (
          <CMSFeedbackInbox
            items={feedback}
            loading={feedbackLoading}
            emailAlerts={feedbackEmails}
            staffName={actor.displayName}
            onReload={reloadFeedback}
            onFlash={flash}
            onError={(msg) => {
              setToast(null);
              setActionError(msg);
            }}
          />
        )}

        {/* STAFF & ROLES TAB (Admin Only) */}
        {tab === 'staff' && isAdmin && (
          <section className="space-y-8">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-display text-2xl font-semibold text-primary-ink">
                  Staff Accounts &amp; Department Permissions
                </h2>
                <p className="text-sm text-secondary-ink">
                  Approve staff requests and scope editors to specific county departments without
                  external admin tools.
                </p>
              </div>
              <button
                type="button"
                disabled={staffDirLoading}
                onClick={() => void loadStaffTab()}
                className="btn-civic-secondary min-h-[38px] px-3.5 py-1.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <RefreshCw
                  className={`w-3.5 h-3.5 ${staffDirLoading ? 'animate-spin' : ''}`}
                  aria-hidden="true"
                />
                <span>Refresh list</span>
              </button>
            </div>

            {/* Pending Requests */}
            <div className="space-y-3">
              <h3 className="text-base font-semibold text-primary-ink flex items-center gap-2">
                <UserPlus className="w-4 h-4 accent-text" aria-hidden="true" />
                <span>Pending Access Requests</span>
              </h3>
              <div className="surface-card border border-hairline rounded-xl divide-y divide-[var(--border-hairline)] overflow-hidden">
                {staffRequests.filter((r) => r.status === 'pending').length === 0 ? (
                  <p className="p-5 text-sm text-secondary-ink">No pending access requests.</p>
                ) : (
                  staffRequests
                    .filter((r) => r.status === 'pending')
                    .map((req) => {
                      const chosenRole = requestRoleChoices[req.uid] || 'editor';
                      return (
                        <div
                          key={req.uid}
                          className="p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                        >
                          <div className="space-y-1">
                            <p className="text-sm font-semibold text-primary-ink">
                              {req.displayName}{' '}
                              <span className="font-normal text-muted-ink">· {req.email}</span>
                            </p>
                            <p className="text-xs text-muted-ink">
                              Requested scope: {req.requestedDepartmentId} · {req.createdAtLabel}
                            </p>
                            <p className="text-sm text-secondary-ink">{req.reason}</p>
                          </div>
                          <div className="flex flex-wrap items-center gap-2 shrink-0">
                            <select
                              aria-label={`Assign role for ${req.displayName}`}
                              value={chosenRole}
                              onChange={(e) =>
                                setRequestRoleChoices((prev) => ({
                                  ...prev,
                                  [req.uid]: e.target.value as StaffRole,
                                }))
                              }
                              className="min-h-[38px] px-2.5 rounded-lg surface-canvas border border-hairline text-xs text-primary-ink"
                            >
                              <option value="editor">Editor</option>
                              <option value="reviewer">Reviewer</option>
                              <option value="admin">Site Admin</option>
                            </select>
                            <button
                              type="button"
                              disabled={busy}
                              onClick={() =>
                                void (async () => {
                                  await runAction(async () => {
                                    await approveStaffRequest(
                                      req,
                                      chosenRole,
                                      req.requestedDepartmentId,
                                      actor,
                                    );
                                  }, `Approved ${req.displayName} as ${ROLE_LABELS[chosenRole]}.`);
                                  await loadStaffTab();
                                })()
                              }
                              className="btn-civic-primary min-h-[38px] px-3.5 py-1.5 rounded-lg text-xs font-semibold cursor-pointer"
                            >
                              Approve
                            </button>
                            <button
                              type="button"
                              disabled={busy}
                              onClick={() =>
                                void (async () => {
                                  await runAction(async () => {
                                    await declineStaffRequest(req.uid, req.displayName, actor);
                                  }, `Declined request from ${req.displayName}.`);
                                  await loadStaffTab();
                                })()
                              }
                              className="btn-civic-secondary min-h-[38px] px-3.5 py-1.5 rounded-lg text-xs font-semibold cursor-pointer"
                            >
                              Decline
                            </button>
                          </div>
                        </div>
                      );
                    })
                )}
              </div>
            </div>

            {/* Active Staff Directory */}
            <div className="space-y-3">
              <h3 className="text-base font-semibold text-primary-ink">Assigned Staff Directory</h3>
              <div className="surface-card border border-hairline rounded-xl divide-y divide-[var(--border-hairline)] overflow-hidden">
                {staffDirectory.length === 0 ? (
                  <p className="p-5 text-sm text-secondary-ink">
                    Only the bootstrapped Site Admin ({user.email}) is active so far. Additional
                    staff appear here once approved.
                  </p>
                ) : (
                  staffDirectory.map((member) => (
                    <div
                      key={member.uid}
                      className="p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                    >
                      <div>
                        <p className="text-sm font-semibold text-primary-ink">
                          {member.displayName}{' '}
                          <span className="font-normal text-muted-ink">· {member.email}</span>
                        </p>
                        <p className="text-xs text-muted-ink">
                          {ROLE_LABELS[member.role]} · Scope: {member.departmentId} ·{' '}
                          {member.active ? 'Active' : 'Suspended'} · Updated {member.updatedAtLabel}
                        </p>
                      </div>
                      <div className="flex flex-wrap items-center gap-2">
                        <select
                          aria-label={`Change role for ${member.displayName}`}
                          value={member.role}
                          onChange={(e) =>
                            void (async () => {
                              const nextRole = e.target.value as StaffRole;
                              await runAction(async () => {
                                await upsertStaffMember({ ...member, role: nextRole }, true, actor);
                              }, `Updated ${member.displayName} to ${ROLE_LABELS[nextRole]}.`);
                              await loadStaffTab();
                            })()
                          }
                          className="min-h-[38px] px-2.5 rounded-lg surface-canvas border border-hairline text-xs text-primary-ink"
                        >
                          <option value="editor">Editor</option>
                          <option value="reviewer">Reviewer</option>
                          <option value="admin">Site Admin</option>
                        </select>
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() =>
                            void (async () => {
                              await runAction(async () => {
                                await upsertStaffMember(
                                  { ...member, active: !member.active },
                                  true,
                                  actor,
                                );
                              }, `${member.displayName} ${member.active ? 'suspended' : 'reactivated'}.`);
                              await loadStaffTab();
                            })()
                          }
                          className="btn-civic-secondary min-h-[38px] px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer"
                        >
                          {member.active ? 'Suspend' : 'Reactivate'}
                        </button>
                        {member.uid !== user.uid && (
                          <button
                            type="button"
                            aria-label={`Remove ${member.displayName}`}
                            onClick={() =>
                              void (async () => {
                                await runAction(async () => {
                                  await removeStaffMember(member.uid, member.displayName, actor);
                                }, `Removed ${member.displayName} from staff directory.`);
                                await loadStaffTab();
                              })()
                            }
                            className="min-w-[38px] min-h-[38px] rounded-lg border border-hairline flex items-center justify-center text-muted-ink hover:text-primary-ink cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" aria-hidden="true" />
                          </button>
                        )}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </section>
        )}

        {/* DOCUMENTS, PDFS & ACCESSIBLE MEDIA LIBRARY TAB */}
        {tab === 'documents' && (
          <CMSDocumentsLibrary
            documents={store.documents}
            departments={store.departments}
            persistedDocIds={persistedIds.documents}
            actor={actor}
            isAdmin={isAdmin}
            canEditDept={(deptId) =>
              isAdmin ||
              (effectiveRole === 'editor' && (assignedDeptId === 'ALL' || assignedDeptId === deptId))
            }
            onRefresh={onRefreshFromCloud}
            onFlash={flash}
            onError={(msg) => {
              setToast(null);
              setActionError(msg);
            }}
          />
        )}

        {/* BULK IMPORT & REDIRECT MAP TAB */}
        {tab === 'import' && (
          <CMSBulkImporter
            departments={store.departments}
            actor={actor}
            isAdmin={isAdmin}
            canEditDept={(deptId) =>
              isAdmin ||
              (effectiveRole === 'editor' && (assignedDeptId === 'ALL' || assignedDeptId === deptId))
            }
            existingIds={persistedIds}
            onImportComplete={onRefreshFromCloud}
            onFlash={flash}
          />
        )}

        {/* GOVERNANCE, FRESHNESS & PILOT LAUNCH TAB */}
        {tab === 'architecture' && (
          <div className="space-y-6">
            <CMSGovernancePanel
              store={store}
              persistedIds={persistedIds}
              activeRedirects={activeRedirects}
              actor={actor}
              isAdmin={isAdmin}
              onRefresh={onRefreshFromCloud}
              onFlash={flash}
              onError={(msg) => {
                setToast(null);
                setActionError(msg);
              }}
              onOpenTab={(targetTab) => setTab(targetTab)}
              onTestLegacyPath={onTestLegacyPath}
            />
          <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-7 surface-card border border-hairline rounded-xl p-6 sm:p-8 space-y-4">
              <p className="text-xs font-medium text-muted-ink">
                Vendor Exit · Independent County Stack
              </p>
              <h2 className="font-display text-2xl font-semibold text-primary-ink">
                Standalone CMS Architecture
              </h2>
              <dl className="divide-y divide-[var(--border-hairline)] text-sm">
                <div className="py-3">
                  <dt className="text-xs font-medium text-muted-ink">Previous Vendor (Retired)</dt>
                  <dd className="mt-0.5 text-secondary-ink">
                    Interpersonal Frequency (ifsight.net) · Headless Drupal · amazee.io Lagoon
                  </dd>
                </div>
                <div className="py-3">
                  <dt className="text-xs font-medium text-muted-ink">Active Content Database</dt>
                  <dd className="mt-0.5 font-semibold text-primary-ink">
                    Own cloud database with published-only public reads and strict security rules
                  </dd>
                </div>
                <div className="py-3">
                  <dt className="text-xs font-medium text-muted-ink">Staff Authentication &amp; RBAC</dt>
                  <dd className="mt-0.5 font-semibold text-primary-ink">
                    Verified Google Sign-In · Site Admin, Editor, and Reviewer roles scoped by
                    department
                  </dd>
                </div>
                <div className="py-3">
                  <dt className="text-xs font-medium text-muted-ink">Audit &amp; Portability</dt>
                  <dd className="mt-0.5 font-semibold text-primary-ink">
                    Immutable publishing log + one-click JSON open-data export
                  </dd>
                </div>
              </dl>
            </div>

            <div className="lg:col-span-5 surface-card border border-hairline rounded-xl p-6 space-y-3 text-sm text-secondary-ink">
              <h3 className="text-base font-semibold text-primary-ink">
                Moving off Drupal step by step
              </h3>
              <ul className="space-y-2 list-disc pl-5 leading-relaxed">
                <li>
                  Export existing Drupal JSON:API content for alerts, news, events, services, and
                  department directories.
                </li>
                <li>
                  Assign each department communicator an Editor or Reviewer account under Staff
                  &amp; Roles.
                </li>
                <li>
                  Review and harden the server access rules with County IT before broad public
                  cutover.
                </li>
                <li>
                  Use Draft → Needs review → Published workflows directly here without paying annual
                  vendor retainers for content templates.
                </li>
              </ul>
              <button
                type="button"
                onClick={() => setTab('import')}
                className="mt-2 btn-civic-primary min-h-[42px] px-4 py-2 rounded-lg text-sm font-semibold cursor-pointer"
              >
                Open Bulk Import &amp; 301 Redirects
              </button>
            </div>
          </section>
          </div>
        )}
      </div>
    </div>
  );
}

function WorkflowButtons({
  busy,
  onAction,
  onCancel,
}: {
  busy: boolean;
  onAction: (status: WorkflowStatus) => void;
  onCancel: () => void;
}) {
  return (
    <div className="flex flex-wrap items-center gap-2.5 pt-2 border-t border-hairline">
      <button
        type="submit"
        disabled={busy}
        onClick={(e) => {
          e.preventDefault();
          onAction('published');
        }}
        className="btn-civic-primary min-h-[42px] px-5 py-2 rounded-lg text-sm font-semibold cursor-pointer disabled:opacity-60"
      >
        {busy ? 'Saving…' : 'Publish live'}
      </button>
      <button
        type="button"
        disabled={busy}
        onClick={() => onAction('review')}
        className="btn-civic-secondary min-h-[42px] px-4 py-2 rounded-lg text-sm font-semibold cursor-pointer disabled:opacity-60"
      >
        Submit for review
      </button>
      <button
        type="button"
        disabled={busy}
        onClick={() => onAction('draft')}
        className="btn-civic-secondary min-h-[42px] px-4 py-2 rounded-lg text-sm font-semibold cursor-pointer disabled:opacity-60"
      >
        Save draft
      </button>
      <button
        type="button"
        disabled={busy}
        onClick={() => onAction('archived')}
        className="min-h-[42px] px-3 py-2 text-xs font-medium text-muted-ink hover:text-primary-ink cursor-pointer"
      >
        Archive
      </button>
      <button
        type="button"
        onClick={onCancel}
        className="min-h-[42px] px-3 py-2 text-xs font-medium text-muted-ink hover:text-primary-ink cursor-pointer ml-auto"
      >
        Cancel
      </button>
    </div>
  );
}

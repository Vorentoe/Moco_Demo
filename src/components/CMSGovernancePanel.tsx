import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  CalendarClock,
  CheckCircle2,
  Link2,
  ShieldCheck,
} from 'lucide-react';
import {
  isExpiredItem,
  isPublished,
  isReviewOverdueItem,
  type CMSContentStore,
  type CMSRedirectRecord,
} from '../types/cms';
import {
  saveAlertToDatabase,
  saveDocumentToDatabase,
  saveEventToDatabase,
  saveNewsToDatabase,
  saveServiceToDatabase,
  type EditorActor,
} from '../services/cmsData';
import { getReadableErrorMessage } from '../lib/firebase';

interface CMSGovernancePanelProps {
  store: CMSContentStore;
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
  activeRedirects: CMSRedirectRecord[];
  actor: EditorActor;
  isAdmin: boolean;
  onRefresh: () => Promise<void>;
  onFlash: (msg: string) => void;
  onError: (msg: string) => void;
  onOpenTab: (
    tab: 'visual' | 'import' | 'documents' | 'staff' | 'news' | 'media' | 'departments',
  ) => void;
  onTestLegacyPath: (legacyPath: string) => void;
}

interface FreshnessFlag {
  kind: 'alert' | 'news' | 'event' | 'service' | 'document';
  id: string;
  title: string;
  reason: 'expired' | 'review-due';
  dateLabel: string;
}

export function CMSGovernancePanel({
  store,
  persistedIds,
  activeRedirects,
  actor,
  isAdmin,
  onRefresh,
  onFlash,
  onError,
  onOpenTab,
  onTestLegacyPath,
}: CMSGovernancePanelProps) {
  const [archivingId, setArchivingId] = useState<string | null>(null);
  const [testPath, setTestPath] = useState('/finance/taxes/credit-info');

  const freshnessFlags = useMemo<FreshnessFlag[]>(() => {
    const list: FreshnessFlag[] = [];
    const check = (
      kind: FreshnessFlag['kind'],
      items: { id: string; title: string; meta?: { status: string; reviewDueDate?: string; expiresAt?: string } }[],
    ) => {
      for (const item of items) {
        if (item.meta?.status === 'archived') continue;
        if (isExpiredItem(item as never)) {
          list.push({
            kind,
            id: item.id,
            title: item.title,
            reason: 'expired',
            dateLabel: item.meta?.expiresAt || '',
          });
        } else if (isReviewOverdueItem(item as never)) {
          list.push({
            kind,
            id: item.id,
            title: item.title,
            reason: 'review-due',
            dateLabel: item.meta?.reviewDueDate || '',
          });
        }
      }
    };
    check('alert', store.alerts);
    check('news', store.news);
    check('event', store.events);
    check('service', store.services);
    check('document', store.documents);
    return list;
  }, [store]);

  const wcagIssues = useMemo(() => {
    const issues: {
      label: string;
      detail: string;
      tab: 'visual' | 'news' | 'documents' | 'media' | 'departments';
    }[] = [];
    for (const h of store.hubMedia) {
      if (!h.imageAlt?.trim()) {
        issues.push({
          label: `Hub Banner: ${h.hubLabel}`,
          detail: 'Hub hero photograph is missing descriptive alt text.',
          tab: 'media',
        });
      }
    }
    for (const layout of store.pageLayouts) {
      if ((layout.heroImageKey || layout.heroImageUrl) && !layout.heroImageAlt?.trim()) {
        issues.push({
          label: `Page Hero: ${layout.pageTitle}`,
          detail: 'Custom page hero photograph is missing descriptive alt text.',
          tab: 'visual',
        });
      }
      for (const blk of layout.blocks) {
        if (
          blk.type === 'photo-story' &&
          (blk.imageKey || blk.imageUrl) &&
          !blk.imageAlt?.trim()
        ) {
          issues.push({
            label: `Page Section (${layout.pageTitle}): ${blk.title}`,
            detail: 'Photo & Story section is missing descriptive alt text.',
            tab: 'visual',
          });
        }
      }
    }
    for (const dept of store.departments) {
      if ((dept.heroImageUrl || dept.heroImageKey || dept.heroImage) && !dept.heroImageAlt?.trim()) {
        issues.push({
          label: `${dept.name} (${dept.abbreviation})`,
          detail: 'Department hero photo is missing descriptive alt text.',
          tab: 'departments',
        });
      }
    }
    for (const n of store.news) {
      if ((n.imageUrl || n.imageKey || n.image) && !n.imageAlt?.trim()) {
        issues.push({
          label: n.title,
          detail: 'News photo is missing descriptive alt text.',
          tab: 'news',
        });
      }
    }
    for (const d of store.documents) {
      if (!d.wcagVerified || !d.altText?.trim()) {
        issues.push({
          label: d.title,
          detail: !d.altText?.trim()
            ? 'Document is missing accessibility description.'
            : 'Document not yet marked WCAG verified.',
          tab: 'documents',
        });
      }
    }
    return issues;
  }, [store.hubMedia, store.pageLayouts, store.departments, store.news, store.documents]);

  const livePublishedCount =
    store.alerts.filter(isPublished).length +
    store.news.filter(isPublished).length +
    store.events.filter(isPublished).length +
    store.services.filter(isPublished).length +
    store.documents.filter(isPublished).length +
    store.departments.length;

  const handleArchiveItem = async (flag: FreshnessFlag) => {
    setArchivingId(`${flag.kind}-${flag.id}`);
    try {
      if (flag.kind === 'alert') {
        const item = store.alerts.find((a) => a.id === flag.id);
        if (item) {
          await saveAlertToDatabase(item, 'archived', actor, persistedIds.alerts.has(item.id));
        }
      } else if (flag.kind === 'news') {
        const item = store.news.find((n) => n.id === flag.id);
        if (item) {
          await saveNewsToDatabase(item, 'pio', 'archived', actor, persistedIds.news.has(item.id));
        }
      } else if (flag.kind === 'event') {
        const item = store.events.find((e) => e.id === flag.id);
        if (item) {
          await saveEventToDatabase(item, 'pio', 'archived', actor, persistedIds.events.has(item.id));
        }
      } else if (flag.kind === 'service') {
        const item = store.services.find((s) => s.id === flag.id);
        if (item) {
          await saveServiceToDatabase(item, 'archived', actor, persistedIds.services.has(item.id));
        }
      } else if (flag.kind === 'document') {
        const item = store.documents.find((d) => d.id === flag.id);
        if (item) {
          await saveDocumentToDatabase(
            item,
            'archived',
            actor,
            persistedIds.documents.has(item.id),
          );
        }
      }
      await onRefresh();
      onFlash(`Archived "${flag.title}" so it no longer appears on public pages.`);
    } catch (err) {
      onError(getReadableErrorMessage(err));
    } finally {
      setArchivingId(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Row 1: Freshness + WCAG Audit */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 surface-card border border-hairline rounded-xl p-6 space-y-4">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-xs font-medium text-muted-ink inline-flex items-center gap-1.5">
                <CalendarClock className="w-3.5 h-3.5 accent-text" aria-hidden="true" />
                <span>Content Lifecycle &amp; Auto-Expiry</span>
              </p>
              <h3 className="mt-1 font-display text-xl font-semibold text-primary-ink">
                Freshness Queue ({freshnessFlags.length})
              </h3>
              <p className="text-xs sm:text-sm text-secondary-ink mt-1">
                Expired items are automatically hidden from residents. Archive them here or extend their review dates so the portal never bloats with stale pages.
              </p>
            </div>
          </div>

          {freshnessFlags.length === 0 ? (
            <div className="surface-subtle border border-hairline rounded-lg p-4 flex items-center gap-2.5 text-sm text-primary-ink">
              <CheckCircle2 className="w-4 h-4 accent-text shrink-0" aria-hidden="true" />
              <span>All published county content is within its review and expiration window.</span>
            </div>
          ) : (
            <ul className="divide-y divide-[var(--border-hairline)] border border-hairline rounded-xl overflow-hidden">
              {freshnessFlags.map((flag) => (
                <li
                  key={`${flag.kind}-${flag.id}`}
                  className="px-4 py-3 flex flex-wrap items-center justify-between gap-3 text-sm"
                >
                  <div className="min-w-0">
                    <p className="text-xs font-medium text-muted-ink">
                      <span className="uppercase">{flag.kind}</span>
                      <span aria-hidden="true"> · </span>
                      <span className="text-[var(--accent-gold)] font-semibold">
                        {flag.reason === 'expired'
                          ? `Expired ${flag.dateLabel}`
                          : `Review overdue (${flag.dateLabel})`}
                      </span>
                    </p>
                    <p className="font-semibold text-primary-ink truncate">{flag.title}</p>
                  </div>
                  <button
                    type="button"
                    disabled={archivingId === `${flag.kind}-${flag.id}`}
                    onClick={() => void handleArchiveItem(flag)}
                    className="btn-civic-secondary min-h-[36px] px-3 py-1 rounded-lg text-xs font-semibold cursor-pointer disabled:opacity-50"
                  >
                    {archivingId === `${flag.kind}-${flag.id}` ? 'Archiving…' : 'Archive item'}
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* WCAG Accessibility Audit */}
        <div className="lg:col-span-5 surface-card border border-hairline rounded-xl p-6 space-y-4">
          <div>
            <p className="text-xs font-medium text-muted-ink inline-flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 accent-text" aria-hidden="true" />
              <span>WCAG 2.2 AA Media &amp; PDF Check</span>
            </p>
            <h3 className="mt-1 font-display text-xl font-semibold text-primary-ink">
              Accessibility Health
            </h3>
          </div>

          {wcagIssues.length === 0 ? (
            <div className="surface-subtle border border-hairline rounded-lg p-4 flex items-center gap-2.5 text-sm text-primary-ink">
              <CheckCircle2 className="w-4 h-4 accent-text shrink-0" aria-hidden="true" />
              <span>
                All hub banners, department photos, news photos, and county documents pass alt-text
                and WCAG checks.
              </span>
            </div>
          ) : (
            <ul className="space-y-2.5">
              {wcagIssues.slice(0, 5).map((issue, idx) => (
                <li
                  key={idx}
                  className="surface-subtle border border-hairline rounded-lg p-3 flex items-start justify-between gap-2 text-xs"
                >
                  <div className="space-y-0.5 min-w-0">
                    <p className="font-semibold text-primary-ink truncate">{issue.label}</p>
                    <p className="text-secondary-ink flex items-center gap-1">
                      <AlertTriangle className="w-3.5 h-3.5 text-[var(--accent-gold)] shrink-0" aria-hidden="true" />
                      <span>{issue.detail}</span>
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onOpenTab(issue.tab)}
                    className="font-semibold accent-text hover:underline shrink-0 cursor-pointer"
                  >
                    Fix
                  </button>
                </li>
              ))}
            </ul>
          )}

          <button
            type="button"
            onClick={() => onOpenTab('documents')}
            className="btn-civic-secondary w-full min-h-[40px] px-4 py-2 rounded-lg text-xs font-semibold cursor-pointer"
          >
            Manage Documents &amp; PDFs Library ({store.documents.length})
          </button>
        </div>
      </div>

      {/* Row 2: Live Legacy Redirect Tester + Pilot Launch Checklist */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-6 surface-card border border-hairline rounded-xl p-6 space-y-4">
          <div>
            <p className="text-xs font-medium text-muted-ink inline-flex items-center gap-1.5">
              <Link2 className="w-3.5 h-3.5 accent-text" aria-hidden="true" />
              <span>Live 301 Redirect Resolver ({activeRedirects.length} active rules)</span>
            </p>
            <h3 className="mt-1 font-display text-xl font-semibold text-primary-ink">
              Test Legacy Drupal URLs
            </h3>
            <p className="text-xs sm:text-sm text-secondary-ink mt-1">
              Verify how old <code className="font-mono text-primary-ink">montgomerycountymd.gov</code> paths automatically resolve to your new resident portal pages.
            </p>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (testPath.trim()) onTestLegacyPath(testPath.trim());
            }}
            className="flex flex-col sm:flex-row gap-2"
          >
            <label htmlFor="legacy-redirect-test" className="sr-only">
              Legacy URL path to test
            </label>
            <input
              id="legacy-redirect-test"
              type="text"
              value={testPath}
              onChange={(e) => setTestPath(e.target.value)}
              placeholder="/finance/taxes/credit-info"
              className="flex-1 min-h-[40px] px-3 rounded-lg surface-canvas border border-hairline text-xs font-mono text-primary-ink"
            />
            <button
              type="submit"
              className="btn-civic-primary min-h-[40px] px-4 py-2 rounded-lg text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer shrink-0"
            >
              <span>Test live redirect</span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </form>

          <div className="flex flex-wrap gap-1.5">
            {activeRedirects.slice(0, 4).map((r) => (
              <button
                key={r.id}
                type="button"
                onClick={() => setTestPath(r.legacyPath)}
                className="surface-subtle border border-hairline rounded-md px-2.5 py-1 text-[11px] font-mono text-secondary-ink hover:text-primary-ink cursor-pointer"
              >
                {r.legacyPath}
              </button>
            ))}
          </div>
        </div>

        {/* Pilot Launch & County IT Readiness Checklist */}
        <div className="lg:col-span-6 surface-card border border-hairline rounded-xl p-6 space-y-4">
          <div>
            <p className="text-xs font-medium text-muted-ink">County IT &amp; Stakeholder Rollout</p>
            <h3 className="mt-1 font-display text-xl font-semibold text-primary-ink">
              Pilot Launch Readiness
            </h3>
          </div>

          <ul className="space-y-2.5 text-sm">
            {[
              {
                done: true,
                label: 'Standalone Postgres CMS & server access rules in place',
                detail: 'Review server/schema.ts and server/dataApi.ts with County IT before full public DNS cutover.',
              },
              {
                done: true,
                label: `RAG & Faceted Search indexing ${livePublishedCount} active county records & PDFs`,
                detail: 'Ask Guide retrieves top grounded chunks per question across languages.',
              },
              {
                done: activeRedirects.length > 0,
                label: `${activeRedirects.length} legacy 301 redirect rules active for cutover`,
                detail: 'Add department paths in Bulk Import or export Nginx 301 rules.',
              },
              {
                done: isAdmin,
                label: 'Onboard pilot department editors (DHHS & DOT)',
                detail: 'Assign Editor & Reviewer roles scoped by department under Staff & Roles.',
              },
            ].map((step) => (
              <li key={step.label} className="flex items-start gap-2.5">
                <CheckCircle2
                  className={`w-4 h-4 mt-0.5 shrink-0 ${step.done ? 'accent-text' : 'text-muted-ink'}`}
                  aria-hidden="true"
                />
                <div className="min-w-0">
                  <p className="font-semibold text-primary-ink text-xs sm:text-sm">{step.label}</p>
                  <p className="text-xs text-muted-ink">{step.detail}</p>
                </div>
              </li>
            ))}
          </ul>

          <div className="flex flex-wrap gap-2 pt-1">
            <button
              type="button"
              onClick={() => onOpenTab('import')}
              className="btn-civic-primary min-h-[38px] px-3.5 py-1.5 rounded-lg text-xs font-semibold cursor-pointer"
            >
              Bulk Import &amp; Redirects
            </button>
            {isAdmin && (
              <button
                type="button"
                onClick={() => onOpenTab('staff')}
                className="btn-civic-secondary min-h-[38px] px-3.5 py-1.5 rounded-lg text-xs font-semibold cursor-pointer"
              >
                Onboard Pilot Staff
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

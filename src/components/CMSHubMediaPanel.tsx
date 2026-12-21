import { useMemo, useState } from 'react';
import {
  Check,
  Image as ImageIcon,
  RotateCcw,
  ShieldCheck,
  X,
} from 'lucide-react';
import type { CMSHubMedia, WorkflowStatus } from '../types/cms';
import {
  COUNTY_PHOTO_LIBRARY,
  getDefaultAltForKey,
  isValidHttpsImageUrl,
  resolveMediaImageSrc,
} from '../lib/countyMedia';
import {
  deleteHubMediaFromFirestore,
  saveHubMediaToFirestore,
  type EditorActor,
} from '../services/cmsFirestore';
import { getReadableErrorMessage } from '../lib/firebase';
import { AccessibleImage } from './AccessibleImage';

interface CMSHubMediaPanelProps {
  hubMedia: CMSHubMedia[];
  persistedHubIds: Set<string>;
  actor: EditorActor;
  isAdmin: boolean;
  canEditDept: (deptId: string) => boolean;
  isReviewerOnly: boolean;
  onRefresh: () => Promise<void>;
  onFlash: (msg: string) => void;
  onError: (msg: string) => void;
}

const STATUS_LABELS: Record<WorkflowStatus, string> = {
  draft: 'Draft',
  review: 'Needs review',
  published: 'Published',
  archived: 'Archived',
};

export function CMSHubMediaPanel({
  hubMedia,
  persistedHubIds,
  actor,
  isAdmin,
  canEditDept,
  isReviewerOnly,
  onRefresh,
  onFlash,
  onError,
}: CMSHubMediaPanelProps) {
  const [editingHub, setEditingHub] = useState<CMSHubMedia | null>(null);
  const [busy, setBusy] = useState(false);
  const [confirmResetId, setConfirmResetId] = useState<string | null>(null);
  const [libraryCategory, setLibraryCategory] = useState<string>('All');

  const libraryCategories = useMemo(() => {
    const cats = Array.from(new Set(COUNTY_PHOTO_LIBRARY.map((a) => a.category)));
    return ['All', ...cats];
  }, []);

  const filteredLibrary = useMemo(() => {
    if (libraryCategory === 'All') return COUNTY_PHOTO_LIBRARY;
    return COUNTY_PHOTO_LIBRARY.filter((a) => a.category === libraryCategory);
  }, [libraryCategory]);

  const handleSave = async (status: WorkflowStatus) => {
    if (!editingHub) return;
    if (!editingHub.imageAlt.trim()) {
      onError('Descriptive WCAG alt text is required before saving a hub banner photo.');
      return;
    }
    if (editingHub.imageUrl && !isValidHttpsImageUrl(editingHub.imageUrl)) {
      onError('Custom photo URL must start with https:// and be 500 characters or fewer.');
      return;
    }
    setBusy(true);
    try {
      await saveHubMediaToFirestore(
        editingHub,
        status,
        actor,
        persistedHubIds.has(editingHub.id),
      );
      await onRefresh();
      onFlash(`Hub banner for "${editingHub.hubLabel}" saved as ${STATUS_LABELS[status]}.`);
      setEditingHub(null);
    } catch (err) {
      onError(getReadableErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const handleReset = async (hub: CMSHubMedia) => {
    setBusy(true);
    try {
      await deleteHubMediaFromFirestore(hub.id, hub.hubLabel, actor);
      await onRefresh();
      onFlash(`Reset "${hub.hubLabel}" banner back to the county default photo.`);
      setConfirmResetId(null);
    } catch (err) {
      onError(getReadableErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const activePreviewSrc = editingHub
    ? resolveMediaImageSrc({
        imageKey: editingHub.imageKey,
        imageUrl: editingHub.imageUrl,
        fallbackKey: 'heroCivic',
      })
    : '';

  return (
    <section className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="max-w-2xl">
          <h2 className="font-display text-2xl font-semibold text-primary-ink">
            Hub Banners &amp; County Photo Library
          </h2>
          <p className="mt-1 text-sm text-secondary-ink leading-relaxed">
            Update the editorial hero photography across all {hubMedia.length} county hubs using
            built-in Montgomery County photography or verified <code className="font-mono text-primary-ink">https://</code>{' '}
            county media URLs. Every photo requires descriptive WCAG 2.2 AA alt text.
          </p>
        </div>
        <p className="text-xs font-medium text-muted-ink inline-flex items-center gap-1.5">
          <ShieldCheck className="w-4 h-4 accent-text" aria-hidden="true" />
          <span>{COUNTY_PHOTO_LIBRARY.length} pre-cleared county photos available</span>
        </p>
      </div>

      {/* Inline Editor for Selected Hub */}
      {editingHub && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void handleSave('published');
          }}
          className="surface-card border border-hairline rounded-xl p-6 space-y-5"
        >
          <div className="flex items-start justify-between gap-4 border-b border-hairline pb-4">
            <div>
              <p className="text-xs font-medium text-muted-ink">
                Editing Hub Banner · Scope: {editingHub.departmentId.toUpperCase()}
              </p>
              <h3 className="mt-0.5 font-display text-xl font-semibold text-primary-ink">
                {editingHub.hubLabel}
              </h3>
            </div>
            <button
              type="button"
              onClick={() => setEditingHub(null)}
              aria-label="Close hub banner editor"
              className="min-w-[38px] min-h-[38px] rounded-lg border border-hairline flex items-center justify-center text-muted-ink hover:text-primary-ink cursor-pointer"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Live Preview */}
            <div className="lg:col-span-5 space-y-2.5">
              <p className="text-xs font-semibold text-muted-ink">Live banner preview (16:9)</p>
              <div className="aspect-[16/9] rounded-xl overflow-hidden border border-hairline surface-subtle">
                <AccessibleImage
                  src={activePreviewSrc}
                  alt={editingHub.imageAlt || editingHub.hubLabel}
                  className="w-full h-full object-cover"
                  fallbackLabel={editingHub.hubLabel}
                />
              </div>
              {editingHub.caption && (
                <p className="text-xs text-secondary-ink leading-relaxed">{editingHub.caption}</p>
              )}
            </div>

            {/* Form Controls */}
            <div className="lg:col-span-7 space-y-4">
              {!isReviewerOnly && (
                <>
                  {/* Built-in County Photo Library Picker */}
                  <div className="space-y-2">
                    <p className="text-xs font-semibold text-muted-ink">
                      Choose from County Photo Library ({COUNTY_PHOTO_LIBRARY.length} photos)
                    </p>
                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2">
                      {COUNTY_PHOTO_LIBRARY.map((asset) => {
                        const selected =
                          !editingHub.imageUrl?.trim() && editingHub.imageKey === asset.key;
                        return (
                          <button
                            key={asset.key}
                            type="button"
                            onClick={() =>
                              setEditingHub({
                                ...editingHub,
                                imageKey: asset.key,
                                imageUrl: '',
                                imageAlt: asset.defaultAlt,
                              })
                            }
                            className={`text-left rounded-lg border overflow-hidden transition-colors cursor-pointer ${
                              selected
                                ? 'border-[var(--accent-primary)] ring-2 ring-[var(--accent-primary)]/30'
                                : 'border-hairline hover:border-[var(--border-strong)]'
                            }`}
                          >
                            <div className="relative aspect-[16/10] surface-subtle overflow-hidden">
                              <img
                                src={asset.src}
                                alt=""
                                className="w-full h-full object-cover"
                              />
                              {selected && (
                                <span className="absolute top-1.5 right-1.5 w-5 h-5 rounded-full btn-civic-primary flex items-center justify-center">
                                  <Check className="w-3 h-3" aria-hidden="true" />
                                </span>
                              )}
                            </div>
                            <p className="px-2 py-1.5 text-[11px] font-medium text-primary-ink truncate">
                              {asset.label}
                            </p>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Optional verified HTTPS DAM URL */}
                  <label className="block text-xs font-medium text-muted-ink space-y-1">
                    <span>Or paste a verified County DAM / HTTPS image URL (optional)</span>
                    <input
                      type="url"
                      maxLength={500}
                      value={editingHub.imageUrl || ''}
                      onChange={(e) =>
                        setEditingHub({ ...editingHub, imageUrl: e.target.value })
                      }
                      placeholder="https://www.montgomerycountymd.gov/media/..."
                      className="w-full min-h-[42px] px-3 rounded-lg surface-canvas border border-hairline text-sm text-primary-ink"
                    />
                    {editingHub.imageUrl && !isValidHttpsImageUrl(editingHub.imageUrl) && (
                      <span className="block text-xs text-[var(--accent-alert)]">
                        Image URL must begin with https:// and be 500 characters or fewer.
                      </span>
                    )}
                  </label>

                  {/* Mandatory WCAG Alt Text */}
                  <label className="block text-xs font-medium text-muted-ink space-y-1">
                    <span>Descriptive WCAG 2.2 AA alt text (required) *</span>
                    <textarea
                      rows={2}
                      required
                      maxLength={300}
                      value={editingHub.imageAlt}
                      onChange={(e) =>
                        setEditingHub({ ...editingHub, imageAlt: e.target.value })
                      }
                      placeholder="Describe who and what appears in the photograph for screen-reader users."
                      className="w-full px-3 py-2 rounded-lg surface-canvas border border-hairline text-sm text-primary-ink"
                    />
                  </label>

                  {/* Optional Editorial Caption */}
                  <label className="block text-xs font-medium text-muted-ink space-y-1">
                    <span>Editorial caption (optional)</span>
                    <input
                      type="text"
                      maxLength={240}
                      value={editingHub.caption || ''}
                      onChange={(e) =>
                        setEditingHub({ ...editingHub, caption: e.target.value })
                      }
                      placeholder="Short plain-language context displayed under the hero photo."
                      className="w-full min-h-[42px] px-3 rounded-lg surface-canvas border border-hairline text-sm text-primary-ink"
                    />
                  </label>
                </>
              )}

              {/* Workflow Actions */}
              <div className="flex flex-wrap items-center gap-2.5 pt-2">
                {!isReviewerOnly && (
                  <>
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => void handleSave('draft')}
                      className="btn-civic-secondary min-h-[42px] px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold cursor-pointer disabled:opacity-60"
                    >
                      Save draft
                    </button>
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => void handleSave('review')}
                      className="btn-civic-secondary min-h-[42px] px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold cursor-pointer disabled:opacity-60"
                    >
                      Submit for review
                    </button>
                  </>
                )}
                <button
                  type="submit"
                  disabled={busy}
                  className="btn-civic-primary min-h-[42px] px-5 py-2 rounded-lg text-xs sm:text-sm font-semibold cursor-pointer disabled:opacity-60"
                >
                  {busy ? 'Saving…' : isReviewerOnly ? 'Approve & publish' : 'Publish banner'}
                </button>
                <button
                  type="button"
                  onClick={() => setEditingHub(null)}
                  className="min-h-[42px] px-3 text-xs sm:text-sm font-medium text-muted-ink hover:text-primary-ink cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </form>
      )}

      {/* All 8 County Hub Banner Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
        {hubMedia.map((hub) => {
          const inDb = persistedHubIds.has(hub.id);
          const allowed = canEditDept(hub.departmentId) || isReviewerOnly;
          const imgSrc = resolveMediaImageSrc({
            imageKey: hub.imageKey,
            imageUrl: hub.imageUrl,
            fallbackKey: 'heroCivic',
          });
          const status = hub.meta?.status || 'published';

          return (
            <article
              key={hub.id}
              className="surface-card border border-hairline rounded-xl overflow-hidden flex flex-col justify-between"
            >
              <div>
                <div className="aspect-[16/9] surface-subtle border-b border-hairline overflow-hidden">
                  <AccessibleImage
                    src={imgSrc}
                    alt={hub.imageAlt || getDefaultAltForKey(hub.imageKey)}
                    className="w-full h-full object-cover"
                    fallbackLabel={hub.hubLabel}
                  />
                </div>
                <div className="p-4 space-y-1.5">
                  <p className="text-xs font-medium text-muted-ink">
                    {STATUS_LABELS[status]} · {hub.departmentId.toUpperCase()} ·{' '}
                    {inDb ? 'Cloud DB' : 'Default'}
                  </p>
                  <h3 className="text-base font-semibold text-primary-ink leading-snug">
                    {hub.hubLabel}
                  </h3>
                  <p className="text-xs text-secondary-ink line-clamp-2 leading-relaxed">
                    Alt: {hub.imageAlt || 'Missing alt text'}
                  </p>
                </div>
              </div>

              <div className="px-4 pb-4 pt-2 flex flex-wrap items-center justify-between gap-2 border-t border-hairline">
                {allowed ? (
                  <button
                    type="button"
                    onClick={() => setEditingHub({ ...hub })}
                    className="btn-civic-secondary min-h-[38px] px-3.5 py-1.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <ImageIcon className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{isReviewerOnly ? 'Review' : 'Change photo'}</span>
                  </button>
                ) : (
                  <span className="text-xs text-muted-ink">Scoped to {hub.departmentId.toUpperCase()}</span>
                )}

                {isAdmin &&
                  inDb &&
                  (confirmResetId === hub.id ? (
                    <span className="inline-flex items-center gap-2 text-xs">
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => void handleReset(hub)}
                        className="underline font-semibold accent-text cursor-pointer"
                      >
                        Confirm reset
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmResetId(null)}
                        className="underline text-muted-ink cursor-pointer"
                      >
                        Cancel
                      </button>
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmResetId(hub.id)}
                      className="text-xs font-medium text-muted-ink hover:text-primary-ink inline-flex items-center gap-1 min-h-[36px] cursor-pointer"
                    >
                      <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Reset</span>
                    </button>
                  ))}
              </div>
            </article>
          );
        })}
      </div>

      {/* Curated County Photo Library Reference Catalog */}
      <div className="pt-6 border-t border-hairline space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="font-display text-xl font-semibold text-primary-ink">
              County Photo Library ({COUNTY_PHOTO_LIBRARY.length} curated assets)
            </h3>
            <p className="text-xs sm:text-sm text-secondary-ink mt-0.5">
              Pre-approved, WCAG-captioned Montgomery County photographs available for News, Hub
              Banners, and Department Microsites.
            </p>
          </div>
          <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filter photo library by topic">
            {libraryCategories.map((cat) => (
              <button
                key={cat}
                type="button"
                aria-pressed={libraryCategory === cat}
                onClick={() => setLibraryCategory(cat)}
                className={`min-h-[36px] px-3 py-1 rounded-lg text-xs font-semibold border cursor-pointer ${
                  libraryCategory === cat
                    ? 'btn-civic-primary border-transparent'
                    : 'surface-card border-hairline text-secondary-ink hover:text-primary-ink'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredLibrary.map((asset) => (
            <figure
              key={asset.key}
              className="surface-card border border-hairline rounded-xl overflow-hidden flex flex-col"
            >
              <div className="aspect-[16/9] surface-subtle overflow-hidden">
                <AccessibleImage
                  src={asset.src}
                  alt={asset.defaultAlt}
                  className="w-full h-full object-cover"
                  fallbackLabel={asset.label}
                />
              </div>
              <figcaption className="p-3.5 space-y-1">
                <p className="text-xs font-medium text-muted-ink">
                  {asset.category} · <span className="font-mono">{asset.key}</span>
                </p>
                <p className="text-sm font-semibold text-primary-ink">{asset.label}</p>
                <p className="text-xs text-secondary-ink leading-relaxed">{asset.defaultAlt}</p>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}

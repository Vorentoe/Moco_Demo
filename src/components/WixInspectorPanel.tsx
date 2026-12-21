import {
  ArrowDown,
  ArrowUp,
  Check,
  Copy,
  Eye,
  EyeOff,
  Image as ImageIcon,
  Layers,
  LayoutTemplate,
  Plus,
  RotateCcw,
  Trash2,
  X,
} from 'lucide-react';
import type {
  CMSPageBlock,
  CMSPageBlockSlot,
  CMSPageLayout,
} from '../types/cms';
import type { EditablePortalPage } from '../lib/portalPages';
import { QUICK_PORTAL_TARGETS } from '../lib/portalPages';
import {
  COUNTY_PHOTO_LIBRARY,
  isValidHttpsImageUrl,
  resolveMediaImageSrc,
} from '../lib/countyMedia';

export type WixInspectorTab = 'hero' | 'section' | 'layers';

interface WixInspectorPanelProps {
  page: EditablePortalPage;
  draft: CMSPageLayout;
  activeTab: WixInspectorTab;
  selectedBlockId: string | null;
  canEdit: boolean;
  isAdmin: boolean;
  isPersisted: boolean;
  busy: boolean;
  onChangeTab: (tab: WixInspectorTab) => void;
  onSelectBlock: (blockId: string | null) => void;
  onUpdateDraft: (updater: (prev: CMSPageLayout) => CMSPageLayout) => void;
  onOpenAddSection: (slot: CMSPageBlockSlot) => void;
  onMoveBlock: (blockId: string, dir: 'up' | 'down') => void;
  onDuplicateBlock: (blockId: string) => void;
  onToggleBlockVisibility: (blockId: string) => void;
  onDeleteBlock: (blockId: string) => void;
  onResetPage: () => void;
}

const BLOCK_LABELS: Record<CMSPageBlock['type'], string> = {
  callout: 'Announcement Banner',
  'photo-story': 'Photo & Story',
  'stats-strip': 'Key Numbers Strip',
  'quick-links': 'Quick Resource Cards',
  'faq-list': 'FAQ Accordion',
  'rich-text': 'Editorial & Checklist',
};

export function WixInspectorPanel({
  page,
  draft,
  activeTab,
  selectedBlockId,
  canEdit,
  isAdmin,
  isPersisted,
  busy,
  onChangeTab,
  onSelectBlock,
  onUpdateDraft,
  onOpenAddSection,
  onMoveBlock,
  onDuplicateBlock,
  onToggleBlockVisibility,
  onDeleteBlock,
  onResetPage,
}: WixInspectorPanelProps) {
  const selectedBlock = selectedBlockId
    ? draft.blocks.find((b) => b.id === selectedBlockId) || null
    : null;

  const updateSelectedBlock = (patch: Partial<CMSPageBlock>) => {
    if (!selectedBlock) return;
    onUpdateDraft((prev) => ({
      ...prev,
      blocks: prev.blocks.map((b) => (b.id === selectedBlock.id ? { ...b, ...patch } : b)),
    }));
  };

  return (
    <aside
      aria-label="Visual page inspector"
      className="surface-card border-l border-hairline flex flex-col h-full"
    >
      {/* Inspector Mode Tabs */}
      <div className="p-3 border-b border-hairline space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <div className="min-w-0">
            <p className="text-[11px] font-medium text-muted-ink truncate">{page.group}</p>
            <h2 className="text-sm font-semibold text-primary-ink truncate">{page.label}</h2>
          </div>
          {!canEdit && (
            <span className="text-[11px] font-medium text-muted-ink shrink-0">View / Review</span>
          )}
        </div>

        <div className="grid grid-cols-3 gap-1 p-1 rounded-lg surface-subtle border border-hairline">
          <button
            type="button"
            onClick={() => onChangeTab('hero')}
            className={`min-h-[34px] px-2 rounded-md text-xs font-semibold inline-flex items-center justify-center gap-1 cursor-pointer ${
              activeTab === 'hero'
                ? 'surface-card text-primary-ink shadow-sm'
                : 'text-secondary-ink hover:text-primary-ink'
            }`}
          >
            <LayoutTemplate className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Hero</span>
          </button>
          <button
            type="button"
            onClick={() => onChangeTab('section')}
            className={`min-h-[34px] px-2 rounded-md text-xs font-semibold inline-flex items-center justify-center gap-1 cursor-pointer ${
              activeTab === 'section'
                ? 'surface-card text-primary-ink shadow-sm'
                : 'text-secondary-ink hover:text-primary-ink'
            }`}
          >
            <ImageIcon className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Section</span>
          </button>
          <button
            type="button"
            onClick={() => onChangeTab('layers')}
            className={`min-h-[34px] px-2 rounded-md text-xs font-semibold inline-flex items-center justify-center gap-1 cursor-pointer tabular-nums ${
              activeTab === 'layers'
                ? 'surface-card text-primary-ink shadow-sm'
                : 'text-secondary-ink hover:text-primary-ink'
            }`}
          >
            <Layers className="w-3.5 h-3.5" aria-hidden="true" />
            <span>List ({draft.blocks.length})</span>
          </button>
        </div>
      </div>

      {/* Scrollable Inspector Body */}
      <div className="flex-1 overflow-y-auto p-4 space-y-5">
        {/* TAB 1: PAGE HERO EDITOR */}
        {activeTab === 'hero' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-xs font-semibold text-primary-ink">Page Hero &amp; Banner</h3>
              {canEdit &&
                (draft.heroKicker ||
                  draft.heroTitle ||
                  draft.heroSubtitle ||
                  draft.heroImageKey ||
                  draft.heroImageUrl) && (
                  <button
                    type="button"
                    onClick={() =>
                      onUpdateDraft((prev) => ({
                        ...prev,
                        heroKicker: '',
                        heroTitle: '',
                        heroSubtitle: '',
                        heroImageKey: '',
                        heroImageUrl: '',
                        heroImageAlt: '',
                        heroCaption: '',
                      }))
                    }
                    className="text-[11px] font-semibold text-muted-ink hover:text-primary-ink underline cursor-pointer"
                  >
                    Clear hero edits
                  </button>
                )}
            </div>

            <p className="text-xs text-secondary-ink leading-relaxed">
              Type below to update this page’s headline, introduction, or hero photograph live on
              the canvas. Leave any field blank to keep the page default.
            </p>

            <label className="block text-xs font-medium text-muted-ink space-y-1">
              <span>Eyebrow / Kicker</span>
              <input
                type="text"
                disabled={!canEdit}
                maxLength={120}
                value={draft.heroKicker || ''}
                onChange={(e) =>
                  onUpdateDraft((prev) => ({ ...prev, heroKicker: e.target.value }))
                }
                placeholder="e.g. Montgomery County Official Hub"
                className="w-full min-h-[38px] px-3 rounded-lg surface-canvas border border-hairline text-xs sm:text-sm text-primary-ink disabled:opacity-60"
              />
            </label>

            <label className="block text-xs font-medium text-muted-ink space-y-1">
              <span>Page Headline (H1)</span>
              <input
                type="text"
                disabled={!canEdit}
                maxLength={200}
                value={draft.heroTitle || ''}
                onChange={(e) =>
                  onUpdateDraft((prev) => ({ ...prev, heroTitle: e.target.value }))
                }
                placeholder={`Default: ${page.label}`}
                className="w-full min-h-[38px] px-3 rounded-lg surface-canvas border border-hairline text-xs sm:text-sm text-primary-ink disabled:opacity-60"
              />
            </label>

            <label className="block text-xs font-medium text-muted-ink space-y-1">
              <span>Introductory Subtitle</span>
              <textarea
                rows={3}
                disabled={!canEdit}
                maxLength={500}
                value={draft.heroSubtitle || ''}
                onChange={(e) =>
                  onUpdateDraft((prev) => ({ ...prev, heroSubtitle: e.target.value }))
                }
                placeholder="Plain-language summary shown beneath the main heading."
                className="w-full px-3 py-2 rounded-lg surface-canvas border border-hairline text-xs sm:text-sm text-primary-ink disabled:opacity-60"
              />
            </label>

            {page.supportsHeroPhoto && (
              <div className="pt-3 border-t border-hairline space-y-3">
                <p className="text-xs font-semibold text-primary-ink">
                  Hero Photograph ({COUNTY_PHOTO_LIBRARY.length} County Photos)
                </p>

                {(draft.heroImageKey || draft.heroImageUrl) && (
                  <div className="aspect-[16/9] rounded-lg overflow-hidden border border-hairline surface-subtle">
                    <img
                      src={resolveMediaImageSrc({
                        imageKey: draft.heroImageKey,
                        imageUrl: draft.heroImageUrl,
                        fallbackKey: page.defaultHeroKey || 'heroCivic',
                      })}
                      alt={draft.heroImageAlt || page.label}
                      className="w-full h-full object-cover"
                    />
                  </div>
                )}

                <div className="grid grid-cols-2 gap-1.5">
                  {COUNTY_PHOTO_LIBRARY.map((asset) => {
                    const active = !draft.heroImageUrl?.trim() && draft.heroImageKey === asset.key;
                    return (
                      <button
                        key={asset.key}
                        type="button"
                        disabled={!canEdit}
                        onClick={() =>
                          onUpdateDraft((prev) => ({
                            ...prev,
                            heroImageKey: asset.key,
                            heroImageUrl: '',
                            heroImageAlt: asset.defaultAlt,
                          }))
                        }
                        className={`text-left rounded-lg border overflow-hidden cursor-pointer disabled:opacity-60 ${
                          active
                            ? 'border-[var(--accent-primary)] ring-2 ring-[var(--accent-primary)]/30'
                            : 'border-hairline hover:border-[var(--border-strong)]'
                        }`}
                      >
                        <div className="relative aspect-[16/10] surface-subtle overflow-hidden">
                          <img src={asset.src} alt="" className="w-full h-full object-cover" />
                          {active && (
                            <span className="absolute top-1 right-1 w-4 h-4 rounded-full btn-civic-primary flex items-center justify-center">
                              <Check className="w-2.5 h-2.5" aria-hidden="true" />
                            </span>
                          )}
                        </div>
                        <span className="block px-1.5 py-1 text-[10px] font-medium text-primary-ink truncate">
                          {asset.label}
                        </span>
                      </button>
                    );
                  })}
                </div>

                <label className="block text-xs font-medium text-muted-ink space-y-1">
                  <span>Or verified https:// photo URL</span>
                  <input
                    type="url"
                    disabled={!canEdit}
                    maxLength={500}
                    value={draft.heroImageUrl || ''}
                    onChange={(e) =>
                      onUpdateDraft((prev) => ({ ...prev, heroImageUrl: e.target.value }))
                    }
                    placeholder="https://www.montgomerycountymd.gov/media/..."
                    className="w-full min-h-[38px] px-3 rounded-lg surface-canvas border border-hairline text-xs text-primary-ink disabled:opacity-60"
                  />
                  {draft.heroImageUrl && !isValidHttpsImageUrl(draft.heroImageUrl) && (
                    <span className="block text-[11px] text-[var(--accent-alert)]">
                      URL must start with https:// (max 500 chars).
                    </span>
                  )}
                </label>

                <label className="block text-xs font-medium text-muted-ink space-y-1">
                  <span>WCAG Alt Text (required when changing photo)</span>
                  <textarea
                    rows={2}
                    disabled={!canEdit}
                    maxLength={300}
                    value={draft.heroImageAlt || ''}
                    onChange={(e) =>
                      onUpdateDraft((prev) => ({ ...prev, heroImageAlt: e.target.value }))
                    }
                    placeholder="Describe who and what is shown in the hero photo."
                    className="w-full px-3 py-2 rounded-lg surface-canvas border border-hairline text-xs text-primary-ink disabled:opacity-60"
                  />
                </label>

                <label className="block text-xs font-medium text-muted-ink space-y-1">
                  <span>Photo Caption (optional)</span>
                  <input
                    type="text"
                    disabled={!canEdit}
                    maxLength={240}
                    value={draft.heroCaption || ''}
                    onChange={(e) =>
                      onUpdateDraft((prev) => ({ ...prev, heroCaption: e.target.value }))
                    }
                    placeholder="Short caption beneath hero photo."
                    className="w-full min-h-[38px] px-3 rounded-lg surface-canvas border border-hairline text-xs text-primary-ink disabled:opacity-60"
                  />
                </label>
              </div>
            )}
          </div>
        )}

        {/* TAB 2: SELECTED SECTION INSPECTOR */}
        {activeTab === 'section' && (
          <div className="space-y-4">
            {!selectedBlock ? (
              <div className="surface-subtle border border-hairline rounded-xl p-5 text-center space-y-3">
                <p className="text-sm font-semibold text-primary-ink">No custom section selected</p>
                <p className="text-xs text-secondary-ink leading-relaxed">
                  Click any custom section on the page to edit its copy, photos, or links—or add a
                  new modular section anywhere on {page.shortLabel}.
                </p>
                {canEdit && (
                  <button
                    type="button"
                    onClick={() => onOpenAddSection('top')}
                    className="btn-civic-primary min-h-[40px] px-4 py-2 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Add section to this page</span>
                  </button>
                )}
              </div>
            ) : (
              <>
                <div className="flex items-center justify-between gap-2 pb-2 border-b border-hairline">
                  <div>
                    <p className="text-[11px] font-medium text-muted-ink">
                      {BLOCK_LABELS[selectedBlock.type]}
                    </p>
                    <h3 className="text-sm font-semibold text-primary-ink truncate max-w-[200px]">
                      {selectedBlock.title}
                    </h3>
                  </div>
                  {canEdit && (
                    <button
                      type="button"
                      onClick={() => onDeleteBlock(selectedBlock.id)}
                      aria-label="Delete selected section"
                      className="min-w-[34px] min-h-[34px] rounded-lg border border-hairline flex items-center justify-center text-muted-ink hover:text-[var(--accent-alert)] cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" aria-hidden="true" />
                    </button>
                  )}
                </div>

                {/* Placement & Visibility */}
                <div className="grid grid-cols-2 gap-2">
                  <label className="text-xs font-medium text-muted-ink space-y-1">
                    <span>Position on page</span>
                    <select
                      disabled={!canEdit}
                      value={selectedBlock.slot}
                      onChange={(e) =>
                        updateSelectedBlock({
                          slot: e.target.value === 'bottom' ? 'bottom' : 'top',
                        })
                      }
                      className="w-full min-h-[38px] px-2.5 rounded-lg surface-canvas border border-hairline text-xs text-primary-ink"
                    >
                      <option value="top">Top (below hero)</option>
                      <option value="bottom">Bottom of page</option>
                    </select>
                  </label>
                  <label className="text-xs font-medium text-muted-ink space-y-1">
                    <span>Public visibility</span>
                    <button
                      type="button"
                      disabled={!canEdit}
                      onClick={() => onToggleBlockVisibility(selectedBlock.id)}
                      className="w-full min-h-[38px] px-2.5 rounded-lg surface-canvas border border-hairline text-xs font-semibold text-primary-ink inline-flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      {selectedBlock.visible ? (
                        <>
                          <Eye className="w-3.5 h-3.5 accent-text" aria-hidden="true" />
                          <span>Visible</span>
                        </>
                      ) : (
                        <>
                          <EyeOff className="w-3.5 h-3.5 text-muted-ink" aria-hidden="true" />
                          <span>Hidden</span>
                        </>
                      )}
                    </button>
                  </label>
                </div>

                {/* Common Eyebrow & Title */}
                <label className="block text-xs font-medium text-muted-ink space-y-1">
                  <span>Eyebrow label (optional)</span>
                  <input
                    type="text"
                    disabled={!canEdit}
                    maxLength={100}
                    value={selectedBlock.eyebrow || ''}
                    onChange={(e) => updateSelectedBlock({ eyebrow: e.target.value })}
                    className="w-full min-h-[38px] px-3 rounded-lg surface-canvas border border-hairline text-xs sm:text-sm text-primary-ink"
                  />
                </label>

                <label className="block text-xs font-medium text-muted-ink space-y-1">
                  <span>Section Heading *</span>
                  <input
                    type="text"
                    disabled={!canEdit}
                    maxLength={180}
                    value={selectedBlock.title}
                    onChange={(e) => updateSelectedBlock({ title: e.target.value })}
                    className="w-full min-h-[38px] px-3 rounded-lg surface-canvas border border-hairline text-xs sm:text-sm text-primary-ink"
                  />
                </label>

                {/* Body copy (callout, photo-story, rich-text) */}
                {(selectedBlock.type === 'callout' ||
                  selectedBlock.type === 'photo-story' ||
                  selectedBlock.type === 'rich-text') && (
                  <label className="block text-xs font-medium text-muted-ink space-y-1">
                    <span>Body copy</span>
                    <textarea
                      rows={4}
                      disabled={!canEdit}
                      maxLength={1400}
                      value={selectedBlock.body || ''}
                      onChange={(e) => updateSelectedBlock({ body: e.target.value })}
                      className="w-full px-3 py-2 rounded-lg surface-canvas border border-hairline text-xs sm:text-sm text-primary-ink"
                    />
                  </label>
                )}

                {/* Callout Tone */}
                {selectedBlock.type === 'callout' && (
                  <label className="block text-xs font-medium text-muted-ink space-y-1">
                    <span>Banner style</span>
                    <select
                      disabled={!canEdit}
                      value={selectedBlock.tone || 'notice'}
                      onChange={(e) =>
                        updateSelectedBlock({
                          tone: e.target.value as 'neutral' | 'notice' | 'accent',
                        })
                      }
                      className="w-full min-h-[38px] px-3 rounded-lg surface-canvas border border-hairline text-xs text-primary-ink"
                    >
                      <option value="notice">Warm Civic Notice (Gold tint)</option>
                      <option value="accent">High-Emphasis Civic Blue</option>
                      <option value="neutral">Clean Editorial Card</option>
                    </select>
                  </label>
                )}

                {/* Photo & Story Controls */}
                {selectedBlock.type === 'photo-story' && (
                  <div className="space-y-3 pt-2 border-t border-hairline">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-primary-ink">Section Photo</span>
                      <div className="inline-flex rounded-md border border-hairline overflow-hidden text-[11px]">
                        <button
                          type="button"
                          disabled={!canEdit}
                          onClick={() => updateSelectedBlock({ imageAlign: 'left' })}
                          className={`px-2.5 py-1 font-semibold cursor-pointer ${
                            selectedBlock.imageAlign === 'left'
                              ? 'btn-civic-primary'
                              : 'surface-canvas text-secondary-ink'
                          }`}
                        >
                          Image Left
                        </button>
                        <button
                          type="button"
                          disabled={!canEdit}
                          onClick={() => updateSelectedBlock({ imageAlign: 'right' })}
                          className={`px-2.5 py-1 font-semibold cursor-pointer ${
                            selectedBlock.imageAlign !== 'left'
                              ? 'btn-civic-primary'
                              : 'surface-canvas text-secondary-ink'
                          }`}
                        >
                          Image Right
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-1.5">
                      {COUNTY_PHOTO_LIBRARY.map((asset) => {
                        const active =
                          !selectedBlock.imageUrl?.trim() && selectedBlock.imageKey === asset.key;
                        return (
                          <button
                            key={asset.key}
                            type="button"
                            disabled={!canEdit}
                            onClick={() =>
                              updateSelectedBlock({
                                imageKey: asset.key,
                                imageUrl: '',
                                imageAlt: asset.defaultAlt,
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
                            <span className="block px-1.5 py-1 text-[10px] font-medium text-primary-ink truncate">
                              {asset.label}
                            </span>
                          </button>
                        );
                      })}
                    </div>

                    <label className="block text-xs font-medium text-muted-ink space-y-1">
                      <span>Or verified https:// photo URL</span>
                      <input
                        type="url"
                        disabled={!canEdit}
                        maxLength={500}
                        value={selectedBlock.imageUrl || ''}
                        onChange={(e) => updateSelectedBlock({ imageUrl: e.target.value })}
                        placeholder="https://www.montgomerycountymd.gov/media/..."
                        className="w-full min-h-[38px] px-3 rounded-lg surface-canvas border border-hairline text-xs text-primary-ink"
                      />
                    </label>

                    <label className="block text-xs font-medium text-muted-ink space-y-1">
                      <span>WCAG Alt Text (required) *</span>
                      <textarea
                        rows={2}
                        disabled={!canEdit}
                        maxLength={300}
                        value={selectedBlock.imageAlt || ''}
                        onChange={(e) => updateSelectedBlock({ imageAlt: e.target.value })}
                        className="w-full px-3 py-2 rounded-lg surface-canvas border border-hairline text-xs text-primary-ink"
                      />
                    </label>
                  </div>
                )}

                {/* CTA Controls (callout & photo-story) */}
                {(selectedBlock.type === 'callout' || selectedBlock.type === 'photo-story') && (
                  <div className="space-y-2.5 pt-2 border-t border-hairline">
                    <p className="text-xs font-semibold text-primary-ink">Action Button (optional)</p>
                    <label className="block text-xs font-medium text-muted-ink space-y-1">
                      <span>Button text</span>
                      <input
                        type="text"
                        disabled={!canEdit}
                        maxLength={80}
                        value={selectedBlock.ctaLabel || ''}
                        onChange={(e) => updateSelectedBlock({ ctaLabel: e.target.value })}
                        placeholder="e.g. Open MC311"
                        className="w-full min-h-[38px] px-3 rounded-lg surface-canvas border border-hairline text-xs text-primary-ink"
                      />
                    </label>
                    <label className="block text-xs font-medium text-muted-ink space-y-1">
                      <span>Destination page or link</span>
                      <select
                        disabled={!canEdit}
                        value={
                          QUICK_PORTAL_TARGETS.some((t) => t.value === selectedBlock.ctaTarget)
                            ? selectedBlock.ctaTarget
                            : '__custom__'
                        }
                        onChange={(e) => {
                          if (e.target.value !== '__custom__') {
                            updateSelectedBlock({ ctaTarget: e.target.value });
                          }
                        }}
                        className="w-full min-h-[38px] px-2.5 rounded-lg surface-canvas border border-hairline text-xs text-primary-ink"
                      >
                        {QUICK_PORTAL_TARGETS.map((t) => (
                          <option key={t.value} value={t.value}>
                            {t.label}
                          </option>
                        ))}
                        <option value="__custom__">Custom hash or https:// URL below</option>
                      </select>
                      <input
                        type="text"
                        disabled={!canEdit}
                        maxLength={200}
                        value={selectedBlock.ctaTarget || ''}
                        onChange={(e) => updateSelectedBlock({ ctaTarget: e.target.value })}
                        placeholder="#mc311 or https://..."
                        className="w-full min-h-[36px] px-3 rounded-lg surface-canvas border border-hairline text-xs font-mono text-primary-ink"
                      />
                    </label>
                  </div>
                )}

                {/* Rich Text Bullets */}
                {selectedBlock.type === 'rich-text' && (
                  <label className="block text-xs font-medium text-muted-ink space-y-1">
                    <span>Checklist items (one per line, up to 8)</span>
                    <textarea
                      rows={4}
                      disabled={!canEdit}
                      value={(selectedBlock.bullets || []).join('\n')}
                      onChange={(e) =>
                        updateSelectedBlock({
                          bullets: e.target.value
                            .split('\n')
                            .map((line) => line.slice(0, 240))
                            .slice(0, 8),
                        })
                      }
                      className="w-full px-3 py-2 rounded-lg surface-canvas border border-hairline text-xs text-primary-ink"
                    />
                  </label>
                )}

                {/* Stats Strip Editor */}
                {selectedBlock.type === 'stats-strip' && (
                  <div className="space-y-3 pt-2 border-t border-hairline">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-primary-ink">
                        Metrics ({(selectedBlock.stats || []).length}/4)
                      </span>
                      {canEdit && (selectedBlock.stats || []).length < 4 && (
                        <button
                          type="button"
                          onClick={() =>
                            updateSelectedBlock({
                              stats: [
                                ...(selectedBlock.stats || []),
                                { value: 'New', label: 'Metric label', note: 'Short context' },
                              ],
                            })
                          }
                          className="text-xs font-semibold accent-text hover:underline inline-flex items-center gap-1 cursor-pointer"
                        >
                          <Plus className="w-3 h-3" aria-hidden="true" />
                          <span>Add metric</span>
                        </button>
                      )}
                    </div>
                    {(selectedBlock.stats || []).map((st, idx) => (
                      <div
                        key={idx}
                        className="surface-subtle border border-hairline rounded-lg p-3 space-y-2"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[11px] font-semibold text-muted-ink">
                            Metric {idx + 1}
                          </span>
                          {canEdit && (selectedBlock.stats || []).length > 1 && (
                            <button
                              type="button"
                              aria-label={`Remove metric ${idx + 1}`}
                              onClick={() =>
                                updateSelectedBlock({
                                  stats: (selectedBlock.stats || []).filter((_, i) => i !== idx),
                                })
                              }
                              className="text-muted-ink hover:text-[var(--accent-alert)] cursor-pointer"
                            >
                              <X className="w-3.5 h-3.5" aria-hidden="true" />
                            </button>
                          )}
                        </div>
                        <div className="grid grid-cols-2 gap-2">
                          <input
                            type="text"
                            disabled={!canEdit}
                            maxLength={32}
                            value={st.value}
                            onChange={(e) => {
                              const next = [...(selectedBlock.stats || [])];
                              next[idx] = { ...st, value: e.target.value };
                              updateSelectedBlock({ stats: next });
                            }}
                            placeholder="Value (e.g. $1.00)"
                            className="min-h-[34px] px-2.5 rounded-md surface-canvas border border-hairline text-xs text-primary-ink"
                          />
                          <input
                            type="text"
                            disabled={!canEdit}
                            maxLength={80}
                            value={st.label}
                            onChange={(e) => {
                              const next = [...(selectedBlock.stats || [])];
                              next[idx] = { ...st, label: e.target.value };
                              updateSelectedBlock({ stats: next });
                            }}
                            placeholder="Label"
                            className="min-h-[34px] px-2.5 rounded-md surface-canvas border border-hairline text-xs text-primary-ink"
                          />
                        </div>
                        <input
                          type="text"
                          disabled={!canEdit}
                          maxLength={100}
                          value={st.note || ''}
                          onChange={(e) => {
                            const next = [...(selectedBlock.stats || [])];
                            next[idx] = { ...st, note: e.target.value };
                            updateSelectedBlock({ stats: next });
                          }}
                          placeholder="Optional supporting note"
                          className="w-full min-h-[34px] px-2.5 rounded-md surface-canvas border border-hairline text-xs text-primary-ink"
                        />
                      </div>
                    ))}
                  </div>
                )}

                {/* Quick Links Editor */}
                {selectedBlock.type === 'quick-links' && (
                  <div className="space-y-3 pt-2 border-t border-hairline">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-primary-ink">
                        Cards ({(selectedBlock.links || []).length}/6)
                      </span>
                      {canEdit && (selectedBlock.links || []).length < 6 && (
                        <button
                          type="button"
                          onClick={() =>
                            updateSelectedBlock({
                              links: [
                                ...(selectedBlock.links || []),
                                {
                                  title: 'New county resource',
                                  description: 'Explain what residents can accomplish here.',
                                  actionLabel: 'Open resource',
                                  target: '#mc311',
                                },
                              ],
                            })
                          }
                          className="text-xs font-semibold accent-text hover:underline inline-flex items-center gap-1 cursor-pointer"
                        >
                          <Plus className="w-3 h-3" aria-hidden="true" />
                          <span>Add card</span>
                        </button>
                      )}
                    </div>
                    {(selectedBlock.links || []).map((lnk, idx) => (
                      <div
                        key={idx}
                        className="surface-subtle border border-hairline rounded-lg p-3 space-y-2"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[11px] font-semibold text-muted-ink">
                            Card {idx + 1}
                          </span>
                          {canEdit && (selectedBlock.links || []).length > 1 && (
                            <button
                              type="button"
                              aria-label={`Remove card ${idx + 1}`}
                              onClick={() =>
                                updateSelectedBlock({
                                  links: (selectedBlock.links || []).filter((_, i) => i !== idx),
                                })
                              }
                              className="text-muted-ink hover:text-[var(--accent-alert)] cursor-pointer"
                            >
                              <X className="w-3.5 h-3.5" aria-hidden="true" />
                            </button>
                          )}
                        </div>
                        <input
                          type="text"
                          disabled={!canEdit}
                          maxLength={120}
                          value={lnk.title}
                          onChange={(e) => {
                            const next = [...(selectedBlock.links || [])];
                            next[idx] = { ...lnk, title: e.target.value };
                            updateSelectedBlock({ links: next });
                          }}
                          placeholder="Card title"
                          className="w-full min-h-[34px] px-2.5 rounded-md surface-canvas border border-hairline text-xs text-primary-ink"
                        />
                        <textarea
                          rows={2}
                          disabled={!canEdit}
                          maxLength={240}
                          value={lnk.description}
                          onChange={(e) => {
                            const next = [...(selectedBlock.links || [])];
                            next[idx] = { ...lnk, description: e.target.value };
                            updateSelectedBlock({ links: next });
                          }}
                          placeholder="Short description"
                          className="w-full px-2.5 py-1.5 rounded-md surface-canvas border border-hairline text-xs text-primary-ink"
                        />
                        <div className="grid grid-cols-2 gap-2">
                          <input
                            type="text"
                            disabled={!canEdit}
                            maxLength={60}
                            value={lnk.actionLabel}
                            onChange={(e) => {
                              const next = [...(selectedBlock.links || [])];
                              next[idx] = { ...lnk, actionLabel: e.target.value };
                              updateSelectedBlock({ links: next });
                            }}
                            placeholder="Link label"
                            className="min-h-[34px] px-2.5 rounded-md surface-canvas border border-hairline text-xs text-primary-ink"
                          />
                          <input
                            type="text"
                            disabled={!canEdit}
                            maxLength={200}
                            value={lnk.target}
                            onChange={(e) => {
                              const next = [...(selectedBlock.links || [])];
                              next[idx] = { ...lnk, target: e.target.value };
                              updateSelectedBlock({ links: next });
                            }}
                            placeholder="#mc311"
                            className="min-h-[34px] px-2.5 rounded-md surface-canvas border border-hairline text-xs font-mono text-primary-ink"
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {/* FAQ List Editor */}
                {selectedBlock.type === 'faq-list' && (
                  <div className="space-y-3 pt-2 border-t border-hairline">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-primary-ink">
                        Questions ({(selectedBlock.faqs || []).length}/8)
                      </span>
                      {canEdit && (selectedBlock.faqs || []).length < 8 && (
                        <button
                          type="button"
                          onClick={() =>
                            updateSelectedBlock({
                              faqs: [
                                ...(selectedBlock.faqs || []),
                                { question: 'New resident question?', answer: 'Clear answer here.' },
                              ],
                            })
                          }
                          className="text-xs font-semibold accent-text hover:underline inline-flex items-center gap-1 cursor-pointer"
                        >
                          <Plus className="w-3 h-3" aria-hidden="true" />
                          <span>Add Q&amp;A</span>
                        </button>
                      )}
                    </div>
                    {(selectedBlock.faqs || []).map((faq, idx) => (
                      <div
                        key={idx}
                        className="surface-subtle border border-hairline rounded-lg p-3 space-y-2"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[11px] font-semibold text-muted-ink">
                            Question {idx + 1}
                          </span>
                          {canEdit && (selectedBlock.faqs || []).length > 1 && (
                            <button
                              type="button"
                              aria-label={`Remove question ${idx + 1}`}
                              onClick={() =>
                                updateSelectedBlock({
                                  faqs: (selectedBlock.faqs || []).filter((_, i) => i !== idx),
                                })
                              }
                              className="text-muted-ink hover:text-[var(--accent-alert)] cursor-pointer"
                            >
                              <X className="w-3.5 h-3.5" aria-hidden="true" />
                            </button>
                          )}
                        </div>
                        <input
                          type="text"
                          disabled={!canEdit}
                          maxLength={200}
                          value={faq.question}
                          onChange={(e) => {
                            const next = [...(selectedBlock.faqs || [])];
                            next[idx] = { ...faq, question: e.target.value };
                            updateSelectedBlock({ faqs: next });
                          }}
                          className="w-full min-h-[34px] px-2.5 rounded-md surface-canvas border border-hairline text-xs text-primary-ink"
                        />
                        <textarea
                          rows={2}
                          disabled={!canEdit}
                          maxLength={700}
                          value={faq.answer}
                          onChange={(e) => {
                            const next = [...(selectedBlock.faqs || [])];
                            next[idx] = { ...faq, answer: e.target.value };
                            updateSelectedBlock({ faqs: next });
                          }}
                          className="w-full px-2.5 py-1.5 rounded-md surface-canvas border border-hairline text-xs text-primary-ink"
                        />
                      </div>
                    ))}
                  </div>
                )}
              </>
            )}
          </div>
        )}

        {/* TAB 3: PAGE SECTIONS OUTLINE / LAYERS */}
        {activeTab === 'layers' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-xs font-semibold text-primary-ink">
                Page Structure ({draft.blocks.length}/12 sections)
              </h3>
              {canEdit && draft.blocks.length < 12 && (
                <button
                  type="button"
                  onClick={() => onOpenAddSection('top')}
                  className="text-xs font-semibold accent-text hover:underline inline-flex items-center gap-1 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Add</span>
                </button>
              )}
            </div>

            {/* Hero Layer Row */}
            <button
              type="button"
              onClick={() => onChangeTab('hero')}
              className="w-full text-left surface-subtle border border-hairline hover:border-[var(--border-strong)] rounded-lg px-3 py-2.5 flex items-center justify-between gap-2 cursor-pointer"
            >
              <div className="min-w-0">
                <p className="text-xs font-semibold text-primary-ink">Page Hero &amp; Banner</p>
                <p className="text-[11px] text-muted-ink truncate">
                  {draft.heroTitle || page.label}
                </p>
              </div>
              <span className="text-[11px] font-semibold accent-text shrink-0">Edit</span>
            </button>

            {draft.blocks.length === 0 ? (
              <p className="text-xs text-secondary-ink leading-relaxed py-2">
                No custom sections added yet. Use <strong>+ Add Section</strong> to drop
                announcements, photo stories, key stats, quick links, or FAQs anywhere on this page.
              </p>
            ) : (
              <ul className="space-y-2">
                {draft.blocks.map((blk, idx) => {
                  const selected = selectedBlockId === blk.id;
                  return (
                    <li
                      key={blk.id}
                      className={`rounded-lg border p-2.5 space-y-2 ${
                        selected
                          ? 'border-[var(--accent-primary)] surface-subtle'
                          : 'border-hairline surface-canvas'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => {
                          onSelectBlock(blk.id);
                          onChangeTab('section');
                        }}
                        className="w-full text-left cursor-pointer"
                      >
                        <p className="text-[10px] font-medium text-muted-ink">
                          {BLOCK_LABELS[blk.type]} · {blk.slot === 'top' ? 'Top' : 'Bottom'}
                          {!blk.visible ? ' · Hidden' : ''}
                        </p>
                        <p className="text-xs font-semibold text-primary-ink truncate">
                          {blk.title}
                        </p>
                      </button>
                      {canEdit && (
                        <div className="flex items-center gap-1 pt-1 border-t border-hairline">
                          <button
                            type="button"
                            disabled={idx === 0}
                            onClick={() => onMoveBlock(blk.id, 'up')}
                            aria-label="Move section up"
                            className="min-w-[28px] min-h-[28px] rounded border border-hairline flex items-center justify-center text-secondary-ink disabled:opacity-35 cursor-pointer"
                          >
                            <ArrowUp className="w-3 h-3" aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            disabled={idx === draft.blocks.length - 1}
                            onClick={() => onMoveBlock(blk.id, 'down')}
                            aria-label="Move section down"
                            className="min-w-[28px] min-h-[28px] rounded border border-hairline flex items-center justify-center text-secondary-ink disabled:opacity-35 cursor-pointer"
                          >
                            <ArrowDown className="w-3 h-3" aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onDuplicateBlock(blk.id)}
                            aria-label="Duplicate section"
                            className="min-w-[28px] min-h-[28px] rounded border border-hairline flex items-center justify-center text-secondary-ink cursor-pointer"
                          >
                            <Copy className="w-3 h-3" aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onToggleBlockVisibility(blk.id)}
                            aria-label={blk.visible ? 'Hide section' : 'Show section'}
                            className="min-w-[28px] min-h-[28px] rounded border border-hairline flex items-center justify-center text-secondary-ink cursor-pointer"
                          >
                            {blk.visible ? (
                              <Eye className="w-3 h-3" aria-hidden="true" />
                            ) : (
                              <EyeOff className="w-3 h-3" aria-hidden="true" />
                            )}
                          </button>
                          <button
                            type="button"
                            onClick={() => onDeleteBlock(blk.id)}
                            aria-label="Delete section"
                            className="ml-auto min-w-[28px] min-h-[28px] rounded border border-hairline flex items-center justify-center text-muted-ink hover:text-[var(--accent-alert)] cursor-pointer"
                          >
                            <Trash2 className="w-3 h-3" aria-hidden="true" />
                          </button>
                        </div>
                      )}
                    </li>
                  );
                })}
              </ul>
            )}

            {isAdmin && isPersisted && (
              <div className="pt-4 border-t border-hairline">
                <button
                  type="button"
                  disabled={busy}
                  onClick={onResetPage}
                  className="w-full min-h-[38px] px-3 py-1.5 rounded-lg border border-hairline text-xs font-semibold text-secondary-ink hover:text-primary-ink inline-flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
                >
                  <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Reset page to county default</span>
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </aside>
  );
}

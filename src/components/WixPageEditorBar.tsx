import {
  BarChart3,
  CheckCircle2,
  FileText,
  HelpCircle,
  Image as ImageIcon,
  LayoutGrid,
  Megaphone,
  Monitor,
  Pencil,
  Plus,
  Save,
  Settings2,
  Smartphone,
  Tablet,
  Undo2,
  X,
} from 'lucide-react';
import type { CMSPageBlockSlot, CMSPageBlockType, WorkflowStatus } from '../types/cms';
import type { EditablePortalPage } from '../lib/portalPages';

export type WixViewportMode = 'desktop' | 'tablet' | 'mobile';

interface WixPageEditorBarProps {
  active: boolean;
  currentPage: EditablePortalPage;
  allPages: EditablePortalPage[];
  persistedPageIds: Set<string>;
  viewport: WixViewportMode;
  canEdit: boolean;
  isDirty: boolean;
  busy: boolean;
  blockCount: number;
  statusMessage: string | null;
  errorMessage: string | null;
  addModalSlot: CMSPageBlockSlot | null;
  onEnterEditMode: () => void;
  onExitEditMode: () => void;
  onSelectPage: (page: EditablePortalPage) => void;
  onChangeViewport: (mode: WixViewportMode) => void;
  onOpenAddModal: (slot: CMSPageBlockSlot) => void;
  onCloseAddModal: () => void;
  onInsertBlock: (type: CMSPageBlockType, slot: CMSPageBlockSlot) => void;
  onDiscard: () => void;
  onSaveStatus: (status: WorkflowStatus) => void;
  onOpenStudio: () => void;
}

const SECTION_TEMPLATES: {
  type: CMSPageBlockType;
  label: string;
  desc: string;
  icon: typeof Megaphone;
}[] = [
  {
    type: 'callout',
    label: 'Announcement Banner',
    desc: 'Highlight a deadline, office notice, or seasonal update with a call-to-action button.',
    icon: Megaphone,
  },
  {
    type: 'photo-story',
    label: 'Photo & Story Split',
    desc: 'Pair any Montgomery County photograph with an editorial spotlight and action button.',
    icon: ImageIcon,
  },
  {
    type: 'stats-strip',
    label: 'Key Numbers Strip',
    desc: 'Display 2–4 scannable metrics, fares, hours, or turnaround numbers in a clean row.',
    icon: BarChart3,
  },
  {
    type: 'quick-links',
    label: 'Quick Resource Cards',
    desc: 'Create a 3-column grid of task cards linking residents to hubs, PDFs, or MC311.',
    icon: LayoutGrid,
  },
  {
    type: 'faq-list',
    label: 'FAQ Accordion',
    desc: 'Add expandable plain-language questions and answers right on the page.',
    icon: HelpCircle,
  },
  {
    type: 'rich-text',
    label: 'Editorial & Checklist',
    desc: 'Publish step-by-step instructions, eligibility notes, and a resident checklist.',
    icon: FileText,
  },
];

export function WixPageEditorBar({
  active,
  currentPage,
  allPages,
  persistedPageIds,
  viewport,
  canEdit,
  isDirty,
  busy,
  blockCount,
  statusMessage,
  errorMessage,
  addModalSlot,
  onEnterEditMode,
  onExitEditMode,
  onSelectPage,
  onChangeViewport,
  onOpenAddModal,
  onCloseAddModal,
  onInsertBlock,
  onDiscard,
  onSaveStatus,
  onOpenStudio,
}: WixPageEditorBarProps) {
  // Compact non-sticky staff bar when browsing normally
  if (!active) {
    return (
      <div
        role="region"
        aria-label="Staff visual page editor controls"
        className="no-print surface-card border-b border-hairline"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2 flex flex-wrap items-center justify-between gap-2.5 text-xs">
          <div className="flex flex-wrap items-center gap-2 text-secondary-ink min-w-0">
            <span className="font-semibold text-primary-ink">Staff CMS</span>
            <span aria-hidden="true">·</span>
            <span className="truncate">{currentPage.label}</span>
            {persistedPageIds.has(currentPage.id) && (
              <>
                <span aria-hidden="true">·</span>
                <span className="text-muted-ink tabular-nums">
                  {blockCount} custom {blockCount === 1 ? 'section' : 'sections'}
                </span>
              </>
            )}
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onEnterEditMode}
              className="btn-civic-primary min-h-[34px] px-3.5 py-1 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Edit this page</span>
            </button>
            <button
              type="button"
              onClick={onOpenStudio}
              className="btn-civic-secondary min-h-[34px] px-3 py-1 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <Settings2 className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Staff Studio</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  const corePages = allPages.filter((p) => p.group === 'Core Pages');
  const hubPages = allPages.filter((p) => p.group === 'County Hubs');
  const deptPages = allPages.filter((p) => p.group === 'Department Microsites');

  return (
    <>
      <div
        role="region"
        aria-label="Visual page builder toolbar"
        className="no-print sticky top-0 z-40 surface-card border-b border-hairline shadow-sm"
      >
        <div className="px-3 sm:px-5 py-2.5 flex flex-wrap items-center justify-between gap-2.5">
          {/* Left: Page Switcher + Add Section */}
          <div className="flex flex-wrap items-center gap-2 min-w-0">
            <label htmlFor="wix-page-switcher" className="sr-only">
              Select page to edit visually
            </label>
            <select
              id="wix-page-switcher"
              value={currentPage.id}
              onChange={(e) => {
                const target = allPages.find((p) => p.id === e.target.value);
                if (target) onSelectPage(target);
              }}
              className="min-h-[38px] max-w-[230px] sm:max-w-[270px] px-3 rounded-lg surface-canvas border border-hairline text-xs sm:text-sm font-semibold text-primary-ink cursor-pointer"
            >
              <optgroup label="Core Pages">
                {corePages.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.label}
                    {persistedPageIds.has(p.id) ? ' • Customized' : ''}
                  </option>
                ))}
              </optgroup>
              <optgroup label="County Hubs (8)">
                {hubPages.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.label}
                    {persistedPageIds.has(p.id) ? ' • Customized' : ''}
                  </option>
                ))}
              </optgroup>
              <optgroup label={`Department Microsites (${deptPages.length})`}>
                {deptPages.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.label}
                    {persistedPageIds.has(p.id) ? ' • Customized' : ''}
                  </option>
                ))}
              </optgroup>
            </select>

            {canEdit && (
              <button
                type="button"
                disabled={blockCount >= 12}
                onClick={() => onOpenAddModal('top')}
                className="btn-civic-secondary min-h-[38px] px-3 py-1.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50 whitespace-nowrap"
              >
                <Plus className="w-3.5 h-3.5 accent-text" aria-hidden="true" />
                <span>Add section</span>
              </button>
            )}
          </div>

          {/* Center: Responsive Viewport Toggle */}
          <div
            role="group"
            aria-label="Preview viewport size"
            className="hidden md:inline-flex items-center gap-1 p-1 rounded-lg surface-subtle border border-hairline"
          >
            {(
              [
                { id: 'desktop', label: 'Desktop', icon: Monitor },
                { id: 'tablet', label: 'Tablet', icon: Tablet },
                { id: 'mobile', label: 'Mobile', icon: Smartphone },
              ] as const
            ).map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                type="button"
                aria-pressed={viewport === id}
                onClick={() => onChangeViewport(id)}
                className={`min-h-[30px] px-2.5 rounded-md text-xs font-semibold inline-flex items-center gap-1 cursor-pointer ${
                  viewport === id
                    ? 'surface-card text-primary-ink shadow-sm'
                    : 'text-secondary-ink hover:text-primary-ink'
                }`}
              >
                <Icon className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{label}</span>
              </button>
            ))}
          </div>

          {/* Right: Draft / Publish / Exit Controls */}
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {isDirty && (
              <button
                type="button"
                disabled={busy}
                onClick={onDiscard}
                className="min-h-[36px] px-2.5 rounded-lg border border-hairline text-xs font-semibold text-secondary-ink hover:text-primary-ink inline-flex items-center gap-1 cursor-pointer"
              >
                <Undo2 className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Discard</span>
              </button>
            )}
            {canEdit && (
              <button
                type="button"
                disabled={busy}
                onClick={() => onSaveStatus('draft')}
                className="btn-civic-secondary min-h-[36px] px-3 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50 whitespace-nowrap"
              >
                <Save className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Save draft</span>
              </button>
            )}
            <button
              type="button"
              disabled={busy}
              onClick={() => onSaveStatus('published')}
              className="btn-civic-primary min-h-[36px] px-4 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50 whitespace-nowrap"
            >
              <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{busy ? 'Saving…' : canEdit ? 'Publish page' : 'Approve & publish'}</span>
            </button>
            <button
              type="button"
              onClick={onOpenStudio}
              className="min-h-[36px] px-2.5 rounded-lg text-xs font-semibold text-secondary-ink hover:text-primary-ink cursor-pointer whitespace-nowrap"
            >
              Studio
            </button>
            <button
              type="button"
              onClick={onExitEditMode}
              className="min-h-[36px] px-3 rounded-lg border border-hairline text-xs font-semibold text-primary-ink hover:bg-black/5 inline-flex items-center gap-1 cursor-pointer whitespace-nowrap"
            >
              <X className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Done</span>
            </button>
          </div>
        </div>

        {(statusMessage || errorMessage) && (
          <div
            role={errorMessage ? 'alert' : 'status'}
            aria-live="polite"
            className="px-4 py-1.5 border-t border-hairline surface-subtle text-xs font-medium text-primary-ink flex items-center justify-between gap-2"
          >
            <span className={errorMessage ? 'text-[var(--accent-alert)]' : ''}>
              {errorMessage || statusMessage}
            </span>
            {isDirty && !errorMessage && (
              <span className="text-muted-ink">Unsaved live changes</span>
            )}
          </div>
        )}
      </div>

      {/* Add Section Gallery Modal */}
      {addModalSlot && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Add a new section to this page"
          className="fixed inset-0 z-50 bg-black/55 backdrop-blur-[2px] flex items-center justify-center p-4"
          onClick={onCloseAddModal}
        >
          <div
            className="surface-card border border-hairline rounded-2xl max-w-2xl w-full p-6 space-y-5 shadow-xl max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 border-b border-hairline pb-3">
              <div>
                <p className="text-xs font-medium text-muted-ink">
                  Insert into {currentPage.shortLabel} ·{' '}
                  {addModalSlot === 'top' ? 'Top (below hero)' : 'Bottom of page'}
                </p>
                <h2 className="mt-0.5 font-display text-2xl font-semibold text-primary-ink">
                  Add a section
                </h2>
              </div>
              <button
                type="button"
                onClick={onCloseAddModal}
                aria-label="Close add section dialog"
                className="min-w-[38px] min-h-[38px] rounded-lg border border-hairline flex items-center justify-center text-muted-ink hover:text-primary-ink cursor-pointer"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            <div className="flex items-center gap-2 text-xs">
              <span className="text-muted-ink font-medium">Placement:</span>
              <button
                type="button"
                onClick={() => onOpenAddModal('top')}
                className={`min-h-[32px] px-3 rounded-lg font-semibold border cursor-pointer ${
                  addModalSlot === 'top'
                    ? 'btn-civic-primary border-transparent'
                    : 'surface-canvas border-hairline text-secondary-ink'
                }`}
              >
                Top (below hero)
              </button>
              <button
                type="button"
                onClick={() => onOpenAddModal('bottom')}
                className={`min-h-[32px] px-3 rounded-lg font-semibold border cursor-pointer ${
                  addModalSlot === 'bottom'
                    ? 'btn-civic-primary border-transparent'
                    : 'surface-canvas border-hairline text-secondary-ink'
                }`}
              >
                Bottom of page
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {SECTION_TEMPLATES.map(({ type, label, desc, icon: Icon }) => (
                <button
                  key={type}
                  type="button"
                  onClick={() => onInsertBlock(type, addModalSlot)}
                  className="text-left surface-canvas hover:border-[var(--accent-primary)] border border-hairline rounded-xl p-4 space-y-2 transition-colors cursor-pointer group"
                >
                  <div className="flex items-center gap-2">
                    <Icon className="w-4 h-4 accent-text shrink-0" aria-hidden="true" />
                    <span className="text-sm font-semibold text-primary-ink group-hover:underline">
                      {label}
                    </span>
                  </div>
                  <p className="text-xs text-secondary-ink leading-relaxed">{desc}</p>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </>
  );
}

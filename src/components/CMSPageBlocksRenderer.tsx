import { useState } from 'react';
import {
  ArrowDown,
  ArrowRight,
  ArrowUp,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Copy,
  Eye,
  EyeOff,
  Pencil,
  Plus,
  Trash2,
} from 'lucide-react';
import type { CMSPageBlock, CMSPageBlockSlot } from '../types/cms';
import { resolveMediaImageSrc } from '../lib/countyMedia';
import { AccessibleImage } from './AccessibleImage';

interface CMSPageBlocksRendererProps {
  blocks: CMSPageBlock[];
  slot: CMSPageBlockSlot;
  editMode: boolean;
  canEdit: boolean;
  selectedBlockId: string | null;
  onSelectBlock?: (blockId: string) => void;
  onMoveBlock?: (blockId: string, direction: 'up' | 'down') => void;
  onDuplicateBlock?: (blockId: string) => void;
  onToggleVisibility?: (blockId: string) => void;
  onDeleteBlock?: (blockId: string) => void;
  onOpenAddSection?: (slot: CMSPageBlockSlot) => void;
  onNavigate: (hash: string) => void;
  onOpenMC311: (topic?: string) => void;
}

const BLOCK_TYPE_NAMES: Record<CMSPageBlock['type'], string> = {
  callout: 'Announcement Banner',
  'photo-story': 'Photo & Story',
  'stats-strip': 'Key Numbers Strip',
  'quick-links': 'Quick Resource Cards',
  'faq-list': 'FAQ Accordion',
  'rich-text': 'Editorial & Checklist',
};

export function CMSPageBlocksRenderer({
  blocks,
  slot,
  editMode,
  canEdit,
  selectedBlockId,
  onSelectBlock,
  onMoveBlock,
  onDuplicateBlock,
  onToggleVisibility,
  onDeleteBlock,
  onOpenAddSection,
  onNavigate,
  onOpenMC311,
}: CMSPageBlocksRendererProps) {
  const [openFaqByBlock, setOpenFaqByBlock] = useState<Record<string, number | null>>({});

  const slotBlocks = blocks.filter((b) => b.slot === slot && (editMode || b.visible));

  const handleActionTarget = (target?: string) => {
    const raw = (target || '').trim();
    if (!raw) return;
    if (raw.startsWith('mc311:')) {
      onOpenMC311(raw.slice('mc311:'.length).trim());
      return;
    }
    if (raw.startsWith('#') || /^\/(?!\/)/.test(raw)) {
      onNavigate(raw);
      return;
    }
    if (raw.startsWith('https://')) {
      window.location.href = raw;
    }
  };

  if (slotBlocks.length === 0) {
    if (!editMode || !canEdit || !onOpenAddSection) return null;
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
        <button
          type="button"
          onClick={() => onOpenAddSection(slot)}
          className="w-full min-h-[52px] rounded-xl border-2 border-dashed border-hairline hover:border-[var(--accent-primary)] surface-subtle px-4 py-3 text-xs sm:text-sm font-semibold text-secondary-ink hover:text-primary-ink inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
        >
          <Plus className="w-4 h-4 accent-text" aria-hidden="true" />
          <span>
            Add a custom section {slot === 'top' ? 'below the hero' : 'at the bottom of this page'}
          </span>
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6 py-6 sm:py-8">
      {slotBlocks.map((block, index) => {
        const isSelected = editMode && selectedBlockId === block.id;
        const hiddenInLive = !block.visible;

        return (
          <section
            key={block.id}
            aria-label={block.title || BLOCK_TYPE_NAMES[block.type]}
            onClick={
              editMode && onSelectBlock
                ? (e) => {
                    // Don't hijack toolbar button clicks
                    if ((e.target as HTMLElement).closest('[data-wix-toolbar="true"]')) return;
                    onSelectBlock(block.id);
                  }
                : undefined
            }
            className={`max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 ${
              editMode ? 'relative group' : ''
            }`}
          >
            {/* Wix-like Section Frame & Floating Controls in Edit Mode */}
            <div
              className={`rounded-2xl transition-shadow ${
                editMode
                  ? isSelected
                    ? 'ring-2 ring-[var(--accent-primary)] ring-offset-4 ring-offset-[var(--bg-canvas)] cursor-pointer'
                    : 'hover:ring-2 hover:ring-[var(--border-strong)] hover:ring-offset-2 hover:ring-offset-[var(--bg-canvas)] cursor-pointer'
                  : ''
              } ${hiddenInLive ? 'opacity-55' : ''}`}
            >
              {editMode && (
                <div
                  data-wix-toolbar="true"
                  className="mb-2.5 flex flex-wrap items-center justify-between gap-2 px-3 py-1.5 rounded-lg surface-card border border-hairline text-xs"
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="font-semibold text-primary-ink">
                      {BLOCK_TYPE_NAMES[block.type]}
                    </span>
                    <span className="text-muted-ink" aria-hidden="true">
                      ·
                    </span>
                    <span className="text-muted-ink">
                      {slot === 'top' ? 'Top zone' : 'Bottom zone'}
                      {hiddenInLive ? ' · Hidden from public' : ''}
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center gap-1">
                    {onSelectBlock && (
                      <button
                        type="button"
                        onClick={() => onSelectBlock(block.id)}
                        className={`min-h-[32px] px-2.5 rounded-md font-semibold inline-flex items-center gap-1 cursor-pointer ${
                          isSelected
                            ? 'btn-civic-primary'
                            : 'surface-subtle text-primary-ink hover:bg-black/5'
                        }`}
                      >
                        <Pencil className="w-3 h-3" aria-hidden="true" />
                        <span>{isSelected ? 'Editing' : 'Edit'}</span>
                      </button>
                    )}
                    {canEdit && onMoveBlock && (
                      <>
                        <button
                          type="button"
                          disabled={index === 0}
                          onClick={() => onMoveBlock(block.id, 'up')}
                          aria-label={`Move ${block.title} up`}
                          className="min-w-[32px] min-h-[32px] rounded-md border border-hairline flex items-center justify-center text-secondary-ink hover:text-primary-ink disabled:opacity-35 cursor-pointer"
                        >
                          <ArrowUp className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          disabled={index === slotBlocks.length - 1}
                          onClick={() => onMoveBlock(block.id, 'down')}
                          aria-label={`Move ${block.title} down`}
                          className="min-w-[32px] min-h-[32px] rounded-md border border-hairline flex items-center justify-center text-secondary-ink hover:text-primary-ink disabled:opacity-35 cursor-pointer"
                        >
                          <ArrowDown className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                      </>
                    )}
                    {canEdit && onDuplicateBlock && (
                      <button
                        type="button"
                        onClick={() => onDuplicateBlock(block.id)}
                        aria-label={`Duplicate ${block.title}`}
                        className="min-w-[32px] min-h-[32px] rounded-md border border-hairline flex items-center justify-center text-secondary-ink hover:text-primary-ink cursor-pointer"
                      >
                        <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                    )}
                    {canEdit && onToggleVisibility && (
                      <button
                        type="button"
                        onClick={() => onToggleVisibility(block.id)}
                        aria-label={hiddenInLive ? `Show ${block.title}` : `Hide ${block.title}`}
                        className="min-w-[32px] min-h-[32px] rounded-md border border-hairline flex items-center justify-center text-secondary-ink hover:text-primary-ink cursor-pointer"
                      >
                        {hiddenInLive ? (
                          <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                        ) : (
                          <EyeOff className="w-3.5 h-3.5" aria-hidden="true" />
                        )}
                      </button>
                    )}
                    {canEdit && onDeleteBlock && (
                      <button
                        type="button"
                        onClick={() => onDeleteBlock(block.id)}
                        aria-label={`Delete ${block.title}`}
                        className="min-w-[32px] min-h-[32px] rounded-md border border-hairline flex items-center justify-center text-muted-ink hover:text-[var(--accent-alert)] cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                    )}
                  </div>
                </div>
              )}

              {/* BLOCK 1: ANNOUNCEMENT / CALLOUT BANNER */}
              {block.type === 'callout' && (
                <div
                  className={`rounded-2xl border border-hairline p-6 sm:p-7 flex flex-col md:flex-row md:items-center justify-between gap-5 ${
                    block.tone === 'accent'
                      ? ''
                      : block.tone === 'notice'
                        ? ''
                        : 'surface-card'
                  }`}
                  style={
                    block.tone === 'notice'
                      ? { backgroundColor: 'var(--accent-gold-bg)' }
                      : block.tone === 'accent'
                        ? {
                            backgroundColor: 'var(--accent-primary)',
                            color: 'var(--accent-primary-fg)',
                          }
                        : undefined
                  }
                >
                  <div className="space-y-1.5 max-w-3xl">
                    {block.eyebrow && (
                      <p
                        className={`text-xs font-semibold ${
                          block.tone === 'accent' ? 'opacity-85' : 'text-muted-ink'
                        }`}
                      >
                        {block.eyebrow}
                      </p>
                    )}
                    <h2
                      className={`font-display text-xl sm:text-2xl font-semibold leading-snug ${
                        block.tone === 'accent' ? '' : 'text-primary-ink'
                      }`}
                    >
                      {block.title}
                    </h2>
                    {block.body && (
                      <p
                        className={`text-sm sm:text-base leading-relaxed ${
                          block.tone === 'accent' ? 'opacity-90' : 'text-secondary-ink'
                        }`}
                      >
                        {block.body}
                      </p>
                    )}
                  </div>
                  {block.ctaLabel && block.ctaTarget && (
                    <button
                      type="button"
                      onClick={(e) => {
                        if (editMode) {
                          e.preventDefault();
                          return;
                        }
                        handleActionTarget(block.ctaTarget);
                      }}
                      className={`min-h-[44px] px-5 py-2.5 rounded-lg text-sm font-semibold inline-flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer ${
                        block.tone === 'accent'
                          ? 'surface-card text-primary-ink'
                          : 'btn-civic-primary'
                      }`}
                    >
                      <span>{block.ctaLabel}</span>
                      <ArrowRight className="w-4 h-4" aria-hidden="true" />
                    </button>
                  )}
                </div>
              )}

              {/* BLOCK 2: PHOTO & STORY SPLIT FEATURE */}
              {block.type === 'photo-story' && (
                <div className="surface-card border border-hairline rounded-2xl overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch">
                  <div
                    className={`lg:col-span-6 p-6 sm:p-8 flex flex-col justify-center space-y-3 ${
                      block.imageAlign === 'left' ? 'lg:order-2' : 'lg:order-1'
                    }`}
                  >
                    {block.eyebrow && (
                      <p className="text-xs font-medium text-muted-ink">{block.eyebrow}</p>
                    )}
                    <h2 className="font-display text-2xl sm:text-3xl font-semibold text-primary-ink leading-tight">
                      {block.title}
                    </h2>
                    {block.body && (
                      <p className="text-sm sm:text-base text-secondary-ink leading-relaxed max-w-[60ch]">
                        {block.body}
                      </p>
                    )}
                    {block.ctaLabel && block.ctaTarget && (
                      <div className="pt-2">
                        <button
                          type="button"
                          onClick={(e) => {
                            if (editMode) {
                              e.preventDefault();
                              return;
                            }
                            handleActionTarget(block.ctaTarget);
                          }}
                          className="btn-civic-primary min-h-[44px] px-5 py-2.5 rounded-lg text-sm font-semibold inline-flex items-center gap-2 cursor-pointer"
                        >
                          <span>{block.ctaLabel}</span>
                          <ArrowRight className="w-4 h-4" aria-hidden="true" />
                        </button>
                      </div>
                    )}
                  </div>
                  <div
                    className={`lg:col-span-6 min-h-[240px] lg:min-h-[320px] surface-subtle overflow-hidden ${
                      block.imageAlign === 'left' ? 'lg:order-1' : 'lg:order-2'
                    }`}
                  >
                    <AccessibleImage
                      src={resolveMediaImageSrc({
                        imageKey: block.imageKey,
                        imageUrl: block.imageUrl,
                        fallbackKey: 'heroCivic',
                      })}
                      alt={block.imageAlt || block.title}
                      className="w-full h-full object-cover"
                      fallbackLabel={block.title}
                    />
                  </div>
                </div>
              )}

              {/* BLOCK 3: KEY NUMBERS / STATS STRIP */}
              {block.type === 'stats-strip' && (
                <div className="surface-card border border-hairline rounded-2xl p-6 sm:p-7 space-y-4">
                  <div>
                    {block.eyebrow && (
                      <p className="text-xs font-medium text-muted-ink">{block.eyebrow}</p>
                    )}
                    <h2 className="mt-0.5 font-display text-xl sm:text-2xl font-semibold text-primary-ink">
                      {block.title}
                    </h2>
                  </div>
                  <dl className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pt-2 border-t border-hairline">
                    {(block.stats || []).map((st, sIdx) => (
                      <div key={sIdx} className="surface-subtle border border-hairline rounded-xl p-4">
                        <dt className="text-xs font-medium text-muted-ink">{st.label}</dt>
                        <dd className="mt-1 font-display text-2xl sm:text-3xl font-semibold text-primary-ink tabular-nums">
                          {st.value}
                        </dd>
                        {st.note && (
                          <p className="mt-1 text-xs text-secondary-ink leading-snug">{st.note}</p>
                        )}
                      </div>
                    ))}
                  </dl>
                </div>
              )}

              {/* BLOCK 4: QUICK ACTION LINKS / RESOURCE CARDS */}
              {block.type === 'quick-links' && (
                <div className="space-y-4">
                  <div>
                    {block.eyebrow && (
                      <p className="text-xs font-medium text-muted-ink">{block.eyebrow}</p>
                    )}
                    <h2 className="mt-0.5 font-display text-2xl font-semibold text-primary-ink">
                      {block.title}
                    </h2>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {(block.links || []).map((lnk, lIdx) => (
                      <div
                        key={lIdx}
                        className="surface-card border border-hairline rounded-xl p-5 flex flex-col justify-between gap-4"
                      >
                        <div className="space-y-1.5">
                          <h3 className="text-base font-semibold text-primary-ink leading-snug">
                            {lnk.title}
                          </h3>
                          {lnk.description && (
                            <p className="text-sm text-secondary-ink leading-relaxed">
                              {lnk.description}
                            </p>
                          )}
                        </div>
                        <button
                          type="button"
                          onClick={(e) => {
                            if (editMode) {
                              e.preventDefault();
                              return;
                            }
                            handleActionTarget(lnk.target);
                          }}
                          className="inline-flex items-center gap-1.5 text-sm font-semibold accent-text hover:underline underline-offset-4 cursor-pointer self-start min-h-[36px]"
                        >
                          <span>{lnk.actionLabel || 'Open'}</span>
                          <ArrowRight className="w-4 h-4" aria-hidden="true" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* BLOCK 5: FAQ ACCORDION */}
              {block.type === 'faq-list' && (
                <div className="space-y-4">
                  <div>
                    {block.eyebrow && (
                      <p className="text-xs font-medium text-muted-ink">{block.eyebrow}</p>
                    )}
                    <h2 className="mt-0.5 font-display text-2xl font-semibold text-primary-ink">
                      {block.title}
                    </h2>
                  </div>
                  <div className="surface-card border border-hairline rounded-xl divide-y divide-[var(--border-hairline)] overflow-hidden">
                    {(block.faqs || []).map((faq, fIdx) => {
                      const isOpen = (openFaqByBlock[block.id] ?? 0) === fIdx;
                      return (
                        <div key={fIdx}>
                          <button
                            type="button"
                            aria-expanded={isOpen}
                            onClick={() =>
                              setOpenFaqByBlock((prev) => ({
                                ...prev,
                                [block.id]: isOpen ? null : fIdx,
                              }))
                            }
                            className="w-full text-left px-5 py-4 flex items-center justify-between gap-4 min-h-[52px] hover:bg-black/[0.02] cursor-pointer"
                          >
                            <span className="text-sm sm:text-base font-semibold text-primary-ink">
                              {faq.question}
                            </span>
                            {isOpen ? (
                              <ChevronUp className="w-4 h-4 text-muted-ink shrink-0" aria-hidden="true" />
                            ) : (
                              <ChevronDown className="w-4 h-4 text-muted-ink shrink-0" aria-hidden="true" />
                            )}
                          </button>
                          {isOpen && (
                            <div className="px-5 pb-4 text-sm text-secondary-ink leading-relaxed max-w-[68ch]">
                              {faq.answer}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* BLOCK 6: RICH TEXT & CHECKLIST */}
              {block.type === 'rich-text' && (
                <div className="surface-card border border-hairline rounded-2xl p-6 sm:p-8 space-y-4">
                  {block.eyebrow && (
                    <p className="text-xs font-medium text-muted-ink">{block.eyebrow}</p>
                  )}
                  <h2 className="font-display text-2xl font-semibold text-primary-ink">
                    {block.title}
                  </h2>
                  {block.body && (
                    <p className="text-sm sm:text-base text-secondary-ink leading-relaxed max-w-[68ch] whitespace-pre-line">
                      {block.body}
                    </p>
                  )}
                  {block.bullets && block.bullets.length > 0 && (
                    <ul className="space-y-2.5 pt-1">
                      {block.bullets.map((line, bIdx) => (
                        <li
                          key={bIdx}
                          className="flex items-start gap-2.5 text-sm text-secondary-ink leading-relaxed"
                        >
                          <CheckCircle2
                            className="w-4 h-4 accent-text shrink-0 mt-0.5"
                            aria-hidden="true"
                          />
                          <span>{line}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              )}
            </div>
          </section>
        );
      })}

      {/* Wix-style "+ Add Section" Insert Strip at the bottom of the zone */}
      {editMode && canEdit && onOpenAddSection && (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <button
            type="button"
            onClick={() => onOpenAddSection(slot)}
            className="w-full min-h-[44px] rounded-xl border-2 border-dashed border-hairline hover:border-[var(--accent-primary)] surface-subtle px-4 py-2 text-xs font-semibold text-secondary-ink hover:text-primary-ink inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5 accent-text" aria-hidden="true" />
            <span>Add another section here</span>
          </button>
        </div>
      )}
    </div>
  );
}

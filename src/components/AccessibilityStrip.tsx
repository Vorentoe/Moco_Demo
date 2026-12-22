import { useState } from 'react';
import {
  Bookmark,
  ChevronDown,
  ChevronUp,
  Contrast,
  Globe,
  SlidersHorizontal,
} from 'lucide-react';
import type { AccessibilityPrefs, FontScale, LanguageCode } from '../types/county';
import type { TranslationPack } from '../data/translations';

interface AccessibilityStripProps {
  t: TranslationPack;
  prefs: AccessibilityPrefs;
  savedCount: number;
  onUpdatePrefs: (patch: Partial<AccessibilityPrefs>) => void;
  onOpenSaved: () => void;
}

const LANGUAGES: { code: LanguageCode; label: string }[] = [
  { code: 'en', label: 'English' },
  { code: 'es', label: 'Español' },
  { code: 'fr', label: 'Français' },
  { code: 'zh', label: '中文' },
];

const SCALES: { value: FontScale; label: string; ariaKey: 'textSizeDefault' | 'textSizeLarge' | 'textSizeXlarge' }[] = [
  { value: 'normal', label: 'A', ariaKey: 'textSizeDefault' },
  { value: 'large', label: 'A+', ariaKey: 'textSizeLarge' },
  { value: 'xlarge', label: 'A++', ariaKey: 'textSizeXlarge' },
];

export function AccessibilityStrip({
  t,
  prefs,
  savedCount,
  onUpdatePrefs,
  onOpenSaved,
}: AccessibilityStripProps) {
  const [mobileToolsOpen, setMobileToolsOpen] = useState(false);

  const activeA11yCount =
    (prefs.fontScale !== 'normal' ? 1 : 0) +
    (prefs.highContrast ? 1 : 0) +
    (prefs.readableSpacing ? 1 : 0) +
    (prefs.reducedMotion ? 1 : 0);

  return (
    <section
      aria-label={t.a11yLabel}
      className="no-print surface-subtle border-b border-hairline"
    >
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-1.5 md:py-2.5">
        <div className="flex items-center justify-between gap-2 sm:gap-4">
          {/* Language selector */}
          <div className="flex items-center gap-1.5 sm:gap-2 min-w-0">
            <Globe className="w-4 h-4 text-muted-ink shrink-0" aria-hidden="true" />
            <label htmlFor="portal-language" className="sr-only">
              {t.languageLabel}
            </label>
            <select
              id="portal-language"
              value={prefs.language}
              onChange={(e) => onUpdatePrefs({ language: e.target.value as LanguageCode })}
              className="surface-card border border-hairline rounded-md text-xs sm:text-sm font-medium text-primary-ink px-2 sm:px-2.5 py-1.5 min-h-[38px] md:min-h-[36px] cursor-pointer"
            >
              {LANGUAGES.map((lang) => (
                <option key={lang.code} value={lang.code}>
                  {lang.label}
                </option>
              ))}
            </select>
          </div>

          {/* Mobile compact controls (keeps strip to 1 slim row on phones) */}
          <div className="flex md:hidden items-center gap-1.5 shrink-0">
            {savedCount > 0 && (
              <button
                type="button"
                onClick={onOpenSaved}
                aria-label={`${t.savedServices} (${savedCount})`}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 min-h-[38px] rounded-md border border-hairline surface-card text-xs font-semibold accent-text cursor-pointer whitespace-nowrap tabular-nums"
              >
                <Bookmark className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>{savedCount}</span>
              </button>
            )}

            <button
              type="button"
              aria-expanded={mobileToolsOpen}
              aria-controls="mobile-display-controls"
              onClick={() => setMobileToolsOpen((prev) => !prev)}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 min-h-[38px] rounded-md border text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                mobileToolsOpen || activeA11yCount > 0
                  ? 'btn-civic-primary border-transparent'
                  : 'surface-card border-hairline text-primary-ink'
              }`}
            >
              <SlidersHorizontal className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>
                {t.displayButton}{activeA11yCount > 0 ? ` (${activeA11yCount})` : ''}
              </span>
              {mobileToolsOpen ? (
                <ChevronUp className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              ) : (
                <ChevronDown className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              )}
            </button>
          </div>

          {/* Desktop inline accessibility & display controls */}
          <div className="hidden md:flex flex-wrap items-center gap-2 sm:gap-3">
            <div
              role="group"
              aria-label={t.textSizeLabel}
              className="inline-flex items-center rounded-md border border-hairline surface-card overflow-hidden"
            >
              {SCALES.map((scale) => {
                const active = prefs.fontScale === scale.value;
                return (
                  <button
                    key={scale.value}
                    type="button"
                    aria-label={t[scale.ariaKey]}
                    aria-pressed={active}
                    onClick={() => onUpdatePrefs({ fontScale: scale.value })}
                    className={`px-2.5 py-1.5 min-h-[36px] min-w-[36px] text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                      active ? 'btn-civic-primary' : 'text-secondary-ink hover:bg-black/5'
                    }`}
                  >
                    {scale.label}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              aria-pressed={prefs.highContrast}
              onClick={() => onUpdatePrefs({ highContrast: !prefs.highContrast })}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[36px] rounded-md border text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                prefs.highContrast
                  ? 'btn-civic-primary border-transparent'
                  : 'surface-card border-hairline text-primary-ink hover:opacity-80'
              }`}
            >
              <Contrast className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>{t.highContrast}</span>
            </button>

            <button
              type="button"
              aria-pressed={prefs.readableSpacing}
              onClick={() => onUpdatePrefs({ readableSpacing: !prefs.readableSpacing })}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[36px] rounded-md border text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                prefs.readableSpacing
                  ? 'btn-civic-primary border-transparent'
                  : 'surface-card border-hairline text-primary-ink hover:opacity-80'
              }`}
            >
              <SlidersHorizontal className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>{t.readableSpacing}</span>
            </button>

            {savedCount > 0 && (
              <button
                type="button"
                onClick={onOpenSaved}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[36px] rounded-md border border-hairline surface-card text-xs font-semibold accent-text cursor-pointer whitespace-nowrap tabular-nums"
              >
                <Bookmark className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>
                  {t.savedServices} ({savedCount})
                </span>
              </button>
            )}
          </div>
        </div>

        {/* Mobile expandable accessibility tray */}
        {mobileToolsOpen && (
          <div
            id="mobile-display-controls"
            className="md:hidden mt-2 pt-2.5 pb-1 border-t border-hairline space-y-2.5"
          >
            <div className="flex items-center justify-between gap-3">
              <span className="text-xs font-medium text-secondary-ink">{t.textSizeLabel}</span>
              <div
                role="group"
                aria-label={t.textSizeLabel}
                className="inline-flex items-center rounded-lg border border-hairline surface-card overflow-hidden"
              >
                {SCALES.map((scale) => {
                  const active = prefs.fontScale === scale.value;
                  return (
                    <button
                      key={scale.value}
                      type="button"
                      aria-label={t[scale.ariaKey]}
                      aria-pressed={active}
                      onClick={() => onUpdatePrefs({ fontScale: scale.value })}
                      className={`px-3.5 py-2 min-h-[42px] min-w-[44px] text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                        active ? 'btn-civic-primary' : 'text-secondary-ink hover:bg-black/5'
                      }`}
                    >
                      {scale.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                aria-pressed={prefs.highContrast}
                onClick={() => onUpdatePrefs({ highContrast: !prefs.highContrast })}
                className={`inline-flex items-center justify-center gap-1.5 px-3 py-2 min-h-[44px] rounded-lg border text-xs font-semibold transition-colors cursor-pointer ${
                  prefs.highContrast
                    ? 'btn-civic-primary border-transparent'
                    : 'surface-card border-hairline text-primary-ink'
                }`}
              >
                <Contrast className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span className="truncate">{t.highContrast}</span>
              </button>

              <button
                type="button"
                aria-pressed={prefs.readableSpacing}
                onClick={() => onUpdatePrefs({ readableSpacing: !prefs.readableSpacing })}
                className={`inline-flex items-center justify-center gap-1.5 px-3 py-2 min-h-[44px] rounded-lg border text-xs font-semibold transition-colors cursor-pointer ${
                  prefs.readableSpacing
                    ? 'btn-civic-primary border-transparent'
                    : 'surface-card border-hairline text-primary-ink'
                }`}
              >
                <SlidersHorizontal className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span className="truncate">{t.readableSpacing}</span>
              </button>
            </div>

            <label className="flex items-center justify-between gap-3 px-3 py-2 min-h-[44px] rounded-lg surface-card border border-hairline text-xs font-medium text-primary-ink cursor-pointer">
              <span>{t.reducedMotion}</span>
              <input
                type="checkbox"
                checked={prefs.reducedMotion}
                onChange={(e) => onUpdatePrefs({ reducedMotion: e.target.checked })}
                className="w-5 h-5 accent-[var(--accent-primary)]"
              />
            </label>
          </div>
        )}
      </div>
    </section>
  );
}

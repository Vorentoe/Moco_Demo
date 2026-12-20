import { Bookmark, Contrast, Globe, SlidersHorizontal } from 'lucide-react';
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

const SCALES: { value: FontScale; label: string; aria: string }[] = [
  { value: 'normal', label: 'A', aria: 'Default text size' },
  { value: 'large', label: 'A+', aria: 'Large text size' },
  { value: 'xlarge', label: 'A++', aria: 'Extra large text size' },
];

export function AccessibilityStrip({
  t,
  prefs,
  savedCount,
  onUpdatePrefs,
  onOpenSaved,
}: AccessibilityStripProps) {
  return (
    <section
      aria-label={t.a11yLabel}
      className="no-print surface-subtle border-b border-hairline"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2.5 flex flex-wrap items-center justify-between gap-x-6 gap-y-2">
        {/* Language selector */}
        <div className="flex items-center gap-2 min-w-0">
          <Globe className="w-4 h-4 text-muted-ink shrink-0" aria-hidden="true" />
          <label htmlFor="portal-language" className="sr-only">
            {t.languageLabel}
          </label>
          <select
            id="portal-language"
            value={prefs.language}
            onChange={(e) => onUpdatePrefs({ language: e.target.value as LanguageCode })}
            className="surface-card border border-hairline rounded-md text-xs sm:text-sm font-medium text-primary-ink px-2.5 py-1.5 min-h-[36px] cursor-pointer"
          >
            {LANGUAGES.map((lang) => (
              <option key={lang.code} value={lang.code}>
                {lang.label}
              </option>
            ))}
          </select>
        </div>

        {/* Display & Accessibility controls */}
        <div className="flex flex-wrap items-center gap-2 sm:gap-3">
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
                  aria-label={scale.aria}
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
            className={`hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[36px] rounded-md border text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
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
    </section>
  );
}

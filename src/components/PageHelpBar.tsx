import { useEffect, useState } from 'react';
import { ArrowRight, Phone } from 'lucide-react';
import type { TranslationPack } from '../data/translations';
import type { LanguageCode } from '../types/county';
import { FeedbackForm } from './FeedbackForm';

interface PageHelpBarProps {
  pageKey: string;
  pageLabel: string;
  language: LanguageCode;
  t: TranslationPack;
  /** Left out on the MC311 page itself. */
  onOpenMC311?: () => void;
}

/** Points residents to 311 when a page did not help, and takes a note for the site team. */
export function PageHelpBar({ pageKey, pageLabel, language, t, onOpenMC311 }: PageHelpBarProps) {
  const [found, setFound] = useState<boolean | null>(null);

  useEffect(() => setFound(null), [pageKey]);

  return (
    <section
      aria-labelledby="page-help-question"
      className="no-print surface-subtle border-t border-b border-hairline"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <p id="page-help-question" className="text-base font-semibold text-primary-ink">
            {t.pageHelpQuestion}
          </p>
          <div className="flex items-center gap-2.5">
            {[true, false].map((answer) => (
              <button
                key={String(answer)}
                type="button"
                aria-pressed={found === answer}
                onClick={() => setFound(answer)}
                className={`${found === answer ? 'btn-civic-primary' : 'btn-civic-secondary'} min-h-[44px] px-5 py-2 rounded-lg text-base font-semibold cursor-pointer`}
              >
                {answer ? t.pageHelpYes : t.pageHelpNo}
              </button>
            ))}
          </div>
        </div>

        <div role="status">
          {found === true && (
            <p className="pt-3 text-base text-primary-ink">{t.pageHelpYesReply}</p>
          )}
          {found === false && (
            <p className="pt-3 text-base text-primary-ink leading-relaxed">{t.pageHelpNoReply}</p>
          )}
        </div>
        {found === false && (
          <div className="pt-3 flex flex-col sm:flex-row gap-3">
            <a
              href="tel:2407770311"
              className="btn-civic-primary min-h-[48px] px-5 py-2.5 rounded-lg text-base font-semibold inline-flex items-center justify-center gap-2 tabular-nums"
            >
              <Phone className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>240-777-0311</span>
            </a>
            {onOpenMC311 && (
              <button
                type="button"
                onClick={onOpenMC311}
                className="btn-civic-secondary min-h-[48px] px-5 py-2.5 rounded-lg text-base font-semibold inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <span>{t.pageHelpMc311}</span>
                <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
              </button>
            )}
          </div>
        )}
        {found === false && (
          <div className="mt-6 pt-5 border-t border-hairline">
            <FeedbackForm key={pageKey} pageKey={pageKey} pageLabel={pageLabel} language={language} t={t} />
          </div>
        )}
      </div>
    </section>
  );
}

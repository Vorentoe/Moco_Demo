import { useEffect } from 'react';
import { Accessibility, ExternalLink, FileText, ShieldCheck, X } from 'lucide-react';

export type CivicPolicyType = 'accessibility' | 'privacy' | 'mpia';

interface CivicPolicyModalProps {
  policy: CivicPolicyType | null;
  onClose: () => void;
  onOpenMC311: (topic?: string) => void;
  onNavigate: (hash: string) => void;
}

export function CivicPolicyModal({
  policy,
  onClose,
  onOpenMC311,
  onNavigate,
}: CivicPolicyModalProps) {
  useEffect(() => {
    if (!policy) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [policy, onClose]);

  if (!policy) return null;

  return (
    <div
      className="no-print fixed inset-0 z-50 flex items-end md:items-center justify-center bg-black/55 backdrop-blur-[2px] p-0 md:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="civic-policy-title"
      onClick={onClose}
    >
      <div
        className="sheet-enter w-full md:max-w-2xl max-h-[90vh] surface-card border border-hairline rounded-t-2xl md:rounded-xl overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sticky top-0 z-10 px-5 sm:px-6 py-3.5 surface-card border-b border-hairline flex items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-muted-ink">
            {policy === 'accessibility' && (
              <>
                <Accessibility className="w-4 h-4 accent-text" aria-hidden="true" />
                <span>ADA Title II &amp; Digital Accessibility</span>
              </>
            )}
            {policy === 'privacy' && (
              <>
                <ShieldCheck className="w-4 h-4 accent-text" aria-hidden="true" />
                <span>Privacy &amp; Resident Data Rights</span>
              </>
            )}
            {policy === 'mpia' && (
              <>
                <FileText className="w-4 h-4 accent-text" aria-hidden="true" />
                <span>Maryland Public Information Act (MPIA)</span>
              </>
            )}
          </div>
          <button
            type="button"
            aria-label="Close policy details"
            onClick={onClose}
            className="min-w-[40px] min-h-[40px] rounded-lg flex items-center justify-center text-secondary-ink hover:bg-black/5 cursor-pointer"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <div className="p-6 sm:p-8 space-y-5 text-sm sm:text-base text-secondary-ink leading-relaxed">
          {policy === 'accessibility' && (
            <>
              <h2
                id="civic-policy-title"
                className="font-display text-2xl sm:text-3xl font-semibold text-primary-ink"
              >
                Accessibility Statement
              </h2>
              <p>
                Montgomery County, Maryland is committed to ensuring equal access to county
                programs, digital services, documents, and public meetings for all residents under
                Title II of the Americans with Disabilities Act (ADA) and WCAG 2.2 Level AA
                guidelines.
              </p>
              <div className="surface-subtle border border-hairline rounded-xl p-4 space-y-2 text-sm">
                <p className="font-semibold text-primary-ink">Built-in portal accessibility tools</p>
                <ul className="list-disc pl-5 space-y-1">
                  <li>Full keyboard navigation, visible focus indicators, and skip-to-content links.</li>
                  <li>One-click text scaling, high-contrast theme, wide spacing, and reduced motion controls.</li>
                  <li>Mandatory plain-text summaries and alternative text descriptions for county PDFs and photos.</li>
                  <li>Interpretation in 150+ languages via MC311 and ASL/CART accommodations for public hearings.</li>
                </ul>
              </div>
              <p className="text-sm">
                Need a document in Braille, large print, audio, or another language? Call MC311 at{' '}
                <a href="tel:311" className="font-semibold accent-text underline underline-offset-4">
                  311
                </a>{' '}
                or{' '}
                <a
                  href="tel:2407770311"
                  className="font-semibold accent-text underline underline-offset-4"
                >
                  240-777-0311
                </a>{' '}
                (TTY:{' '}
                <a
                  href="tel:3012514850"
                  className="font-semibold accent-text underline underline-offset-4"
                >
                  301-251-4850
                </a>{' '}
                / Maryland Relay 711).
              </p>
              <div className="pt-2 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenMC311('ADA / ASL / Translation Accommodation');
                  }}
                  className="btn-civic-primary min-h-[42px] px-4 py-2 rounded-lg text-sm font-semibold cursor-pointer"
                >
                  Request an accommodation
                </button>
                <a
                  href="https://www.montgomerycountymd.gov/government/policies/accessibility"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-civic-secondary inline-flex items-center gap-1.5 min-h-[42px] px-4 py-2 rounded-lg text-sm font-semibold"
                >
                  <span>Full ADA policy on montgomerycountymd.gov</span>
                  <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                  <span className="sr-only"> (opens in a new tab)</span>
                </a>
              </div>
            </>
          )}

          {policy === 'privacy' && (
            <>
              <h2
                id="civic-policy-title"
                className="font-display text-2xl sm:text-3xl font-semibold text-primary-ink"
              >
                Privacy Policy &amp; Resident Rights
              </h2>
              <p>
                Montgomery County respects your privacy. This portal does not sell resident data or
                run third-party behavioral advertising trackers.
              </p>
              <div className="surface-subtle border border-hairline rounded-xl p-4 space-y-2 text-sm">
                <p className="font-semibold text-primary-ink">How information is handled here</p>
                <ul className="list-disc pl-5 space-y-1">
                  <li>
                    <strong>Display settings &amp; saved services:</strong> Stored locally in your
                    browser so your contrast, text size, language, and ZIP lookup preferences persist
                    between visits.
                  </li>
                  <li>
                    <strong>Ask County Guide:</strong> Do not enter Social Security numbers, bank
                    details, or passwords into the chat guide. Messages are used only to generate a
                    grounded response.
                  </li>
                  <li>
                    <strong>Page feedback:</strong> Notes you send from the bottom of a page, and any
                    contact details you add, are saved so the team that runs this site can review
                    them and reply. They are kept until the team deletes them.
                  </li>
                  <li>
                    <strong>Public records notice:</strong> Formal submissions to county agencies
                    may be subject to the Maryland Public Information Act (MPIA).
                  </li>
                </ul>
              </div>
              <div className="pt-2 flex flex-wrap items-center gap-3">
                <a
                  href="https://www.montgomerycountymd.gov/government/policies/privacy-policy"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-civic-primary inline-flex items-center gap-1.5 min-h-[42px] px-4 py-2 rounded-lg text-sm font-semibold"
                >
                  <span>Official County Privacy Policy</span>
                  <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                  <span className="sr-only"> (opens in a new tab)</span>
                </a>
                <a
                  href="https://codelibrary.amlegal.com/codes/montgomerycounty/latest/overview"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-civic-secondary inline-flex items-center gap-1.5 min-h-[42px] px-4 py-2 rounded-lg text-sm font-semibold"
                >
                  <span>Montgomery County Code</span>
                  <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                  <span className="sr-only"> (opens in a new tab)</span>
                </a>
              </div>
            </>
          )}

          {policy === 'mpia' && (
            <>
              <h2
                id="civic-policy-title"
                className="font-display text-2xl sm:text-3xl font-semibold text-primary-ink"
              >
                Public Records Requests (MPIA)
              </h2>
              <p>
                Under the Maryland Public Information Act (MPIA), residents have the right to inspect
                and request copies of public records held by Montgomery County departments and
                agencies.
              </p>
              <div className="surface-subtle border border-hairline rounded-xl p-4 space-y-2 text-sm">
                <p className="font-semibold text-primary-ink">Before you file a request</p>
                <ol className="list-decimal pl-5 space-y-1">
                  <li>
                    Check our searchable <strong>Documents &amp; PDFs</strong> library and{' '}
                    <strong>Open Budget &amp; Data</strong> hub first—many reports, permits, and
                    datasets are already published online for free.
                  </li>
                  <li>
                    Include specific date ranges, department names, and keywords to help staff locate
                    records faster and keep any duplication fees low (first two hours of search time
                    are free under Maryland law).
                  </li>
                  <li>
                    Agencies are normally expected to respond within 30 days. Some requests take longer.
                  </li>
                </ol>
              </div>
              <div className="pt-2 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenMC311('Maryland Public Information Act (MPIA) Records Request');
                  }}
                  className="btn-civic-primary min-h-[42px] px-4 py-2 rounded-lg text-sm font-semibold cursor-pointer"
                >
                  How to request records
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onNavigate('#search?type=document');
                  }}
                  className="btn-civic-secondary min-h-[42px] px-4 py-2 rounded-lg text-sm font-semibold cursor-pointer"
                >
                  Browse Documents &amp; PDFs
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

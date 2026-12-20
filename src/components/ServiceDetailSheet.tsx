import { useEffect } from 'react';
import { Bookmark, CheckCircle2, Clock, FileText, Phone, X } from 'lucide-react';
import type { CountyService } from '../types/county';

interface ServiceDetailSheetProps {
  service: CountyService | null;
  isSaved: boolean;
  onClose: () => void;
  onToggleSave: (id: string) => void;
  onStartMC311: (topic: string) => void;
  onOpenDepartment?: (departmentId: string) => void;
}

export function ServiceDetailSheet({
  service,
  isSaved,
  onClose,
  onToggleSave,
  onStartMC311,
  onOpenDepartment,
}: ServiceDetailSheetProps) {
  useEffect(() => {
    if (!service) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [service, onClose]);

  if (!service) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end md:items-center justify-center md:justify-end bg-black/55 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="service-sheet-title"
      onClick={onClose}
    >
      <div
        className="sheet-enter w-full md:w-[540px] max-h-[90vh] md:h-full md:max-h-full surface-card border-t md:border-t-0 md:border-l border-hairline rounded-t-2xl md:rounded-none flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Sheet Header */}
        <div className="px-5 sm:px-6 pt-3 pb-4 border-b border-hairline flex flex-col gap-2 shrink-0">
          <div className="w-10 h-1 rounded-full bg-[var(--border-strong)] mx-auto md:hidden" aria-hidden="true" />
          <div className="flex items-start justify-between gap-4">
            <div className="min-w-0">
              <p className="text-xs font-medium text-muted-ink">
                {service.categoryLabel}
                <span aria-hidden="true"> · </span>
                {onOpenDepartment ? (
                  <button
                    type="button"
                    onClick={() => {
                      const deptId = service.departmentId;
                      onClose();
                      onOpenDepartment(deptId);
                    }}
                    className="accent-text underline underline-offset-4 hover:opacity-80 cursor-pointer font-medium"
                  >
                    {service.departmentName}
                  </button>
                ) : (
                  <span>{service.departmentName}</span>
                )}
              </p>
              <h2
                id="service-sheet-title"
                className="mt-1 font-display text-2xl font-semibold text-primary-ink leading-snug"
              >
                {service.title}
              </h2>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close service details"
              className="min-w-[44px] min-h-[44px] -mr-2 rounded-lg flex items-center justify-center text-secondary-ink hover:bg-black/5 cursor-pointer shrink-0"
            >
              <X className="w-5 h-5" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto px-5 sm:px-6 py-6 space-y-6">
          <p className="text-base text-secondary-ink leading-relaxed">{service.summary}</p>

          <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4 py-4 border-y border-hairline">
            <div>
              <dt className="text-xs font-medium text-muted-ink flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Estimated time</span>
              </dt>
              <dd className="mt-1 text-sm font-semibold text-primary-ink">{service.estimatedTime}</dd>
            </div>
            <div>
              <dt className="text-xs font-medium text-muted-ink flex items-center gap-1.5">
                <FileText className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Fee</span>
              </dt>
              <dd className="mt-1 text-sm font-semibold text-primary-ink">{service.fee}</dd>
            </div>
          </dl>

          <div>
            <h3 className="text-base font-semibold text-primary-ink mb-3">How it works</h3>
            <ol className="space-y-3">
              {service.steps.map((step, index) => (
                <li key={index} className="flex items-start gap-3 text-sm text-secondary-ink leading-relaxed">
                  <span className="font-mono-tabular text-xs font-semibold w-6 h-6 rounded-md accent-soft-bg flex items-center justify-center shrink-0 mt-0.5">
                    {index + 1}
                  </span>
                  <span>{step}</span>
                </li>
              ))}
            </ol>
          </div>

          <div>
            <h3 className="text-base font-semibold text-primary-ink mb-2.5">What to have ready</h3>
            <ul className="space-y-2">
              {service.requiredDocs.map((doc) => (
                <li key={doc} className="flex items-start gap-2.5 text-sm text-secondary-ink">
                  <CheckCircle2 className="w-4 h-4 accent-text shrink-0 mt-0.5" aria-hidden="true" />
                  <span>{doc}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="surface-subtle border border-hairline rounded-xl p-4 space-y-1.5">
            <h3 className="text-sm font-semibold text-primary-ink flex items-center gap-2">
              <Phone className="w-4 h-4" aria-hidden="true" />
              <span>Need help by phone?</span>
            </h3>
            <p className="text-sm text-secondary-ink tabular-nums">
              Direct: <strong className="text-primary-ink">{service.phone}</strong>
              {service.tty && (
                <>
                  {' '}
                  · TTY: <strong className="text-primary-ink">{service.tty}</strong>
                </>
              )}
            </p>
            <p className="text-xs text-muted-ink">{service.hours} · 150+ languages supported via MC311</p>
          </div>
        </div>

        {/* Sheet Footer */}
        <div className="px-5 sm:px-6 py-4 border-t border-hairline surface-card flex flex-col sm:flex-row gap-3 shrink-0 pb-safe">
          <button
            type="button"
            onClick={() => {
              const topic = service.mc311Topic || service.title;
              onClose();
              onStartMC311(topic);
            }}
            className="btn-civic-primary flex-1 min-h-[48px] px-5 py-2.5 rounded-lg text-sm font-semibold cursor-pointer"
          >
            {service.actionLabel}
          </button>
          <button
            type="button"
            aria-pressed={isSaved}
            onClick={() => onToggleSave(service.id)}
            className="btn-civic-secondary min-h-[48px] px-4 py-2.5 rounded-lg text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap"
          >
            <Bookmark
              className="w-4 h-4"
              fill={isSaved ? 'currentColor' : 'none'}
              aria-hidden="true"
            />
            <span>{isSaved ? 'Saved' : 'Save service'}</span>
          </button>
        </div>
      </div>
    </div>
  );
}

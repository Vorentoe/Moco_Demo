import { useState } from 'react';
import { CloudLightning, X } from 'lucide-react';
import type { TranslationPack } from '../data/translations';
import { formatAlertTime } from '../services/useWeatherAlerts';
import type { LanguageCode, WeatherAlert } from '../types/county';

interface WeatherAlertBannerProps {
  t: TranslationPack;
  language: LanguageCode;
  alerts: WeatherAlert[];
  onOpenAlerts: () => void;
}

const MAX_SHOWN = 2;

export function WeatherAlertBanner({ t, language, alerts, onOpenAlerts }: WeatherAlertBannerProps) {
  const [dismissed, setDismissed] = useState<string[]>([]);

  // The two forecast zones often get the same alert separately.
  const current = alerts.filter(
    (a, i) =>
      !dismissed.includes(a.id) && alerts.findIndex((b) => b.event === a.event && b.endsAt === a.endsAt) === i,
  );
  const hidden = current.length - MAX_SHOWN;

  // The live region stays on the page so screen readers announce alerts that arrive later.
  return (
    <div aria-live={current.some((a) => a.urgent) ? 'assertive' : 'polite'}>
      {current.slice(0, MAX_SHOWN).map((alert, index) => (
        <div
          key={alert.id}
          className="border-b border-hairline"
          style={{ backgroundColor: alert.urgent ? 'var(--accent-alert-bg)' : 'var(--accent-gold-bg)' }}
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2.5 flex items-start justify-between gap-3">
            <div className="flex items-start gap-2.5 min-w-0">
              <CloudLightning
                className="w-5 h-5 shrink-0 mt-0.5"
                style={{ color: alert.urgent ? 'var(--accent-alert)' : 'var(--accent-gold)' }}
                aria-hidden="true"
              />
              <p className="text-base leading-snug text-primary-ink">
                <strong className="font-semibold" lang="en">
                  {alert.event}
                </strong>{' '}
                {(alert.startsAt ? t.weatherFromUntil : t.weatherUntil)
                  .replace('{start}', alert.startsAt ? formatAlertTime(alert.startsAt, language) : '')
                  .replace('{end}', formatAlertTime(alert.endsAt, language))}{' '}
                <button type="button" onClick={onOpenAlerts} className="underline font-semibold cursor-pointer">
                  {t.weatherDetails}
                </button>
                {hidden > 0 && index === MAX_SHOWN - 1 && (
                  <span className="block text-sm text-secondary-ink">
                    {t.weatherMore.replace('{count}', String(hidden))}
                  </span>
                )}
              </p>
            </div>
            <button
              type="button"
              aria-label={`${t.weatherDismiss}: ${alert.event}`}
              onClick={() =>
                setDismissed((prev) => [
                  ...prev,
                  ...alerts.filter((a) => a.event === alert.event && a.endsAt === alert.endsAt).map((a) => a.id),
                ])
              }
              className="min-w-[44px] min-h-[44px] -my-2 -mr-2 rounded-md flex items-center justify-center text-primary-ink hover:bg-black/10 cursor-pointer shrink-0"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}

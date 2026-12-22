import { ExternalLink } from 'lucide-react';
import { WEATHER_ALERTS_URL } from '../data/officialLinks';
import { alertTerm, type TranslationPack } from '../data/translations';
import { formatAlertTime, type WeatherAlertsState } from '../services/useWeatherAlerts';
import type { LanguageCode } from '../types/county';

interface WeatherAlertsSectionProps {
  t: TranslationPack;
  language: LanguageCode;
  weather: WeatherAlertsState;
}

export function WeatherAlertsSection({ t, language, weather }: WeatherAlertsSectionProps) {
  const { status, checkedAt, alerts } = weather;

  return (
    <section className="space-y-5" aria-labelledby="weather-alerts-heading">
      <h2 id="weather-alerts-heading" className="font-display text-2xl sm:text-3xl font-semibold text-primary-ink">
        {t.alertsWeatherHeading}
      </h2>

      {language !== 'en' && alerts.length > 0 && (
        <p className="text-base text-secondary-ink leading-relaxed max-w-[70ch]">{t.alertsWeatherEnglishNote}</p>
      )}

      {alerts.map((alert) => (
        <article
          key={alert.id}
          className="border border-hairline rounded-xl p-6 space-y-4"
          style={{ backgroundColor: alert.urgent ? 'var(--accent-alert-bg)' : 'var(--accent-gold-bg)' }}
        >
          <div>
            <h3 className="text-xl font-semibold text-primary-ink" lang="en">
              {alert.event}
            </h3>
            <p className="mt-1 text-base text-primary-ink">
              {alertTerm(t, alert.area)}
              {' · '}
              {(alert.startsAt ? t.alertsWeatherFromUntil : t.alertsWeatherUntil)
                .replace('{start}', alert.startsAt ? formatAlertTime(alert.startsAt, language) : '')
                .replace('{end}', formatAlertTime(alert.endsAt, language))}
            </p>
          </div>
          {alert.whatToDo.length > 0 && (
            <div className="space-y-2">
              <h4 className="text-base font-semibold text-primary-ink">{t.alertsWeatherWhatToDo}</h4>
              {alert.whatToDo.map((p) => (
                <p key={p} lang="en" className="text-base text-primary-ink leading-relaxed max-w-[70ch]">
                  {p}
                </p>
              ))}
            </div>
          )}
          {alert.details.length > 0 && (
            <details open={alert.whatToDo.length === 0}>
              <summary className="min-h-[44px] py-2.5 text-base font-semibold text-primary-ink cursor-pointer">
                {t.alertsWeatherFullDetails}
              </summary>
              <div className="space-y-2" lang="en">
                {alert.details.map((p) => (
                  <p key={p} className="text-base text-primary-ink leading-relaxed max-w-[70ch]">
                    {p}
                  </p>
                ))}
              </div>
            </details>
          )}
        </article>
      ))}

      <div aria-live="polite" className="text-base text-secondary-ink leading-relaxed">
        {status === 'loading' && <p>{t.alertsWeatherLoading}</p>}
        {status === 'error' && (
          <p className="text-primary-ink">{t.alertsWeatherError}</p>
        )}
        {status === 'ok' && alerts.length === 0 && <p>{t.alertsWeatherNone}</p>}
        {status === 'ok' && checkedAt && (
          <p>{t.alertsWeatherChecked.replace('{time}', formatAlertTime(checkedAt, language))}</p>
        )}
      </div>
      <a
        href={WEATHER_ALERTS_URL}
        target="_blank"
        rel="noopener noreferrer"
        className="min-h-[44px] text-sm font-semibold accent-text underline underline-offset-4 inline-flex items-center gap-2"
      >
        <span>{t.alertsWeatherLink}</span>
        <ExternalLink className="w-4 h-4" aria-hidden="true" />
        <span className="sr-only">{t.alertsNewTab}</span>
      </a>
    </section>
  );
}

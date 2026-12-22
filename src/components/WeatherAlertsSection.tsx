import { ExternalLink } from 'lucide-react';
import { WEATHER_ALERTS_URL } from '../data/officialLinks';
import { formatAlertTime, type WeatherAlertsState } from '../services/useWeatherAlerts';

export function WeatherAlertsSection({ weather }: { weather: WeatherAlertsState }) {
  const { status, checkedAt, alerts } = weather;

  return (
    <section className="space-y-5" aria-labelledby="weather-alerts-heading">
      <h2 id="weather-alerts-heading" className="font-display text-2xl sm:text-3xl font-semibold text-primary-ink">
        Weather alerts
      </h2>

      {alerts.map((alert) => (
        <article
          key={alert.id}
          className="border border-hairline rounded-xl p-6 space-y-4"
          style={{ backgroundColor: alert.urgent ? 'var(--accent-alert-bg)' : 'var(--accent-gold-bg)' }}
        >
          <div>
            <h3 className="text-xl font-semibold text-primary-ink">{alert.event}</h3>
            <p className="mt-1 text-base text-primary-ink">
              {alert.area}
              {' · '}
              {alert.startsAt
                ? `From ${formatAlertTime(alert.startsAt)} until ${formatAlertTime(alert.endsAt)}`
                : `Until ${formatAlertTime(alert.endsAt)}`}
            </p>
          </div>
          {alert.whatToDo.length > 0 && (
            <div className="space-y-2">
              <h4 className="text-base font-semibold text-primary-ink">What to do</h4>
              {alert.whatToDo.map((p) => (
                <p key={p} className="text-base text-primary-ink leading-relaxed max-w-[70ch]">
                  {p}
                </p>
              ))}
            </div>
          )}
          {alert.details.length > 0 && (
            <details open={alert.whatToDo.length === 0}>
              <summary className="min-h-[44px] py-2.5 text-base font-semibold text-primary-ink cursor-pointer">
                Full alert details
              </summary>
              <div className="space-y-2">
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
        {status === 'loading' && <p>Checking for weather alerts…</p>}
        {status === 'error' && (
          <p className="text-primary-ink">
            We can’t load current weather alerts right now. Check the National Weather Service. In an emergency, call 911.
          </p>
        )}
        {status === 'ok' && alerts.length === 0 && <p>No active weather alerts for Montgomery County.</p>}
        {status === 'ok' && checkedAt && (
          <p>From the National Weather Service. Last checked at {formatAlertTime(checkedAt)}.</p>
        )}
      </div>
      <a
        href={WEATHER_ALERTS_URL}
        target="_blank"
        rel="noopener noreferrer"
        className="min-h-[44px] text-sm font-semibold accent-text underline underline-offset-4 inline-flex items-center gap-2"
      >
        <span>See National Weather Service alerts and forecast</span>
        <ExternalLink className="w-4 h-4" aria-hidden="true" />
        <span className="sr-only">(opens in a new tab)</span>
      </a>
    </section>
  );
}

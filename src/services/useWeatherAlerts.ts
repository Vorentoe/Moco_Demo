import { useEffect, useState } from 'react';
import type { WeatherAlert, WeatherAlertsResponse } from '../types/county';

const POLL_MS = 2 * 60_000;
const RETRY_MS = 30_000;

export interface WeatherAlertsState {
  status: 'loading' | 'ok' | 'error';
  checkedAt: string | null;
  alerts: WeatherAlert[];
}

/** Keeps alerts current while the page is open, and checks again when a visitor returns to the tab. */
export function useWeatherAlerts(): WeatherAlertsState {
  const [state, setState] = useState<WeatherAlertsState>({ status: 'loading', checkedAt: null, alerts: [] });

  useEffect(() => {
    let stopped = false;
    let timer = 0;
    const check = async () => {
      window.clearTimeout(timer);
      let wait = POLL_MS;
      try {
        const res = await fetch('/api/weather-alerts');
        if (!res.ok) throw new Error(String(res.status));
        const body = (await res.json()) as WeatherAlertsResponse;
        if (!stopped) setState({ status: 'ok', ...body });
      } catch {
        wait = RETRY_MS;
        // Keep alerts that are still in effect, but stop claiming the list is current.
        if (!stopped) {
          setState((prev) => ({
            ...prev,
            status: 'error',
            alerts: prev.alerts.filter((a) => Date.parse(a.endsAt) > Date.now()),
          }));
        }
      }
      window.clearTimeout(timer);
      // Hidden tabs stop checking; returning to the tab checks right away.
      if (!stopped && document.visibilityState === 'visible') timer = window.setTimeout(check, wait);
    };
    const onVisible = () => {
      if (document.visibilityState === 'visible') void check();
    };
    void check();
    document.addEventListener('visibilitychange', onVisible);
    return () => {
      stopped = true;
      window.clearTimeout(timer);
      document.removeEventListener('visibilitychange', onVisible);
    };
  }, []);

  return state;
}

export function formatAlertTime(iso: string, language = 'en'): string {
  const day = (d: Date) => new Intl.DateTimeFormat('en-CA', { timeZone: 'America/New_York' }).format(d);
  const date = new Date(iso);
  // US Spanish writes 7:00 p. m., like the rest of the site; plain "es" gives 19:00.
  return new Intl.DateTimeFormat(language === 'es' ? 'es-US' : language, {
    ...(day(date) === day(new Date()) ? {} : { weekday: 'long' }),
    hour: 'numeric',
    minute: '2-digit',
    timeZone: 'America/New_York',
  }).format(date);
}

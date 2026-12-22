import { useEffect, useRef } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  Bell,
  CheckCircle2,
  ExternalLink,
  Phone,
  ShieldAlert,
  Zap,
} from 'lucide-react';
import type { CountyAlert, LanguageCode } from '../types/county';
import type { CMSHubMedia, CMSPageHeroOverride } from '../types/cms';
import { COUNTY_MEDIA_MAP, DEFAULT_HUB_MEDIA_CONFIGS, resolveMediaImageSrc } from '../lib/countyMedia';
import { AccessibleImage } from './AccessibleImage';
import { WixHeroEditButton } from './WixHeroEditButton';
import {
  ALERT_MONTGOMERY_TRANSLATIONS_URL,
  ALERT_MONTGOMERY_URL,
  COUNTY_HOLIDAY_SOURCES,
} from '../data/officialLinks';
import { alertTerm, type TranslationPack } from '../data/translations';
import { countyToday } from '../utils/collectionSlide';
import { plannedServices } from '../utils/serviceStatus';
import { WeatherAlertsSection } from './WeatherAlertsSection';
import type { WeatherAlertsState } from '../services/useWeatherAlerts';

const STOCK_CAPTION = DEFAULT_HUB_MEDIA_CONFIGS.find((hub) => hub.id === 'alerts')?.caption;

interface AlertsStatusPageProps {
  t: TranslationPack;
  language: LanguageCode;
  alerts: CountyAlert[];
  weather: WeatherAlertsState;
  hubMedia?: CMSHubMedia;
  heroOverride?: CMSPageHeroOverride;
  visualEditMode?: boolean;
  onEditHero?: () => void;
  onGoHome: () => void;
  onNavigate: (hash: string) => void;
  onOpenDepartment: (id: string) => void;
  onOpenMC311: (topic?: string) => void;
}

export function AlertsStatusPage({
  t,
  language,
  alerts,
  weather,
  hubMedia,
  heroOverride,
  visualEditMode = false,
  onEditHero,
  onGoHome,
  onNavigate,
  onOpenDepartment,
  onOpenMC311,
}: AlertsStatusPageProps) {
  const headingRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
    headingRef.current?.focus();
    try {
      // An earlier version saved the resident's email or phone number here.
      window.localStorage.removeItem('moco_alert_pref_v1');
    } catch {
      // Storage may be blocked
    }
  }, []);

  const hasAdvisory = alerts.some((a) => a.level === 'Advisory');

  const services = plannedServices(countyToday(), t, language);

  // Text that staff wrote in the content studio exists only in English.
  const customKicker = heroOverride?.kicker?.trim();
  const customTitle = heroOverride?.title?.trim();
  const customSubtitle = heroOverride?.subtitle?.trim();
  const stockAlt = COUNTY_MEDIA_MAP.heroCivic.defaultAlt;
  const customAlt = hubMedia?.imageAlt && hubMedia.imageAlt !== stockAlt ? hubMedia.imageAlt : undefined;
  const showStaffCaption = hubMedia?.caption && (language === 'en' || hubMedia.caption !== STOCK_CAPTION);

  return (
    <div className="surface-canvas">
      {/* Header Band */}
      <section
        className={`surface-card border-b border-hairline ${
          visualEditMode ? 'ring-2 ring-inset ring-sky-500/70' : ''
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-10 lg:pt-8 lg:pb-12">
          {visualEditMode && (
            <WixHeroEditButton onClick={onEditHero} label="Edit Alerts & Status hero" />
          )}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <nav
              aria-label={t.alertsBreadcrumb}
              className="flex items-center gap-2 text-xs sm:text-sm text-muted-ink"
            >
              <button
                type="button"
                onClick={onGoHome}
                className="hover:text-primary-ink underline-offset-4 hover:underline cursor-pointer min-h-[36px] inline-flex items-center"
              >
                {t.mobileHome}
              </button>
              <span aria-hidden="true">/</span>
              <span className="text-primary-ink font-medium">{t.alertsTitle}</span>
            </nav>
            <button
              type="button"
              onClick={onGoHome}
              className="inline-flex items-center gap-2 text-sm font-semibold accent-text hover:underline underline-offset-4 min-h-[36px] cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              <span>{t.alertsBackHome}</span>
            </button>
          </div>

          <div className="mt-5 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
            <div className="lg:col-span-7 flex flex-col justify-center space-y-3">
              <p className="text-xs font-semibold uppercase tracking-wide accent-text inline-flex items-center gap-1.5">
                <Bell className="w-3.5 h-3.5" aria-hidden="true" />
                <span lang={customKicker && 'en'}>{customKicker || 'Alert Montgomery · OEMHS'}</span>
              </p>
              <h1
                ref={headingRef}
                tabIndex={-1}
                lang={customTitle && 'en'}
                className="font-display text-3xl sm:text-4xl lg:text-[2.75rem] font-semibold text-primary-ink leading-[1.12] tracking-tight focus:outline-none"
              >
                {customTitle || t.alertsTitle}
              </h1>
              <p
                lang={customSubtitle && 'en'}
                className="text-base sm:text-lg text-secondary-ink leading-relaxed max-w-[60ch]"
              >
                {customSubtitle || t.alertsSubtitle}
              </p>
            </div>

            <figure className="lg:col-span-5 flex flex-col">
              <div
                lang={customAlt && 'en'}
                className="relative flex-1 min-h-[220px] sm:min-h-[250px] rounded-xl overflow-hidden border border-hairline"
              >
                <AccessibleImage
                  src={resolveMediaImageSrc({
                    imageKey: hubMedia?.imageKey,
                    imageUrl: hubMedia?.imageUrl,
                    fallbackKey: 'heroCivic',
                  })}
                  alt={customAlt || t.alertsHeroAlt}
                  className="w-full h-full object-cover"
                  fallbackLabel={t.alertsHeroFallback}
                />
              </div>
              <figcaption
                lang={showStaffCaption ? 'en' : undefined}
                className="mt-2 text-xs text-muted-ink leading-snug"
              >
                {showStaffCaption ? hubMedia?.caption : t.alertsHeroCaption}
              </figcaption>
            </figure>
          </div>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16 space-y-12">
        <WeatherAlertsSection t={t} language={language} weather={weather} />

        {/* County Operating Status Grid */}
        <section className="space-y-5">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <h2 className="font-display text-2xl sm:text-3xl font-semibold text-primary-ink">
              {t.alertsScheduleHeading}
            </h2>
            <button
              type="button"
              onClick={() => onOpenDepartment('oemhs')}
              className="text-sm font-semibold accent-text underline underline-offset-4 cursor-pointer min-h-[36px]"
            >
              {t.alertsOemhs}
            </button>
          </div>

          <p className="text-base text-secondary-ink leading-relaxed max-w-[70ch]">
            {hasAdvisory ? t.alertsScheduleAdvisory : t.alertsScheduleConfirm}
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {services.map((item) => (
              <div
                key={item.service}
                className="surface-card border border-hairline rounded-xl p-5 flex flex-col justify-between gap-3"
              >
                <div className="space-y-2">
                  <h3 className="text-base font-semibold text-secondary-ink">{item.service}</h3>
                  <p className="text-lg font-semibold text-primary-ink">{item.today}</p>
                  {item.upcoming.length > 0 && (
                    <div>
                      <p className="text-sm font-semibold text-primary-ink">{t.alertsComingUp}</p>
                      <ul className="mt-1 space-y-1 text-base text-primary-ink">
                        {item.upcoming.map((change) => (
                          <li key={change}>{change}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                  <p className="text-sm text-secondary-ink leading-relaxed">{item.detail}</p>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigate(item.route)}
                  className="text-sm font-semibold accent-text underline underline-offset-4 self-start cursor-pointer min-h-[44px]"
                >
                  {t.alertsViewDetails}{' '}
                  <span className="sr-only">{t.alertsDetailsFor.replace('{service}', item.service)}</span>
                </button>
              </div>
            ))}
          </div>

          <p className="text-sm text-secondary-ink">
            {t.alertsHolidaySources}{' '}
            {COUNTY_HOLIDAY_SOURCES.map((source, i) => (
              <span key={source.url}>
                {i > 0 && ', '}
                <a
                  href={source.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-semibold accent-text underline underline-offset-4"
                >
                  {alertTerm(t, source.label)} <span className="sr-only">{t.alertsNewTab}</span>
                </a>
              </span>
            ))}
          </p>
        </section>

        {/* Active CMS Notices & Advisories */}
        <section className="space-y-5">
          <h2 className="font-display text-2xl sm:text-3xl font-semibold text-primary-ink">
            {t.alertsNoticesHeading.replace('{count}', String(alerts.length))}
          </h2>

          {language !== 'en' && alerts.length > 0 && (
            <p className="text-base text-secondary-ink leading-relaxed">{t.alertsNoticesEnglishNote}</p>
          )}

          {alerts.length === 0 ? (
            <div className="surface-card border border-hairline rounded-xl p-6 text-sm text-secondary-ink flex items-center gap-3">
              <CheckCircle2 className="w-5 h-5 accent-text shrink-0" aria-hidden="true" />
              <span>{t.alertsNoticesNone}</span>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {alerts.map((alert) => (
                <article
                  key={alert.id}
                  className="surface-card border border-hairline rounded-xl p-6 flex flex-col justify-between gap-4"
                >
                  <div className="space-y-2">
                    <p className="text-xs font-semibold uppercase tracking-wide accent-text inline-flex items-center gap-1.5">
                      <AlertTriangle className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>
                        {alert.level === 'Advisory' ? t.alertsLevelAdvisory : t.alertsLevelNotice} ·{' '}
                        <span lang="en">{alert.effectiveDate}</span>
                      </span>
                    </p>
                    <h3 lang="en" className="text-lg font-semibold text-primary-ink leading-snug">
                      {alert.title}
                    </h3>
                    <p lang="en" className="text-sm text-secondary-ink leading-relaxed">
                      {alert.detail}
                    </p>
                  </div>
                  <div className="pt-3 border-t border-hairline">
                    <button
                      type="button"
                      lang="en"
                      onClick={() => onNavigate(alert.targetSection)}
                      className="text-sm font-semibold accent-text underline underline-offset-4 cursor-pointer min-h-[36px]"
                    >
                      {alert.actionText}
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        {/* Alert Montgomery sign-up, on the county site */}
        <section className="surface-card border border-hairline rounded-xl p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-center">
          <div className="lg:col-span-7 space-y-2.5">
            <h2 className="font-display text-2xl sm:text-3xl font-semibold text-primary-ink tracking-tight">
              {t.alertsSignupHeading}
            </h2>
            <p className="text-base text-secondary-ink leading-relaxed">{t.alertsSignupText}</p>
          </div>
          <div className="lg:col-span-5 space-y-3">
            <a
              href={ALERT_MONTGOMERY_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-civic-primary w-full min-h-[48px] px-5 py-2.5 rounded-lg text-base font-semibold inline-flex items-center justify-center gap-2 text-center"
            >
              <span>{t.alertsSignupAction}</span>
              <ExternalLink className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span className="sr-only">{t.alertsNewTab}</span>
            </a>
            <p className="text-sm text-secondary-ink">{t.alertsSignupHelp}</p>
            <a
              href={ALERT_MONTGOMERY_TRANSLATIONS_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[44px] text-sm font-semibold accent-text underline underline-offset-4 inline-flex items-center gap-2"
            >
              <span>{t.alertsSignupTranslations}</span>
              <ExternalLink className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span className="sr-only">{t.alertsNewTab}</span>
            </a>
          </div>
        </section>

        {/* Emergency Hotlines & Utility Outages */}
        <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="surface-card border border-hairline rounded-xl p-6 space-y-4">
            <h2 className="font-display text-xl font-semibold text-primary-ink flex items-center gap-2">
              <ShieldAlert className="w-5 h-5 accent-text" aria-hidden="true" />
              <span>{t.alertsNumbersHeading}</span>
            </h2>
            <ul className="divide-y divide-[var(--border-hairline)] text-sm">
              {[
                { label: t.alertsNumber911, num: '911', tel: '911' },
                { label: t.alertsNumberPolice, num: '301-279-8000', tel: '3012798000' },
                { label: t.alertsNumberCrisis, num: '240-777-4000', tel: '2407774000' },
                { label: t.alertsNumber988, num: '988', tel: '988' },
                { label: t.alertsNumberMc311, num: '311 / 240-777-0311', tel: '2407770311' },
              ].map((row) => (
                <li key={row.label} className="py-3 flex flex-wrap items-center justify-between gap-2">
                  <span className="text-secondary-ink">{row.label}</span>
                  <a
                    href={`tel:${row.tel}`}
                    className="font-semibold accent-text underline underline-offset-4 tabular-nums inline-flex items-center gap-1"
                  >
                    <Phone className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{row.num}</span>
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div className="surface-card border border-hairline rounded-xl p-6 space-y-4">
            <h2 className="font-display text-xl font-semibold text-primary-ink flex items-center gap-2">
              <Zap className="w-5 h-5 accent-text" aria-hidden="true" />
              <span>{t.alertsUtilitiesHeading}</span>
            </h2>
            <ul className="divide-y divide-[var(--border-hairline)] text-sm">
              {[
                { label: t.alertsUtilityPepco, num: '1-877-737-2662', tel: '18777372662' },
                { label: t.alertsUtilityBge, num: '1-877-778-2222', tel: '18777782222' },
                { label: 'Potomac Edison (FirstEnergy)', num: '1-888-544-4877', tel: '18885444877' },
                { label: t.alertsUtilityWssc, num: '301-206-4002', tel: '3012064002' },
                { label: t.alertsUtilityGas, num: '1-844-927-4427', tel: '18449274427' },
              ].map((row) => (
                <li key={row.label} className="py-3 flex flex-wrap items-center justify-between gap-2">
                  <span className="text-secondary-ink">{row.label}</span>
                  <a
                    href={`tel:${row.tel}`}
                    className="font-semibold accent-text underline underline-offset-4 tabular-nums"
                  >
                    {row.num}
                  </a>
                </li>
              ))}
            </ul>
            <div className="pt-2">
              <button
                type="button"
                onClick={() => onOpenMC311('Downed Tree, Flooding, or Blocked County Road')}
                className="btn-civic-secondary min-h-[42px] px-4 py-2 rounded-lg text-sm font-semibold cursor-pointer"
              >
                {t.alertsReportStorm}
              </button>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}

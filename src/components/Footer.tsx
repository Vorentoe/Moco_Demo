import { ArrowUp, ExternalLink, Phone } from 'lucide-react';
import mocoOfficialSeal from '../assets/images/moco-official-apple-icon.png';
import type { TranslationPack } from '../data/translations';
import type { CivicPolicyType } from './CivicPolicyModal';
import { routeToPath } from '../lib/routes';
import { oldSiteUrl } from '../data/oldSiteLinks';

interface FooterProps {
  t: TranslationPack;
  onNavigate: (hash: string) => void;
  onOpenMC311: (topic?: string) => void;
  onOpenDepartment: (id: string) => void;
  onOpenPolicy: (policy: CivicPolicyType) => void;
}

const COUNTY_SOCIAL_LINKS = [
  {
    name: 'Facebook',
    href: 'https://www.facebook.com/MontgomeryCountyInfo',
    path: 'M13.5 21v-8.2h2.8l.4-3.2h-3.2V7.6c0-.9.3-1.6 1.6-1.6h1.7V3.1c-.3 0-1.3-.1-2.5-.1-2.5 0-4.1 1.5-4.1 4.2v2.4H7.5v3.2h2.7V21h3.3z',
  },
  {
    name: 'X',
    href: 'https://x.com/MontgomeryCoMD',
    path: 'M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z',
  },
  {
    name: 'Instagram',
    href: 'https://www.instagram.com/montgomerycomd',
    path: 'M7.75 2h8.5A5.75 5.75 0 0 1 22 7.75v8.5A5.75 5.75 0 0 1 16.25 22h-8.5A5.75 5.75 0 0 1 2 16.25v-8.5A5.75 5.75 0 0 1 7.75 2Zm0 2A3.75 3.75 0 0 0 4 7.75v8.5A3.75 3.75 0 0 0 7.75 20h8.5A3.75 3.75 0 0 0 20 16.25v-8.5A3.75 3.75 0 0 0 16.25 4h-8.5Zm9.5 1.5a1.25 1.25 0 1 1 0 2.5 1.25 1.25 0 0 1 0-2.5ZM12 7a5 5 0 1 1 0 10 5 5 0 0 1 0-10Zm0 2a3 3 0 1 0 0 6 3 3 0 0 0 0-6Z',
  },
  {
    name: 'YouTube',
    href: 'https://www.youtube.com/user/MontgomeryCountyMD',
    path: 'M21.58 7.19a2.75 2.75 0 0 0-1.94-1.95C17.93 4.75 12 4.75 12 4.75s-5.93 0-7.64.49a2.75 2.75 0 0 0-1.94 1.95C2 8.9 2 12 2 12s0 3.1.42 4.81a2.75 2.75 0 0 0 1.94 1.95c1.71.49 7.64.49 7.64.49s5.93 0 7.64-.49a2.75 2.75 0 0 0 1.94-1.95C22 15.1 22 12 22 12s0-3.1-.42-4.81ZM10 15.25v-6.5L15.5 12 10 15.25Z',
  },
  {
    name: 'LinkedIn',
    href: 'https://www.linkedin.com/company/montgomery-county-government',
    path: 'M6.94 8.5H3.56V19.5H6.94V8.5ZM5.25 3.5C4.14 3.5 3.25 4.39 3.25 5.5C3.25 6.6 4.14 7.5 5.25 7.5C6.35 7.5 7.25 6.6 7.25 5.5C7.25 4.39 6.35 3.5 5.25 3.5ZM20.44 13.02C20.44 9.88 18.76 8.22 16.16 8.22C14.37 8.22 13.48 9.2 13.02 9.93V8.5H9.65C9.7 9.45 9.65 19.5 9.65 19.5H13.02V13.36C13.02 13.02 13.05 12.69 13.15 12.45C13.42 11.78 14.03 11.09 15.07 11.09C16.41 11.09 17.06 12.11 17.06 13.6V19.5H20.44V13.02Z',
  },
];

export function Footer({
  t,
  onNavigate,
  onOpenMC311,
  onOpenDepartment,
  onOpenPolicy,
}: FooterProps) {
  const linkClass =
    'inline-flex items-center gap-1.5 min-h-[32px] hover:text-primary-ink hover:underline underline-offset-4 cursor-pointer text-left';

  const [disclaimerStart, disclaimerEnd] = t.footerDisclaimer.split('{site}');

  const handleBackToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="surface-card pt-12 pb-24 md:pb-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-8 pb-10 max-sm:[&>:first-child]:col-span-2 max-sm:[&>:last-child]:col-span-2 border-b border-hairline">
          {/* Column 1: County Identity, Direct Contacts & Official Socials */}
          <div className="sm:col-span-2 lg:col-span-1 space-y-4">
            <div className="flex items-center gap-2.5">
              <span className="w-9 h-9 rounded-full bg-white overflow-hidden shrink-0 inline-flex items-center justify-center">
                <img
                  src={mocoOfficialSeal}
                  alt=""
                  aria-hidden="true"
                  className="w-full h-full object-contain scale-[1.18]"
                />
              </span>
              <div className="leading-tight">
                <p className="font-display text-lg font-semibold text-primary-ink">
                  Montgomery County
                </p>
                <p className="text-xs font-medium text-secondary-ink">
                  Maryland · {t.footerConcept}
                </p>
              </div>
            </div>

            <address className="not-italic text-sm text-secondary-ink leading-relaxed space-y-1.5">
              <p>{t.footerAddress}</p>
              <p className="tabular-nums flex flex-wrap items-center gap-x-2 gap-y-1">
                <span className="inline-flex items-center gap-1 font-medium text-primary-ink">
                  <Phone className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>MC311:</span>
                </span>
                <a href="tel:311" className="font-semibold accent-text hover:underline underline-offset-4">
                  311
                </a>
                <span aria-hidden="true">·</span>
                <a
                  href="tel:2407770311"
                  className="font-semibold accent-text hover:underline underline-offset-4"
                >
                  240-777-0311
                </a>
              </p>
              <p className="tabular-nums">
                TTY:{' '}
                <a
                  href="tel:3012514850"
                  className="hover:text-primary-ink underline underline-offset-4"
                >
                  301-251-4850
                </a>
              </p>
            </address>

            <p className="text-xs text-muted-ink">{t.footerLanguagesNote}</p>

            {/* Official County Social Channels */}
            <div className="pt-1 space-y-2">
              <p className="text-xs font-semibold uppercase tracking-wide text-muted-ink">
                {t.footerFollowCounty}
              </p>
              <div className="flex flex-wrap items-center gap-2">
                {COUNTY_SOCIAL_LINKS.map((social) => (
                  <a
                    key={social.name}
                    href={social.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`${t.footerSocialLabel.replace('{name}', social.name)} ${t.alertsNewTab}`}
                    className="w-10 h-10 rounded-lg surface-subtle border border-hairline inline-flex items-center justify-center text-secondary-ink hover:text-primary-ink hover:border-[var(--border-strong)] transition-colors"
                  >
                    <svg
                      className="w-4 h-4"
                      viewBox="0 0 24 24"
                      fill="currentColor"
                      aria-hidden="true"
                    >
                      <path d={social.path} />
                    </svg>
                  </a>
                ))}
              </div>
            </div>
          </div>

          {/* Column 2: Popular Hubs */}
          <nav aria-label={t.footerPopularHubs}>
            <h3 className="text-sm font-semibold text-primary-ink mb-3">{t.footerPopularHubs}</h3>
            <ul className="space-y-1.5 text-sm text-secondary-ink">
              <li>
                <a
                  href={routeToPath('#services')}
                  onClick={(e) => {
                    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
                    e.preventDefault();
                    onNavigate('#services');
                  }}
                  className={linkClass}
                >
                  {t.navServices}
                </a>
              </li>
              <li>
                <a
                  href={routeToPath('#hhs')}
                  onClick={(e) => {
                    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
                    e.preventDefault();
                    onNavigate('#hhs');
                  }}
                  className={linkClass}
                >
                  {t.hubHhsTitle}
                </a>
              </li>
              <li>
                <a
                  href={routeToPath('#housing')}
                  onClick={(e) => {
                    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
                    e.preventDefault();
                    onNavigate('#housing');
                  }}
                  className={linkClass}
                >
                  {t.hubHousingTitle}
                </a>
              </li>
              <li>
                <a
                  href={routeToPath('#business')}
                  onClick={(e) => {
                    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
                    e.preventDefault();
                    onNavigate('#business');
                  }}
                  className={linkClass}
                >
                  {t.hubBusinessTitle}
                </a>
              </li>
              <li>
                <a
                  href={routeToPath('#transit')}
                  onClick={(e) => {
                    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
                    e.preventDefault();
                    onNavigate('#transit');
                  }}
                  className={linkClass}
                >
                  {t.hubTransitTitle}
                </a>
              </li>
              <li>
                <a
                  href={routeToPath('#parks-rec')}
                  onClick={(e) => {
                    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
                    e.preventDefault();
                    onNavigate('#parks-rec');
                  }}
                  className={linkClass}
                >
                  {t.hubParksTitle}
                </a>
              </li>
              <li>
                <a
                  href={routeToPath('#schedule')}
                  onClick={(e) => {
                    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
                    e.preventDefault();
                    onNavigate('#schedule');
                  }}
                  className={linkClass}
                >
                  {t.footerTrashSchedule}
                </a>
              </li>
              <li>
                <a
                  href={routeToPath('#mc311')}
                  onClick={(e) => {
                    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
                    e.preventDefault();
                    onOpenMC311();
                  }}
                  className={linkClass}
                >
                  {t.footerMc311Center}
                </a>
              </li>
              <li>
                <a
                  href={routeToPath('#business')}
                  onClick={(e) => {
                    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
                    e.preventDefault();
                    onNavigate('#business');
                  }}
                  className={linkClass}
                >
                  {t.footerCareers}
                </a>
              </li>
            </ul>
          </nav>

          {/* Column 3: Government & Resources */}
          <nav aria-label={t.footerGovernment}>
            <h3 className="text-sm font-semibold text-primary-ink mb-3">{t.footerGovernment}</h3>
            <ul className="space-y-1.5 text-sm text-secondary-ink">
              <li>
                <a
                  href={routeToPath('#government-hub')}
                  onClick={(e) => {
                    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
                    e.preventDefault();
                    onNavigate('#government-hub');
                  }}
                  className={linkClass}
                >
                  {t.hubGovTitle}
                </a>
              </li>
              <li>
                <a
                  href={routeToPath('#voting')}
                  onClick={(e) => {
                    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
                    e.preventDefault();
                    onNavigate('#voting');
                  }}
                  className={linkClass}
                >
                  {t.hubVotingTitle}
                </a>
              </li>
              <li>
                <a
                  href={routeToPath('#departments')}
                  onClick={(e) => {
                    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
                    e.preventDefault();
                    onNavigate('#departments');
                  }}
                  className={linkClass}
                >
                  {t.footerAllDepartments}
                </a>
              </li>
              <li>
                <a
                  href={routeToPath('#search')}
                  onClick={(e) => {
                    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
                    e.preventDefault();
                    onNavigate('#search');
                  }}
                  className={linkClass}
                >
                  {t.footerFullSearch}
                </a>
              </li>
              <li>
                <a
                  href={routeToPath('#search?type=document')}
                  onClick={(e) => {
                    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
                    e.preventDefault();
                    onNavigate('#search?type=document');
                  }}
                  className={linkClass}
                >
                  {t.footerDocuments}
                </a>
              </li>
              <li>
                <a
                  href={routeToPath('#news-events')}
                  onClick={(e) => {
                    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
                    e.preventDefault();
                    onNavigate('#news-events');
                  }}
                  className={linkClass}
                >
                  {t.navNews}
                </a>
              </li>
              <li>
                <a
                  href={routeToPath('#alerts')}
                  onClick={(e) => {
                    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
                    e.preventDefault();
                    onNavigate('#alerts');
                  }}
                  className={linkClass}
                >
                  {t.footerAlertSignup}
                </a>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onOpenDepartment('regional-centers')}
                  className={linkClass}
                >
                  {t.footerRegionalCenters}
                </button>
              </li>
              <li>
                <a
                  href={routeToPath('#government-hub')}
                  onClick={(e) => {
                    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
                    e.preventDefault();
                    onNavigate('#government-hub');
                  }}
                  className={linkClass}
                >
                  {t.footerOpenData}
                </a>
              </li>
              <li>
                <a
                  href="https://mcgov-gis.maps.arcgis.com/apps/instant/lookup/index.html?appid=b57d3f11b2b847c5a7342e73f5079e98"
                  target="_blank"
                  rel="noopener noreferrer"
                  className={linkClass}
                >
                  <span>{t.footerFindCouncilmember}</span>
                  <ExternalLink className="w-3.5 h-3.5 shrink-0 opacity-75" aria-hidden="true" />
                  <span className="sr-only"> {t.alertsNewTab}</span>
                </a>
              </li>
            </ul>
          </nav>

          {/* Column 4: Safety & Policies */}
          <nav aria-label={t.footerSafetyPolicies}>
            <h3 className="text-sm font-semibold text-primary-ink mb-3">
              {t.footerSafetyPolicies}
            </h3>
            <ul className="space-y-1.5 text-sm text-secondary-ink tabular-nums">
              <li>
                <a href="tel:911" className={linkClass}>
                  <span>
                    {t.footerEmergency}: <strong className="text-primary-ink">911</strong>
                  </span>
                </a>
              </li>
              <li>
                <a href="tel:3012798000" className={linkClass}>
                  <span>{t.footerPoliceNonEmergency}: 301-279-8000</span>
                </a>
              </li>
              <li>
                <a href="tel:2407774000" className={linkClass}>
                  <span>{t.footerCrisisCenter}: 240-777-4000</span>
                </a>
              </li>
              <li>
                <a href="tel:988" className={linkClass}>
                  <span>
                    {t.alertsNumber988}: <strong className="text-primary-ink">988</strong>
                  </span>
                </a>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onOpenDepartment('oig')}
                  className={linkClass}
                >
                  {t.footerOigHotline}: 240-777-7644
                </button>
              </li>
              <li className="pt-2 mt-2 border-t border-hairline">
                <button
                  type="button"
                  onClick={() => onOpenMC311('ADA / ASL / Translation Accommodation')}
                  className={linkClass}
                >
                  {t.requestAccommodation}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onOpenPolicy('accessibility')}
                  className={linkClass}
                >
                  {t.footerAccessibilityStatement}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onOpenPolicy('privacy')}
                  className={linkClass}
                >
                  {t.footerPrivacyPolicy}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onOpenPolicy('mpia')}
                  className={linkClass}
                >
                  {t.footerPublicRecords}
                </button>
              </li>
            </ul>
          </nav>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-muted-ink">
          <div className="space-y-1.5 max-w-2xl">
            <p className="text-primary-ink font-medium">
              {disclaimerStart}
              <a
                href={oldSiteUrl('home')}
                target="_blank"
                rel="noopener noreferrer"
                className="accent-text underline underline-offset-4 font-semibold"
              >
                montgomerycountymd.gov
              </a>
              {disclaimerEnd}
            </p>
            <p>
              {t.footerNote} · <span lang="en">WCAG 2.2 AA design system concept</span>
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 sm:gap-4">
            <a
              href={routeToPath('#staff-cms')}
              onClick={(e) => {
                if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
                e.preventDefault();
                onNavigate('#staff-cms');
              }}
              className="inline-flex items-center min-h-[36px] font-semibold text-secondary-ink hover:text-primary-ink underline underline-offset-4"
            >
              {t.footerStaffCms}
            </a>
            <button
              type="button"
              onClick={handleBackToTop}
              className="btn-civic-secondary inline-flex items-center gap-1.5 min-h-[38px] px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer"
            >
              <ArrowUp className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{t.footerBackToTop}</span>
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}

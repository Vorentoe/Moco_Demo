import type { TranslationPack } from '../data/translations';

interface FooterProps {
  t: TranslationPack;
  onNavigate: (hash: string) => void;
  onOpenMC311: (topic?: string) => void;
}

export function Footer({ t, onNavigate, onOpenMC311 }: FooterProps) {
  return (
    <footer className="surface-card pt-12 pb-24 md:pb-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 pb-10 border-b border-hairline">
          <div className="sm:col-span-2 lg:col-span-1">
            <p className="font-display text-lg font-semibold text-primary-ink">
              Montgomery County
            </p>
            <p className="mt-2 text-sm text-secondary-ink leading-relaxed">{t.footerAddress}</p>
            <p className="mt-2 text-sm text-secondary-ink tabular-nums">
              MC311: 311 · 240-777-0311
              <br />
              TTY: 301-251-4850
            </p>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-primary-ink mb-3">Quick Links</h3>
            <ul className="space-y-2 text-sm text-secondary-ink">
              <li>
                <a
                  href="#services"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate('#services');
                  }}
                  className="hover:text-primary-ink hover:underline underline-offset-4"
                >
                  {t.navServices}
                </a>
              </li>
              <li>
                <a
                  href="#schedule"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate('#schedule');
                  }}
                  className="hover:text-primary-ink hover:underline underline-offset-4"
                >
                  Trash &amp; Recycling Schedule
                </a>
              </li>
              <li>
                <a
                  href="#departments"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate('#departments');
                  }}
                  className="hover:text-primary-ink hover:underline underline-offset-4"
                >
                  {t.navDepartments}
                </a>
              </li>
              <li>
                <a
                  href="#news-events"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate('#news-events');
                  }}
                  className="hover:text-primary-ink hover:underline underline-offset-4"
                >
                  {t.navNews}
                </a>
              </li>
              <li>
                <a
                  href="#mc311"
                  onClick={(e) => {
                    e.preventDefault();
                    onOpenMC311();
                  }}
                  className="hover:text-primary-ink hover:underline underline-offset-4"
                >
                  MC311 Service Center
                </a>
              </li>
              <li>
                <a
                  href="#housing"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate('#housing');
                  }}
                  className="hover:text-primary-ink hover:underline underline-offset-4"
                >
                  Housing Support
                </a>
              </li>
              <li>
                <a
                  href="#hhs"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate('#hhs');
                  }}
                  className="hover:text-primary-ink hover:underline underline-offset-4"
                >
                  Food, Health &amp; Bills (HHS)
                </a>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-primary-ink mb-3">Accessibility</h3>
            <ul className="space-y-2 text-sm text-secondary-ink">
              <li>
                <button
                  type="button"
                  onClick={() => onOpenMC311('ADA / ASL / Translation Accommodation')}
                  className="hover:text-primary-ink hover:underline underline-offset-4 cursor-pointer text-left"
                >
                  {t.requestAccommodation}
                </button>
              </li>
              <li>
                <a
                  href="mailto:adacompliance@montgomerycountymd.gov"
                  className="hover:text-primary-ink hover:underline underline-offset-4"
                >
                  ADA Title II Compliance
                </a>
              </li>
              <li className="text-muted-ink">150+ languages supported via 311</li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-primary-ink mb-3">Emergency &amp; Safety</h3>
            <ul className="space-y-2 text-sm text-secondary-ink tabular-nums">
              <li>Emergency: 911</li>
              <li>Police non-emergency: 301-279-8000</li>
              <li>Crisis center: 240-777-4000</li>
            </ul>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-xs text-muted-ink">
          <p>{t.footerNote}</p>
          <p>WCAG 2.2 AA design system · Mobile-first civic portal</p>
        </div>
      </div>
    </footer>
  );
}

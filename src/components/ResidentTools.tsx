import { ArrowRight, ExternalLink } from 'lucide-react';
import type { TranslationPack } from '../data/translations';
import { MC311_STATUS_URL } from '../data/mc311Requests';
import { COUNCILMEMBER_LOOKUP_URL } from '../data/officialLinks';
import { routeToPath } from '../lib/routes';

interface ResidentToolsProps {
  t: TranslationPack;
  onNavigate: (hash: string) => void;
}

const CARD_CLASS =
  'group w-full h-full min-h-[84px] text-left surface-card border border-hairline hover:border-[var(--border-strong)] rounded-xl px-5 py-4 flex items-center justify-between gap-4 transition-colors cursor-pointer';

export function ResidentTools({ t, onNavigate }: ResidentToolsProps) {
  const tools = [
    { title: t.toolPickupTitle, meta: t.toolPickupMeta, href: '#schedule' },
    { title: t.toolBenefitsTitle, meta: t.toolBenefitsMeta, href: '#hhs/finder' },
    { title: t.toolRentTitle, meta: t.toolRentMeta, href: '#housing/rent' },
    { title: t.toolMedicaidTitle, meta: t.toolMedicaidMeta, href: '#hhs/check' },
    { title: t.toolComplaintTitle, meta: t.toolComplaintMeta, href: '#housing/complaint' },
    { title: t.toolStatusTitle, meta: t.toolStatusMeta, href: MC311_STATUS_URL },
    { title: t.toolCouncilTitle, meta: t.toolCouncilMeta, href: COUNCILMEMBER_LOOKUP_URL },
  ];

  return (
    <section
      id="tools"
      aria-labelledby="tools-heading"
      className="accent-soft-bg border-b border-hairline py-10 lg:py-12 scroll-mt-20"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <h2
          id="tools-heading"
          className="font-display text-2xl sm:text-3xl font-semibold text-primary-ink tracking-tight"
        >
          {t.toolsHeading}
        </h2>
        <p className="mt-2 max-w-2xl text-base text-secondary-ink leading-relaxed">
          {t.toolsSubheading}
        </p>
        <ul className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {tools.map((tool) => {
            const external = tool.href.startsWith('https://');
            const Icon = external ? ExternalLink : ArrowRight;
            return (
              <li key={tool.href}>
                <a
                  href={routeToPath(tool.href)}
                  {...(external
                    ? { target: '_blank', rel: 'noopener noreferrer' }
                    : {
                        onClick: (e: React.MouseEvent) => {
                          // Let the browser handle "open in new tab" clicks.
                          if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
                          e.preventDefault();
                          onNavigate(tool.href);
                        },
                      })}
                  className={CARD_CLASS}
                >
                  <span className="min-w-0">
                    <span className="block text-base font-semibold text-primary-ink leading-snug group-hover:underline underline-offset-4">
                      {tool.title}
                    </span>
                    <span className="block mt-1 text-sm text-secondary-ink">{tool.meta}</span>
                  </span>
                  <Icon className="w-4 h-4 accent-text shrink-0" aria-hidden="true" />
                </a>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}

import {
  ArrowRight,
  ClipboardCheck,
  ExternalLink,
  HandCoins,
  HeartPulse,
  House,
  MapPinned,
  SearchCheck,
  Truck,
} from 'lucide-react';
import type { TranslationPack } from '../data/translations';
import { MC311_STATUS_URL } from '../data/mc311Requests';
import { COUNCILMEMBER_LOOKUP_URL } from '../data/officialLinks';
import { routeToPath } from '../lib/routes';

interface ResidentToolsProps {
  t: TranslationPack;
  onNavigate: (hash: string) => void;
}

const CARD_CLASS =
  'group w-full h-full text-left surface-card border border-hairline rounded-xl p-5 flex items-start gap-4 cursor-pointer';

export function ResidentTools({ t, onNavigate }: ResidentToolsProps) {
  const tools = [
    { icon: Truck, title: t.toolPickupTitle, meta: t.toolPickupMeta, href: '#schedule' },
    { icon: HandCoins, title: t.toolBenefitsTitle, meta: t.toolBenefitsMeta, href: '#hhs/finder' },
    { icon: House, title: t.toolRentTitle, meta: t.toolRentMeta, href: '#housing/rent' },
    { icon: HeartPulse, title: t.toolMedicaidTitle, meta: t.toolMedicaidMeta, href: '#hhs/check' },
    { icon: ClipboardCheck, title: t.toolComplaintTitle, meta: t.toolComplaintMeta, href: '#housing/complaint' },
    { icon: SearchCheck, title: t.toolStatusTitle, meta: t.toolStatusMeta, href: MC311_STATUS_URL },
    { icon: MapPinned, title: t.toolCouncilTitle, meta: t.toolCouncilMeta, href: COUNCILMEMBER_LOOKUP_URL },
  ];

  return (
    <section
      id="tools"
      aria-labelledby="tools-heading"
      className="accent-soft-bg border-b border-hairline py-12 lg:py-16 scroll-mt-20"
    >
      <div className="page-shell">
        <h2
          id="tools-heading"
          className="font-display text-2xl sm:text-3xl font-semibold text-primary-ink tracking-tight"
        >
          {t.toolsHeading}
        </h2>
        <p className="mt-2 max-w-2xl text-base text-secondary-ink leading-relaxed">
          {t.toolsSubheading}
        </p>
        <ul className="mt-7 grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          {tools.map((tool, i) => {
            const external = tool.href.startsWith('https://');
            const ToolIcon = tool.icon;
            const Icon = external ? ExternalLink : ArrowRight;
            return (
              // Seven tools: the first takes two spaces, so every row is full.
              <li key={tool.href} className={i === 0 ? 'sm:col-span-2' : undefined}>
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
                  <span className="w-11 h-11 rounded-lg accent-soft-bg inline-flex items-center justify-center shrink-0">
                    <ToolIcon className="w-5 h-5" aria-hidden="true" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-base font-semibold text-primary-ink leading-snug group-hover:underline underline-offset-4">
                      {tool.title}
                    </span>
                    <span className="block mt-1 text-sm text-secondary-ink">{tool.meta}</span>
                  </span>
                  <Icon className="w-4 h-4 mt-1 accent-text shrink-0" aria-hidden="true" />
                </a>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}

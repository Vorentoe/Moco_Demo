import { Calendar, Grid, Home, Menu, Phone } from 'lucide-react';
import type { TranslationPack } from '../data/translations';

interface MobileBottomNavProps {
  t: TranslationPack;
  activeTab: string;
  menuOpen?: boolean;
  onNavigate: (hash: string) => void;
  onOpenMC311: () => void;
  onOpenMenu: () => void;
}

export function MobileBottomNav({
  t,
  activeTab,
  menuOpen = false,
  onNavigate,
  onOpenMC311,
  onOpenMenu,
}: MobileBottomNavProps) {
  const items = [
    {
      id: 'home',
      label: t.mobileHome,
      icon: Home,
      onClick: () => onNavigate('#top'),
    },
    {
      id: 'services',
      label: t.mobileServices,
      icon: Grid,
      onClick: () => onNavigate('#services'),
    },
    {
      id: 'schedule',
      label: t.mobileSchedule,
      icon: Calendar,
      onClick: () => onNavigate('#schedule'),
    },
    {
      id: 'mc311',
      label: 'MC311',
      icon: Phone,
      onClick: onOpenMC311,
    },
    {
      id: 'more',
      label: t.mobileMenu,
      icon: Menu,
      onClick: onOpenMenu,
    },
  ];

  return (
    <nav
      aria-label="Mobile quick navigation"
      className="no-print md:hidden fixed bottom-0 left-0 right-0 z-40 h-[60px] pb-safe surface-header border-t border-hairline shadow-[0_-2px_10px_rgba(16,32,51,0.06)]"
    >
      <div className="grid grid-cols-5 h-full">
        {items.map((item) => {
          const Icon = item.icon;
          const isActive = item.id === 'more' ? menuOpen || activeTab === 'more' : !menuOpen && activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={item.onClick}
              aria-current={isActive && item.id !== 'more' ? 'page' : undefined}
              aria-expanded={item.id === 'more' ? menuOpen : undefined}
              aria-controls={item.id === 'more' ? 'mobile-nav-sheet' : undefined}
              className={`relative flex flex-col items-center justify-center gap-0.5 min-h-[48px] text-[11px] transition-colors active:scale-95 cursor-pointer ${
                isActive ? 'accent-text font-semibold' : 'text-secondary-ink font-medium'
              }`}
            >
              {isActive && (
                <span
                  aria-hidden="true"
                  className="absolute top-0 left-3 right-3 h-[2.5px] rounded-b-full"
                  style={{ backgroundColor: 'var(--accent-primary)' }}
                />
              )}
              <Icon className="w-5 h-5" strokeWidth={isActive ? 2.25 : 1.85} aria-hidden="true" />
              <span className="truncate max-w-[66px] leading-tight">{item.label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}

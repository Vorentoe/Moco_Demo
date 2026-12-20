import { Calendar, Grid, Home, Menu, Phone } from 'lucide-react';
import type { TranslationPack } from '../data/translations';

interface MobileBottomNavProps {
  t: TranslationPack;
  activeTab: string;
  onNavigate: (hash: string) => void;
  onOpenMC311: () => void;
  onOpenMenu: () => void;
}

export function MobileBottomNav({
  t,
  activeTab,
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
      className="md:hidden fixed bottom-0 left-0 right-0 z-40 h-[58px] pb-safe surface-header border-t border-hairline"
    >
      <div className="grid grid-cols-5 h-full">
        {items.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={item.onClick}
              aria-current={isActive ? 'page' : undefined}
              className={`flex flex-col items-center justify-center gap-0.5 min-h-[48px] text-[11px] font-medium transition-colors cursor-pointer ${
                isActive ? 'accent-text font-semibold' : 'text-secondary-ink'
              }`}
            >
              <Icon className="w-5 h-5" aria-hidden="true" />
              <span className="truncate max-w-[64px]">{item.label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}

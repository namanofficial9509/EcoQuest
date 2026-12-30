import {
  Activity,
  Award,
  Globe,
  Home,
  Layers,
  Leaf,
} from 'lucide-react';
import type { ProfileTab } from '../data/profileData';

interface ProfileNavigationTabsProps {
  active: ProfileTab;
  onChange: (tab: ProfileTab) => void;
}

/** Exactly SIX horizontal profile navigation tabs (NO Settings tab). */
const TABS: Array<{ id: ProfileTab; label: string; icon: typeof Home }> = [
  { id: 'overview', label: 'Overview', icon: Home },
  { id: 'activity', label: 'Activity', icon: Activity },
  { id: 'projects', label: 'My Projects', icon: Layers },
  { id: 'ecoworld', label: 'EcoWorld', icon: Globe },
  { id: 'badges', label: 'Badges', icon: Award },
  { id: 'contributions', label: 'Contributions', icon: Leaf },
];

export default function ProfileNavigationTabs({
  active,
  onChange,
}: ProfileNavigationTabsProps) {
  return (
    <nav
      className="no-scrollbar flex w-full items-center gap-2.5 overflow-x-auto py-1 lg:grid lg:grid-cols-6 lg:overflow-visible"
      role="tablist"
      aria-label="Profile navigation tabs"
    >
      {TABS.map(({ id, label, icon: Icon }) => {
        const isActive = active === id;
        return (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={isActive}
            onClick={() => onChange(id)}
            className={`inline-flex h-[48px] shrink-0 items-center justify-center gap-2 rounded-full px-4 text-[13.5px] font-extrabold transition-all duration-200 hover:-translate-y-0.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#15803d] sm:text-[14px] lg:w-full ${
              isActive
                ? 'border-[1.5px] border-[#0a5428] bg-gradient-to-b from-[#138038] to-[#084d22] text-white shadow-[0_12px_22px_-10px_rgba(8,77,34,0.65)]'
                : 'border-[1.5px] border-[#b7dec4] bg-white text-[#0d2329] shadow-[0_6px_14px_-10px_rgba(10,62,36,0.25)] hover:border-[#78c694] hover:bg-[#effaf2] hover:text-[#0b5427]'
            }`}
          >
            <Icon
              className={`h-[19px] w-[19px] shrink-0 ${
                isActive ? 'text-[#bef264]' : 'text-[#15803d]'
              }`}
              strokeWidth={2.5}
            />
            <span className="whitespace-nowrap">{label}</span>
          </button>
        );
      })}
    </nav>
  );
}
